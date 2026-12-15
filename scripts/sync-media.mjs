import {readFile,writeFile,mkdir} from "node:fs/promises";
import {createHash} from "node:crypto";
import {join,dirname} from "node:path";
const root=process.cwd();
const json=async p=>JSON.parse(await readFile(join(root,p),"utf8"));
const put=async(p,buf)=>{const full=join(root,p);await mkdir(dirname(full),{recursive:true});await writeFile(full,buf)};
const PRODUCT_CATALOG="src/data/sb-catalog.json", REVIEWS="src/data/sb-reviews.json", MANIFEST="src/data/media-manifest.json";
const siteNames=[
  "SAFABLISS_LOGO_be589d1f-cbfb-48cf-bd5f-b16cfbebb9e0.png",
  "SafaBlissNaturals_Hero_Image.png",
  "Hair_Fall_Control.jpg","Hair_Growth.jpg",
  "Close-up_hair_scalp_care_2K_202607151109.jpg",
  "Dry_frizzy_hair_ends_2K_202607151111.jpg",
  "Anti_Acne_Soap_with_Neem_202607151111.jpg",
  "Botanical_flat-lay_Skin_Brighten__2K_202607151111.jpg",
  "Safa_Bliss_Oil_bottle_natural_202607151111.jpg",
  "Instagram-07-15-2026_04_59_PM.png",
  "Instagram-07-15-2026_05_00_PM.png",
  "Abbas_Shaikh_Influencer_Reel_Thumbnail.png","Mohammad_Ahmed.png",
  "Botanical_composition_on_travert__2K_202607151216.jpg",
  "Amla_fruits_on_travertine_stone_202607151238.jpg",
  "Reetha_fruits_on_travertine_stone_202607151240.jpg",
  "Hibiscus_on_travertine_stone_2K_202607151242.jpg",
  "Aloe_vera_on_travertine_stone_202607151243.jpg",
  "Neem_leaves_on_travertine_stone_202607151244.jpg",
  "Licorice_on_travertine_stone_2K_202607151246.jpg",
  "Luxury_cosmetic_product_arrangement_2K_202607151259.jpg",
  "Safa_Bliss_shampoo_product_photo__202608271630.jpg",
  "Product_photography_for_hair_oil_202608271633.jpg",
  "ChatGPT_Image_Aug_27_2026_04_35_14_PM.png",
  "Creating_hair_care_product_image_202608272058.jpg"
];
let succeeded=0,failed=0;const missed=[];
const safeHost=u=>["cdn.shopify.com","safabliss.pk","www.safabliss.pk","s3.amazonaws.com"].includes(new URL(u).hostname);
const allowedExt=x=>["jpg","jpeg","png","webp","gif","avif"].includes(x);
async function mirror(url,relative){
 if(url.startsWith("/media/"))return url;
 try {
  if(!safeHost(url))throw Error("URL host not approved");
  const response=await fetch(url,{redirect:"follow",signal:AbortSignal.timeout(20000),headers:{"User-Agent":"SafaBlissAssetMigration/1.0"}});
  if(!response.ok)throw Error("HTTP "+response.status);
  const contentType=(response.headers.get("content-type")||"").toLowerCase();
  if(!contentType.includes("image/"))throw Error("Not an image: "+contentType);
  const bytes=Buffer.from(await response.arrayBuffer());
  if(!bytes.length||bytes.length>8*1024*1024)throw Error("Unexpected image size "+bytes.length);
  await put("public"+relative,bytes);succeeded++;console.log("MIRRORED",relative,bytes.length);
  return relative;
 } catch(error){failed++;missed.push(relative+" -> "+error.message);console.warn("FAILED",relative,error.message);return url;}
}
const catalog=await json(PRODUCT_CATALOG);
for(const product of catalog){
 for(let i=0;i<(product.images||[]).length;i++){
  const image=product.images[i];if(!image.url)continue;
  let ext="jpg";try{const x=new URL(image.url).pathname.split(".").pop().toLowerCase();if(allowedExt(x))ext=x;}catch{}
  const target="/media/products/"+product.handle+"-"+String(i+1).padStart(2,"0")+"."+ext;
  image.url=await mirror(image.url,target);
 }
}
await writeFile(join(root,PRODUCT_CATALOG),JSON.stringify(catalog,null,2)+"\n");
const reviews=await json(REVIEWS);
for(const r of reviews){
 for(let i=0;i<(r.images||[]).length;i++){
  let ext="jpg";try{const x=new URL(r.images[i]).pathname.split(".").pop().toLowerCase();if(allowedExt(x))ext=x;}catch{}
  const target="/media/reviews/"+r.id.replace(/[^a-zA-Z0-9-]/g,"-")+"-"+(i+1)+"."+ext;
  r.images[i]=await mirror(r.images[i],target);
 }
}
await writeFile(join(root,REVIEWS),JSON.stringify(reviews,null,2)+"\n");
const manifest=await json(MANIFEST);
for(const name of siteNames){
 const ext=name.split(".").pop().toLowerCase();if(!allowedExt(ext))continue;
 const external="https://cdn.shopify.com/s/files/1/0721/7971/2186/files/"+encodeURIComponent(name)+"?width=1200";
 manifest[name]=await mirror(external,"/media/site/"+name);
}
await writeFile(join(root,MANIFEST),JSON.stringify(manifest,null,2)+"\n");
console.log("Media backup complete:",succeeded,"downloaded;",failed,"failed");
if(missed.length)console.log("Items requiring manual asset export:\n"+missed.join("\n"));
