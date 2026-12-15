import test from "node:test";
import assert from "node:assert/strict";
import orderHandler from "../api/orders.js";
import statusHandler from "../api/store-status.js";
import catalog from "../src/data/sb-catalog.json" with {type:"json"};
function response(){
 const out={code:null,body:null,headers:{}};
 return {out,setHeader(k,v){out.headers[k]=v;return this},status(code){out.code=code;return this},json(body){out.body=body;return this}};
}
function request(body){return {method:"POST",headers:{host:"safabliss-preview.vercel.app",origin:"https://safabliss-preview.vercel.app","x-forwarded-for":"192.0.2.1"},body};}
function validBody(){
 return {name:"Test Customer",phone:"03001234567",address:"123 Example Street, Karachi",city:"Karachi",email:"example@example.com",
  idempotencyKey:"e0630d96-785a-479c-925e-887b097a1f5f",paymentMethod:"cod",
  items:[{variantId:catalog[0].variants[0].id,quantity:1}]};
}
function enabled(){
 Object.assign(process.env,{ORDERS_ENABLED:"true",SUPABASE_URL:"https://test-project.supabase.co",
 SUPABASE_SECRET_KEY:"sb_secret_test_only",RESEND_FROM:"test@safabliss.pk",
 ORDER_NOTIFY_EMAIL:"orders@safabliss.pk",RESEND_API_KEY:"re_test_only",ADMIN_ACCESS_TOKEN:"a".repeat(40)});
}
function disabled(){process.env.ORDERS_ENABLED="false";}
test("checkout defaults off and refuses to collect orders",async()=>{
 disabled();const r=response();await orderHandler(request(validBody()),r);
 assert.equal(r.out.code,503);assert.match(r.out.body.error,/not enabled/i);
 const status=response();await statusHandler({method:"GET"},status);
 assert.equal(status.out.body.ordersEnabled,false);
});
test("malformed cart and customer information are rejected without touching database",async()=>{
 enabled();const original=globalThis.fetch;globalThis.fetch=()=>{throw Error("fetch should not run")};
 try{
  const bad={...validBody(),phone:"0000"};
  const r=response();await orderHandler(request(bad),r);assert.equal(r.out.code,422);
  const r2=response();await orderHandler(request({...validBody(),items:[{variantId:"bogus",quantity:1}]}),r2);assert.equal(r2.out.code,422);
  const r3=response();await orderHandler(request({...validBody(),paymentMethod:"manual_advance"}),r3);assert.equal(r3.out.code,422);
 }finally{globalThis.fetch=original;disabled()}
});
test("server computes product price and Karachi COD shipping; notifications occur after save",async()=>{
 enabled();const original=globalThis.fetch;let saved=null,emails=0;
 globalThis.fetch=async(url,opt={})=>{
  if(url.includes("/rest/v1/sb_orders?select=id&ip_hash="))return {ok:true,status:200,text:async()=>JSON.stringify([])};
  if(url.includes("/rest/v1/sb_orders?select=id,order_number")&&opt.method==="POST"){
   saved=JSON.parse(opt.body);
   return {ok:true,status:201,text:async()=>JSON.stringify([{id:"b61e6473-0a79-407a-a5bb-2f34884d5024",order_number:101}])};
  }
  if(url.includes("api.resend.com")){emails++;return {ok:true,status:200,text:async()=>JSON.stringify({id:"em_test"})}}
  if(url.includes("/rest/v1/sb_orders?id=eq."))return {ok:true,status:204,text:async()=>""};
  throw Error("unexpected URL "+url);
 };
 try{
  const body={...validBody(),subtotal:1,shipping:0,total:1};
  const r=response();await orderHandler(request(body),r);
  assert.equal(r.out.code,201);assert.equal(r.out.body.orderNumber,101);
  assert.equal(saved.subtotal_pkr,3599);assert.equal(saved.shipping_pkr,300);assert.equal(saved.total_pkr,3899);
  assert.equal(saved.payment_method,"cod");assert.equal(emails,2);
 }finally{globalThis.fetch=original;disabled()}
});
test("orders outside Karachi are gated until actual shipping is configured",async()=>{
 enabled();delete process.env.SHIPPING_OTHER_PKR;
 const r=response();await orderHandler(request({...validBody(),city:"Lahore",paymentMethod:"manual_advance"}),r);
 assert.equal(r.out.code,422);assert.match(r.out.body.error,/Outside Karachi/i);
 disabled();
});
