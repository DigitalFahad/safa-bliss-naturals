// Optional first-party storefront tracking. No IDs are baked into the repository.
// Set the two VITE_... environment variables in Vercel only when approved by the owner.
// No tracking libraries load without those configuration values.
const META_ID=import.meta.env.VITE_META_PIXEL_ID?.trim();
const GA_ID=import.meta.env.VITE_GA_MEASUREMENT_ID?.trim();
let loaded=false;
function script(src){const e=document.createElement("script");e.async=true;e.src=src;document.head.appendChild(e)}
export function initTracking(){
 if(loaded||typeof window==="undefined")return;loaded=true;
 if(META_ID){
  window.fbq=window.fbq||function(){(window.fbq.q=window.fbq.q||[]).push(arguments)};
  window.fbq.loaded=true;window.fbq.version="2.0";
  script("https://connect.facebook.net/en_US/fbevents.js");
  window.fbq("init",META_ID);
 }
 if(GA_ID){
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments)};
  window.gtag("js",new Date());window.gtag("config",GA_ID,{send_page_view:false});
  script("https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(GA_ID));
 }
}
export function trackPageView(url){
 if(META_ID&&window.fbq)window.fbq("track","PageView");
 if(GA_ID&&window.gtag)window.gtag("event","page_view",{page_location:window.location.origin+url});
}
export function trackViewContent(p){
 if(!p)return;
 const v=p.variants[0];
 if(META_ID&&window.fbq)window.fbq("track","ViewContent",{content_ids:[p.handle],content_name:p.title,content_type:"product",value:v.pricePkr,currency:"PKR"});
 if(GA_ID&&window.gtag)window.gtag("event","view_item",{currency:"PKR",value:v.pricePkr,items:[{item_id:p.handle,item_name:p.title,price:v.pricePkr,quantity:1}]});
}
export function trackAddToCart(p,v,quantity=1){
 const value=v.pricePkr*quantity;
 if(META_ID&&window.fbq)window.fbq("track","AddToCart",{content_ids:[p.handle],content_name:p.title,content_type:"product",value,currency:"PKR"});
 if(GA_ID&&window.gtag)window.gtag("event","add_to_cart",{currency:"PKR",value,items:[{item_id:p.handle,item_name:p.title,item_variant:v.title,price:v.pricePkr,quantity}]});
}
export function trackSearch(query){
 if(META_ID&&window.fbq)window.fbq("track","Search",{search_string:query});
 if(GA_ID&&window.gtag)window.gtag("event","search",{search_term:query});
}
export function trackCheckoutStart(){
 if(META_ID&&window.fbq)window.fbq("track","InitiateCheckout",{currency:"PKR"});
 if(GA_ID&&window.gtag)window.gtag("event","begin_checkout",{currency:"PKR"});
}
export function trackPurchase(orderNumber,cart,value){
 // Only call after successful order API confirmation, NEVER for the disabled preview.
 if(META_ID&&window.fbq)window.fbq("track","Purchase",{currency:"PKR",value,order_id:String(orderNumber)});
 if(GA_ID&&window.gtag)window.gtag("event","purchase",{transaction_id:String(orderNumber),currency:"PKR",value,items:cart.map(line=>({item_id:String(line.id).split("::")[0],quantity:line.qty}))});
}
