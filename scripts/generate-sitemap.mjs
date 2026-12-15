import {readFile,writeFile,mkdir} from "node:fs/promises";
import {join} from "node:path";
const root=process.cwd();
const products=JSON.parse(await readFile(join(root,"src/data/sb-catalog.json"),"utf8"));
const origin="https://safabliss.pk";
const urls=[
"/","/products","/our-story","/ingredients","/reviews","/faq","/contact",
"/collections/hair-care","/collections/skin-care","/collections/wellness","/collections/bundles",
...products.map(p=>"/products/"+p.handle)
];
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
 urls.map(path=>"  <url><loc>"+origin+path+"</loc></url>").join("\n")+"\n</urlset>\n";
await mkdir(join(root,"public"),{recursive:true});
await writeFile(join(root,"public/sitemap.xml"),xml);
console.log("Generated "+urls.length+" canonical sitemap entries (production use only).");
