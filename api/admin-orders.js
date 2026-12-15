import {timingSafeEqual} from "node:crypto";
function authorized(req){
 const expected=process.env.ADMIN_ACCESS_TOKEN||"";
 const provided=String(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
 if(expected.length<32||provided.length!==expected.length)return false;
 return timingSafeEqual(Buffer.from(provided),Buffer.from(expected));
}
async function dataRequest(path,options={}){
 const url=process.env.SUPABASE_URL?.replace(/\/$/,"");
 const key=process.env.SUPABASE_SECRET_KEY;
 if(!url||!key)throw new Error("Database unconfigured");
 const response=await fetch(url+"/rest/v1/"+path,{...options,headers:{
  apikey:key,...(key.startsWith("sb_secret_")?{}:{Authorization:"Bearer "+key}),
  "Content-Type":"application/json",...options.headers
 }});
 if(!response.ok)throw Error("Database error "+response.status);
 const t=await response.text();return t?JSON.parse(t):null;
}
export default async function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(!authorized(req))return res.status(401).json({error:"Unauthorized"});
 try{
  if(req.method==="GET"){
   const items=await dataRequest("sb_orders?select=id,order_number,created_at,name,phone,email,city,address,notes,items,subtotal_pkr,shipping_pkr,total_pkr,payment_method,payment_status,fulfillment_status,notification_status&order=created_at.desc&limit=100");
   return res.status(200).json({orders:items});
  }
  if(req.method==="PATCH"){
   const body=typeof req.body==="object"?req.body:JSON.parse(req.body||"{}");
   if(!/^[0-9a-f-]{36}$/i.test(body.id||""))return res.status(422).json({error:"Invalid order ID"});
   const updates={};
   if(body.payment_status&&["unpaid","paid","refunded"].includes(body.payment_status))updates.payment_status=body.payment_status;
   if(body.fulfillment_status&&["new","confirmed","packed","shipped","delivered","cancelled"].includes(body.fulfillment_status))updates.fulfillment_status=body.fulfillment_status;
   if(Object.keys(updates).length===0)return res.status(422).json({error:"Nothing to update"});
   await dataRequest("sb_orders?id=eq."+body.id,{method:"PATCH",headers:{"Prefer":"return=minimal"},body:JSON.stringify(updates)});
   return res.status(200).json({ok:true});
  }
  return res.status(405).json({error:"Method not allowed"});
 }catch(err){console.error("Admin orders error",err.message);return res.status(503).json({error:"Order management unavailable"})}
}
