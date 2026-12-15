export const WHATSAPP_PHONE="923350352169";
export function normalizePakistaniMobile(value){
 let number=String(value||"").replace(/[\s().-]/g,"");
 if(number.startsWith("0092"))number="0"+number.slice(4);
 else if(number.startsWith("+92"))number="0"+number.slice(3);
 else if(/^3\d{9}$/.test(number))number="0"+number;
 return /^03\d{9}$/.test(number)?number:null;
}
const clean=value=>String(value||"").trim().replace(/\s+/g," ");
const money=value=>"Rs. "+Number(value).toLocaleString("en-PK");
export function buildWhatsAppOrderMessage({customer,items,subtotal,siteOrigin}){
 const name=clean(customer?.name),phone=normalizePakistaniMobile(customer?.phone),address=clean(customer?.address),city=clean(customer?.city),notes=clean(customer?.notes);
 if(name.length<2||name.length>100)throw Error("Enter your full name.");
 if(!phone)throw Error("Enter a valid Pakistani mobile number (03XXXXXXXXX).");
 if(address.length<10||address.length>250)throw Error("Enter your complete delivery address.");
 if(city.length<2||city.length>70)throw Error("Enter your city.");
 if(notes.length>400)throw Error("Shorten your delivery instructions.");
 if(!Array.isArray(items)||!items.length)throw Error("Your cart is empty.");
 if(!Number.isFinite(subtotal)||subtotal<1)throw Error("Invalid subtotal.");
 const origin=new URL(siteOrigin);
 if(!/^https?:$/.test(origin.protocol))throw Error("Invalid store address.");
 const lines=["*SAFA BLISS NATURALS — ORDER REQUEST*","","*CUSTOMER DETAILS*","Name: "+name,"Mobile: "+phone,"City: "+city,"Delivery address: "+address,...(notes?["Notes: "+notes]:[]),"","*PRODUCTS*"];
 items.forEach(({product,variant,quantity},index)=>{
  if(!product?.title||!product?.handle||!variant||!Number.isInteger(quantity)||quantity<1)throw Error("Invalid product.");
  lines.push(String(index+1)+". *"+quantity+" × "+clean(product.title)+(variant.title&&variant.title!=="Default Title"?" ("+clean(variant.title)+")":"")+"*","Unit price: "+money(variant.pricePkr)+" | Total: "+money(variant.pricePkr*quantity),"Product link: "+new URL("/products/"+encodeURIComponent(product.handle),origin.origin));
  if(product.images?.[0]?.url)lines.push("Product photo: "+new URL(product.images[0].url,origin.origin));
  lines.push("");
 });
 lines.push("*Products subtotal: "+money(subtotal)+"*","Shipping: To be confirmed","Payment: "+(city.toLowerCase()==="karachi"?"Cash on Delivery (subject to confirmation)":"Advance payment (details to be confirmed)"),"","Please confirm stock, delivery cost, and final payment details.","This request is not a confirmed order.");
 return lines.join("\n");
}
export function makeWhatsAppOrderUrl(info){return "https://wa.me/"+WHATSAPP_PHONE+"?text="+encodeURIComponent(buildWhatsAppOrderMessage(info))}
