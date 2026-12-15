import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const products=JSON.parse(readFileSync(new URL("../src/data/sb-catalog.json",import.meta.url),"utf8"));
const MAX_SUBTOTAL=250000;
const MAX_LINES=20;
const variantIndex=new Map(products.flatMap(p=>p.variants.map(v=>[String(v.id),{product:p,variant:v}])));
function cfg(){return {
  db:process.env.SUPABASE_URL?.replace(/\/$/,""),
  key:process.env.SUPABASE_SECRET_KEY,
  from:process.env.RESEND_FROM,
  recipient:process.env.ORDER_NOTIFY_EMAIL,
  resend:process.env.RESEND_API_KEY
};}
function json(res,code,body){res.setHeader("Cache-Control","no-store");return res.status(code).json(body);}
function validName(s){return typeof s==="string" && s.trim().length>=2 && s.trim().length<=100;}
function validText(s,min,max){return typeof s==="string" && s.trim().length>=min && s.trim().length<=max;}
function normalPhone(v){if(typeof v!=="string")return null;let s=v.replace(/[\s()\-]/g,"");if(s.startsWith("0092"))s="+92"+s.slice(4);if(s.startsWith("+92"))s="0"+s.slice(3);return /^03[0-9]{9}$/.test(s)?s:null;}
function emailOk(s){return !s || (typeof s==="string" && s.length<=254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s));}
async function supa(base,key,path,options={}) {
 const r=await fetch(base+"/rest/v1/"+path,{...options,headers:{
   apikey:key,
   ...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),
   "Content-Type":"application/json",
   ...options.headers
 }});
 const text=await r.text();
 let data;try{data=JSON.parse(text)}catch{data=text}
 if(!r.ok)throw new Error("Database error: "+r.status);
 return data;
}
async function sendEmail(key,from,to,subject,text,idempotencyKey){
 const resp=await fetch("https://api.resend.com/emails",{method:"POST",headers:{
  Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":idempotencyKey
 },body:JSON.stringify({from,to:[to],subject,text})});
 if(!resp.ok)throw new Error("Email provider returned "+resp.status);
}
export default async function handler(req,res) {
 if(req.method!=="POST")return json(res,405,{error:"Method not allowed"});
 const conf=cfg();
 if(process.env.ORDERS_ENABLED!=="true"||!conf.db||!conf.key||!conf.from||!conf.recipient||!conf.resend||!process.env.ADMIN_ACCESS_TOKEN)
  return json(res,503,{error:"Checkout is not enabled yet"});
 const host=req.headers.host||"",origin=req.headers.origin||"";
 if(origin && new URL(origin).host!==host)return json(res,403,{error:"Invalid origin"});
 try{
  if(Number(req.headers["content-length"]||0)>40000)return json(res,413,{error:"Request too large"});
  const body=typeof req.body==="object"&&req.body!==null?req.body:JSON.parse(req.body||"{}");
  if(body.website)return json(res,400,{error:"Invalid request"});
  if(!Array.isArray(body.items)||body.items.length===0||body.items.length>MAX_LINES)return json(res,422,{error:"Invalid cart"});
  if(!validName(body.name)||!validText(body.address,10,250)||!validText(body.city,2,70)||!emailOk(body.email))
   return json(res,422,{error:"Please check your name, address, city and email"});
  const phone=normalPhone(body.phone);
  if(!phone)return json(res,422,{error:"Please enter a valid Pakistani mobile number"});
  if(!/^[0-9a-f-]{36}$/i.test(body.idempotencyKey||""))return json(res,422,{error:"Invalid order request ID"});
  const lines=[];let subtotal=0,count=0;
  for(const item of body.items){
    const choice=variantIndex.get(String(item.variantId));
    if(!choice||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>20)
      return json(res,422,{error:"Invalid product or quantity"});
    count+=item.quantity;
    if(count>50)return json(res,422,{error:"Please reduce the total item quantity"});
    const price=Number(choice.variant.pricePkr);
    if(!Number.isInteger(price)||price<=0)return json(res,503,{error:"Product temporarily unavailable"});
    subtotal+=price*item.quantity;
    lines.push({productHandle:choice.product.handle,title:choice.product.title,variantId:choice.variant.id,variantTitle:choice.variant.title,quantity:item.quantity,pricePkr:price,lineTotalPkr:price*item.quantity});
  }
  if(subtotal>MAX_SUBTOTAL)return json(res,422,{error:"Please contact us for large orders"});
  const isKarachi=body.city.trim().toLowerCase()==="karachi";
  const otherShipping=Number(process.env.SHIPPING_OTHER_PKR||0);
  if(!isKarachi && (!Number.isInteger(otherShipping)||otherShipping<=0))
    return json(res,422,{error:"Outside Karachi delivery is not yet enabled"});
  const paymentMethod=isKarachi?"cod":"manual_advance";
  if(body.paymentMethod!==paymentMethod)return json(res,422,{error:"Invalid payment method for delivery city"});
  const shipping=subtotal>=5000?0:(isKarachi?300:otherShipping);
  const total=subtotal+shipping;
  const ip=String(req.headers["x-forwarded-for"]||"").split(",")[0].trim();
  const rateHash=createHash("sha256").update((process.env.IP_HASH_SALT||conf.key)+":"+ip).digest("hex");
  const recent=await supa(conf.db,conf.key,"sb_orders?select=id&ip_hash=eq."+rateHash+"&created_at=gte."+encodeURIComponent(new Date(Date.now()-15*60*1000).toISOString())+"&limit=4");
  if(Array.isArray(recent)&&recent.length>=3)return json(res,429,{error:"Too many recent orders. Please contact us directly."});
  const record={
    idempotency_key:body.idempotencyKey,
    name:body.name.trim(),
    phone,email:body.email?.trim()||null,
    city:body.city.trim(),address:body.address.trim(),
    notes:typeof body.notes==="string"?body.notes.trim().slice(0,500):null,
    items:lines,subtotal_pkr:subtotal,shipping_pkr:shipping,total_pkr:total,
    payment_method:paymentMethod,payment_status:"unpaid",fulfillment_status:"new",
    notification_status:"pending",ip_hash:rateHash
  };
  let created;
  try{
   const response=await supa(conf.db,conf.key,"sb_orders?select=id,order_number",{method:"POST",headers:{"Prefer":"return=representation"},body:JSON.stringify(record)});
   created=response?.[0];
  }catch(err){
   // On an idempotency collision, return the original order reference without duplicating order email.
   const existing=await supa(conf.db,conf.key,"sb_orders?select=id,order_number&idempotency_key=eq."+body.idempotencyKey+"&limit=1");
   if(Array.isArray(existing)&&existing[0])return json(res,200,{ok:true,orderNumber:existing[0].order_number,reused:true});
   throw err;
  }
  if(!created?.id)throw new Error("Order write returned no identifier");
  const details=lines.map(x=>x.quantity+" x "+x.title+" ("+x.variantTitle+") — Rs. "+x.lineTotalPkr).join("\n");
  const message="Order #"+created.order_number+"\n"+body.name.trim()+"\nPhone: "+phone+"\nEmail: "+(body.email||"Not supplied")+
    "\nCity: "+record.city+"\nAddress: "+record.address+"\n\n"+details+
    "\n\nSubtotal: Rs. "+subtotal+"\nDelivery: Rs. "+shipping+"\nTOTAL: Rs. "+total+
    "\nPayment: "+paymentMethod+"\nNotes: "+(record.notes||"None");
  let notificationStatus="pending";
  try{
   await sendEmail(conf.resend,conf.from,conf.recipient,"New Safa Bliss order #"+created.order_number,message,"safa-admin-"+created.id);
   if(record.email){
    await sendEmail(conf.resend,conf.from,record.email,"Your Safa Bliss order #"+created.order_number,
    "Thank you for your Safa Bliss order.\n\n"+message+"\n\nOur team will confirm your order and delivery details.","safa-customer-"+created.id);
   }
   notificationStatus="sent";
  }catch(error){console.error("Order notification pending for",created.id,error.message)}
  try{await supa(conf.db,conf.key,"sb_orders?id=eq."+created.id,{method:"PATCH",body:JSON.stringify({notification_status:notificationStatus})})}catch{}
  return json(res,201,{ok:true,orderNumber:created.order_number,notificationStatus,message:"Order recorded. Our team will contact you to confirm."});
 }catch(error){console.error("Order creation error",error.message);return json(res,500,{error:"We could not save your order. Please contact us before retrying."})}
}
