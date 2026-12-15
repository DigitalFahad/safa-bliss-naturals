export default function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  if (req.method !== "GET") return res.status(405).json({error:"Method not allowed"});
  const ready=process.env.ORDERS_ENABLED==="true" &&
    Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY &&
      process.env.RESEND_API_KEY && process.env.RESEND_FROM && process.env.ORDER_NOTIFY_EMAIL &&
      process.env.ADMIN_ACCESS_TOKEN);
  return res.status(200).json({
    ordersEnabled:ready,
    country:"Pakistan",
    codCity:"Karachi",
    karachiShippingPkr:300,
    freeShippingThresholdPkr:5000,
    otherCityShippingPkr:process.env.SHIPPING_OTHER_PKR && Number(process.env.SHIPPING_OTHER_PKR)>0 ? Number(process.env.SHIPPING_OTHER_PKR):null,
    discountEnabled:false,
    message:ready?"Secure ordering is active":"Checkout is currently a development preview"
  });
}
