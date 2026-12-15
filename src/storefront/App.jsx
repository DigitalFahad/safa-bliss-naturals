
import React, { useState, useEffect, useMemo, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Link, Navigate, useParams, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import products from "../data/sb-catalog.json";
import reviews from "../data/sb-reviews.json";
import localMedia from "../data/media-manifest.json";
import { productGuidance, sharedProductAnswers } from "../data/product-guidance.js";
import { makeWhatsAppOrderUrl } from "./whatsapp-order.js";
import { initTracking, trackPageView, trackViewContent, trackAddToCart, trackCheckoutStart, trackPurchase, trackSearch } from "./analytics.js";
import "./storefront.css";

const PUBLIC_LAUNCH = import.meta.env.VITE_PUBLIC_LAUNCH === "true";
const SUPPORT_PHONE = "+92 335 0352169";
const SUPPORT_WHATSAPP = "https://wa.me/923350352169";
const LOGO = localMedia["SAFABLISS_LOGO_be589d1f-cbfb-48cf-bd5f-b16cfbebb9e0.png"] || "https://safabliss.pk/cdn/shop/files/SAFABLISS_LOGO_be589d1f-cbfb-48cf-bd5f-b16cfbebb9e0.png?v=1755528943&width=360";
const shopImage = filename => localMedia[filename] || "https://safabliss.pk/cdn/shop/files/" + encodeURIComponent(filename) + "?width=1000";
const mediaFallback = (event, fallback) => { const img=event.currentTarget; if(img.dataset.fallbackLoaded) return; img.dataset.fallbackLoaded="true"; img.src=fallback; };
const CUSTOMER_VIDEOS = [
{name:"Bazil",duration:"2:15",type:"Customer experience",quote:"My hair feels healthier and noticeably stronger.",thumbnail:"Instagram-07-15-2026_04_59_PM.png",url:"https://www.instagram.com/reel/DZ7h-nFtBIm/"},
{name:"Shazia",duration:"1:07",type:"Customer experience",quote:"I've tried many so-called organic brands. Nothing came close.",thumbnail:"Instagram-07-15-2026_05_00_PM.png",url:"https://www.youtube.com/shorts/s83do_n1xZU"},
{name:"Abbas",duration:"2:30",type:"Customer experience",quote:"Finally, products that actually deliver visible results.",thumbnail:"Abbas_Shaikh_Influencer_Reel_Thumbnail.png",url:"https://www.instagram.com/reel/DRKGr2tDPSo/"},
{name:"Syed Mohammad Ahmed",duration:"3:00",type:"Public figure",quote:"Aaram, raahat aur khushboo... exactly what these products deliver.",thumbnail:"Mohammad_Ahmed.png",url:"https://www.instagram.com/reel/DZsF-4poaCW/"}
];
const INGREDIENTS=[
{name:"Amla",benefit:"Botanical hair care",image:"Amla_fruits_on_travertine_stone_202607151238.jpg"},
{name:"Reetha",benefit:"Traditional cleansing",image:"Reetha_fruits_on_travertine_stone_202607151240.jpg"},
{name:"Hibiscus",benefit:"For hair routines",image:"Hibiscus_on_travertine_stone_2K_202607151242.jpg"},
{name:"Aloe Vera",benefit:"Soothing botanical",image:"Aloe_vera_on_travertine_stone_202607151243.jpg"},
{name:"Neem",benefit:"Skin and scalp care",image:"Neem_leaves_on_travertine_stone_202607151244.jpg"},
{name:"Licorice",benefit:"Botanical skin care",image:"Licorice_on_travertine_stone_2K_202607151246.jpg"}
];
const TRIO = products.find(p => p.handle === "miracle-hair-growth-trio");
const money = n => "Rs. " + Number(n || 0).toLocaleString("en-PK");
const categories = [
  { slug: "hair-care", title: "Hair Care" }, { slug: "skin-care", title: "Skin Care" },
  { slug: "wellness", title: "Wellness" }, { slug: "bundles", title: "Bundles" }
];
const byHandle = handle => products.find(p => p.handle === handle);
const variantById = id => { for (const p of products) { const v = p.variants.find(v => v.id === id); if(v) return {p,v}; } return null; };
const reviewFor = handle => reviews.filter(r => r.productHandle === handle);
const snippets = str => String(str || "").replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi," ").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
const Ctx = createContext(null);
function CartProvider({children}) {
  const [cart,setCart] = useState(() => { try { return JSON.parse(localStorage.getItem("safa-cart-v1") || "[]").filter(x => variantById(x.id) && x.qty>0); } catch { return []; } });
  useEffect(() => { try { localStorage.setItem("safa-cart-v1",JSON.stringify(cart)); } catch {} },[cart]);
  const add=(id,qty=1)=>setCart(current=>{ const found=current.find(x=>x.id===id);return found?current.map(x=>x.id===id?{...x,qty:Math.min(99,x.qty+qty)}:x):[...current,{id,qty:Math.min(99,qty)}]; });
  const quantity=(id,qty)=>setCart(current=>qty<=0?current.filter(x=>x.id!==id):current.map(x=>x.id===id?{...x,qty:Math.min(99,qty)}:x));
  const count=cart.reduce((sum,x)=>sum+x.qty,0);
  const subtotal=cart.reduce((sum,x)=>sum+(variantById(x.id)?.v.pricePkr||0)*x.qty,0);
  return <Ctx.Provider value={{cart,add,quantity,count,subtotal,clear:()=>setCart([])}}>{children}</Ctx.Provider>;
}
const useCart=()=>useContext(Ctx);
function Logo({big=false}) { return <Link to="/" className={"logo-link "+(big?"logo-large":"")} aria-label="Safa Bliss Naturals home"><img src={LOGO} alt="Safa Bliss Naturals — Pure by Nature" /></Link>; }
function Header(){
  const [open,setOpen]=useState(false),[showSearch,setShowSearch]=useState(false),[search,setSearch]=useState("");
  const {count}=useCart(), loc=useLocation(), navigate=useNavigate();
  useEffect(()=>{setOpen(false);setShowSearch(false)},[loc.pathname]);
  function submitSearch(e){e.preventDefault();const q=search.trim();if(!q){navigate("/products");return}trackSearch(q);navigate("/products?q="+encodeURIComponent(q));setShowSearch(false)}
  const matches=search.trim().length>1?products.filter(p=>p.title.toLowerCase().includes(search.trim().toLowerCase())).slice(0,4):[];
  return <>
    {!PUBLIC_LAUNCH&&<div className="preview-strip">Preview website — order enquiries via WhatsApp</div>}
    <div className="announcement-bar">Botanical hair &amp; skin care <span aria-hidden="true">·</span> Cash on Delivery in Karachi <span aria-hidden="true">·</span> Nationwide delivery</div>
    <header className="site-header"><div className="container header-inner">
      <Logo/>
      <nav className={"main-nav "+(open?"expanded":"")} aria-label="Main navigation">
        <Link to="/">Home</Link>{categories.map(c=><Link key={c.slug} to={"/collections/"+c.slug}>{c.title}</Link>)}
        <Link to="/products">All Products</Link><Link to="/our-story">Our Story</Link>
      </nav>
      <div className="header-actions">
        <button type="button" className="search-toggle" onClick={()=>setShowSearch(v=>!v)} aria-label="Search products" aria-expanded={showSearch} aria-controls="product-search-panel">⌕</button>
        <Link to="/cart" aria-label={"Cart with "+count+" items"} className="cart-icon"><span aria-hidden="true">♧</span><span className="cart-count">{count}</span></Link>
        <button className="menu-toggle" onClick={()=>setOpen(v=>!v)} aria-label="Toggle menu" aria-expanded={open}>☰</button>
      </div>
    </div>
    {showSearch&&<div id="product-search-panel" className="search-panel">
      <form className="container search-form" onSubmit={submitSearch}>
        <label htmlFor="site-search">Find your Safa Bliss product</label>
        <div className="search-input-line"><input id="site-search" autoFocus placeholder="Search shampoo, oil, serum…" value={search} onChange={e=>setSearch(e.target.value)}/><button className="btn btn-primary" type="submit">Search</button></div>
        {matches.length>0&&<div className="search-suggestions" aria-label="Product suggestions">{matches.map(p=><Link to={"/products/"+p.handle} key={p.handle}><img src={p.images[0]?.url} alt=""/><span>{p.title}</span><strong>{money(p.variants[0].pricePkr)}</strong></Link>)}</div>}
        {search.trim().length>1&&matches.length===0&&<p className="search-no-results">No matching products. Try “hair” or “soap”.</p>}
      </form>
    </div>}
    </header>
  </>;
}
function Footer() {return <footer className="footer">
  <div className="container footer-top">
    <div><Logo big/><p>Premium botanical hair, skin and wellness products thoughtfully crafted for everyday care.</p></div>
    <div><h3>Shop</h3>{categories.map(c=><Link key={c.slug} to={"/collections/"+c.slug}>{c.title}</Link>)}<Link to="/products">All Products</Link></div>
    <div><h3>Customer Care</h3><Link to="/pages/shipping-policy">Shipping Policy</Link><Link to="/pages/refund-policy">Returns & Refunds</Link><Link to="/pages/privacy-policy">Privacy Policy</Link><Link to="/pages/terms">Terms & Conditions</Link><Link to="/faq">Frequently Asked Questions</Link></div>
    <div><h3>Company</h3><Link to="/our-story">About Us</Link><Link to="/reviews">Results & Reviews</Link><Link to="/ingredients">Our Ingredients</Link><Link to="/contact">Contact Us</Link><a href="mailto:support@safabliss.pk">support@safabliss.pk</a><a href={"tel:"+SUPPORT_PHONE.replace(/\s/g,"")}>{SUPPORT_PHONE}</a><a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer">Order on WhatsApp ↗</a><p>Karachi, Pakistan</p></div>
  </div>
  <div className="container footer-promise"><span>✧ Premium Botanical Ingredients</span><span>◇ Proudly Made in Pakistan</span><span>↗ Nationwide Delivery</span><span>♡ Pure by Nature</span></div>
  <div className="container footer-signoff">Crafted with Nature.<br/>Trusted by Families.</div><div className="container footer-bottom">© {new Date().getFullYear()} Safa Bliss Naturals{!PUBLIC_LAUNCH&&" · Development preview"}</div>
</footer>;}
function Price({v}){return <div className="price"><strong>{money(v.pricePkr)}</strong>{v.compareAtPkr>v.pricePkr&&<s>{money(v.compareAtPkr)}</s>}</div>;}
function Card({p}){
 const v=p.variants[0],{add}=useCart(),[added,setAdded]=useState(false),n=reviewFor(p.handle).length;
 const saving=v.compareAtPkr>v.pricePkr?v.compareAtPkr-v.pricePkr:0;
 function addQuick(){add(v.id,1);trackAddToCart(p,v,1);setAdded(true)}
 return <article className="product-card">
  <Link to={"/products/"+p.handle} className="product-image">
   <img src={p.images[0]?.url} alt={p.images[0]?.alt||p.title} loading="lazy"/>
   {saving>0&&<span className="sale-tag">Save {money(saving)}</span>}
  </Link>
  <div className="product-card-copy">
   {n>0&&<div className="card-rating" aria-label={"5 out of 5 stars, "+n+" published reviews"}><span>★★★★★</span><small>({n})</small></div>}
   <Link className="card-title" to={"/products/"+p.handle}>{p.title}</Link>
   <Price v={v}/>
   {p.variants.length===1?<button type="button" className={"card-quick-add "+(added?"added":"")} onClick={addQuick}>{added?"Added to Cart ✓":"+ Add to Cart"}</button>:
   <Link className="card-quick-add card-options" to={"/products/"+p.handle}>Choose Size</Link>}
   {added&&<Link className="card-view-cart" to="/cart">View cart</Link>}
  </div>
 </article>;
}
function Grid({list}){return <div className="product-grid">{list.map(p=><Card p={p} key={p.handle}/>)}</div>;}
function SectionHeader({eyebrow,title,desc}){return <div className="section-head">{eyebrow&&<span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2>{desc&&<p>{desc}</p>}</div>;}
function ReviewCards({items}){return <div className="review-grid">{items.map(r=><article key={r.id} className="review-card"><div className="stars" aria-label={r.rating+" out of 5 stars"}>{"★".repeat(r.rating)}</div><p>“{r.body}”</p><small>{r.name} · Customer review</small>{r.images?.[0]&&<img className="review-photo" src={r.images[0]} alt="Customer-submitted review photo" loading="lazy"/>}</article>)}</div>;}
function Promo(){return <div className="promo container"><img src={TRIO.images[0].url} alt="Miracle Hair Growth Trio"/><div><h2>READY TO START YOUR<br/>3-STEP HAIR ROUTINE?</h2><p>Cleanse. Nourish. Activate. · <strong>{money(TRIO.variants[0].pricePkr)}</strong></p><Link className="btn btn-primary" to={"/products/"+TRIO.handle}>Explore the Hair Growth Trio</Link></div></div>;}
const concern=[
["Hair Fall Control","hair-care","natural-hair-growth-oil-with-amla-coconut-argan-miracle-200ml","Hair_Fall_Control.jpg"],
["Hair Growth","hair-care","miracle-hair-growth-trio","Hair_Growth.jpg"],
["Dandruff & Itchy Scalp","hair-care","natural-hair-growth-shampoo-with-amla-reetha-shikakai-200ml","Close-up_hair_scalp_care_2K_202607151109.jpg"],
["Dry & Damaged Hair","hair-care","natural-hair-growth-shampoo-with-amla-reetha-shikakai-200ml","Dry_frizzy_hair_ends_2K_202607151111.jpg"],
["Acne Prone Skin","skin-care","anti-acne-soap-natural-neem-turmeric-moringa-herbal-bar","Anti_Acne_Soap_with_Neem_202607151111.jpg"],
["Radiant Skin","skin-care","skin-brightening-soap","Botanical_flat-lay_Skin_Brighten__2K_202607151111.jpg"],
["Pain Relief","wellness","safa-bliss-pain-relief-oil","Safa_Bliss_Oil_bottle_natural_202607151111.jpg"]
];
function VideoStories({compact=false}){return <div className={"video-grid "+(compact?"video-compact":"")}>{CUSTOMER_VIDEOS.map(v=><a key={v.name} className="video-card" href={v.url} target="_blank" rel="noopener noreferrer" aria-label={"Watch "+v.name+"'s story in a new tab"}><div className="video-thumb"><img src={shopImage(v.thumbnail)} onError={e=>mediaFallback(e,TRIO.images[0].url)} alt={v.name+" video thumbnail"} loading="lazy"/><span className="video-play">▶</span><span className="video-duration">{v.duration}</span></div><div className="video-details"><strong>{v.name}</strong><small>{v.type}</small><p>“{v.quote}”</p></div></a>)}</div>;}
function Faq(){return <section className="section light"><div className="container faq"><SectionHeader title="Frequently Asked Questions"/>
  <details><summary>Do you offer Cash on Delivery?</summary><p>Cash on Delivery is available in Karachi. Orders outside Karachi are handled by manual advance payment. Our team will confirm payment and delivery details before dispatch.</p></details>
  <details><summary>Do you deliver across Pakistan?</summary><p>Yes. Delivery options depend on the destination. Applicable shipping charges and availability will be confirmed during checkout or by our team.</p></details>
  <details><summary>How long does it take to notice a difference?</summary><p>Everyone's hair, skin and routine is different. Cleansing or manageability may be noticed sooner than other changes; we don't guarantee a specific result or timeline.</p></details>
  <details><summary>Are these products suitable during pregnancy or for children?</summary><p>Please review the complete ingredient list and consult your healthcare professional first. A natural ingredient isn't automatically suitable for every person or life stage.</p></details>
  <details><summary>Can I order without creating an account?</summary><p>Yes. Select products, enter delivery details and send the WhatsApp order enquiry. No account is needed.</p></details>
  <details><summary>How can I ask about a product?</summary><p>Use our <a href="/contact">contact page</a> for help choosing a routine and confirming delivery arrangements.</p></details>
 </div></section>;}
// The excerpts below were already featured and attributed to Google reviews
// on Safa Bliss Naturals' existing Shopify homepage. They are not a live
// Google Business Profile API feed. Count (32) was supplied by the owner
// on 15 December 2026; 5.0 rating was displayed by the existing storefront.
// Keep this independent of the 25 imported Judge.me product reviews.
const GOOGLE_REVIEW_SUMMARY = {
  rating: 5.0,
  count: 32,
  sourceUrl: "https://www.google.com/search?q=safa+bliss+naturals",
  reviewLinkIsSearch: true,
  excerpts: [
    { id: "google-suleman", name: "Suleman Haroon", quote: "I have already ordered my second batch.", context: "Repeat purchase" },
    { id: "google-hair", name: "Customer (name not shown)", quote: "my hair became much softer", context: "Shampoo & hair oil" },
    { id: "google-value", name: "Customer (name not shown)", quote: "These products are affordable and the results are much better.", context: "Value & experience" }
  ]
};
function GoogleReviews({id}){
 const {rating,count,sourceUrl,excerpts}=GOOGLE_REVIEW_SUMMARY;
 return <section id={id} className="section google-proof" aria-labelledby="google-reviews-title">
   <div className="container">
     <div className="google-proof-head">
       <div>
         <span className="eyebrow">CUSTOMER EXPERIENCES ON GOOGLE</span>
         <h2 id="google-reviews-title">Trusted by Pakistani Families</h2>
         <p>Read what customers have shared about Safa Bliss Naturals.</p>
       </div>
       <a className="google-rating-tile" href={sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={"Find Safa Bliss Naturals reviews on Google, "+rating.toFixed(1)+" stars based on "+count+" reviews"}>
         <span className="google-brand">Google</span>
         <strong>{rating.toFixed(1)} <span aria-hidden="true">★★★★★</span></strong>
         <small>{count} Google reviews</small>
       </a>
     </div>
     <div className="google-review-grid">
       {excerpts.map(r=><article className="google-review-card" key={r.id}>
         <div className="google-review-card-top"><span className="google-review-source">Google review excerpt</span><span className="google-review-context">{r.context}</span></div>
         <blockquote>“{r.quote}”</blockquote>
         <div className="google-review-card-bottom"><strong>{r.name}</strong><span>Customer feedback</span></div>
       </article>)}
     </div>
     <p className="google-review-note">Review excerpts previously featured on our original website. Google review count may change over time.</p>
     <div className="centered"><a className="btn btn-ghost" href={sourceUrl} target="_blank" rel="noopener noreferrer">Find Our Reviews on Google <span aria-hidden="true">↗</span></a></div>
   </div>
 </section>;
}
function Home(){
 
 const chosen=["miracle-hair-growth-trio","natural-hair-growth-shampoo-with-amla-reetha-shikakai-200ml","natural-hair-growth-oil-with-amla-coconut-argan-miracle-200ml","safa-bliss-hair-growth-serum"].map(byHandle);
 const v=TRIO.variants[0],saving=v.compareAtPkr>v.pricePkr?v.compareAtPkr-v.pricePkr:0;
 return <>
 <section className="hero">
  <div className="container hero-inner"><div className="hero-copy">
   <span className="eyebrow">PURE BY NATURE</span>
   <h1>Nature, Perfected for Everyday Care</h1>
   <p className="hero-description">Discover our botanical hair care routine, thoughtfully crafted to cleanse, nourish and care for healthier-looking hair.</p>
   <div className="hero-deal"><span className="hero-deal-label">MIRACLE HAIR GROWTH TRIO</span><div className="hero-deal-price"><strong>{money(v.pricePkr)}</strong>{saving>0&&<><s>{money(v.compareAtPkr)}</s><span className="hero-savings">Save {money(saving)}</span></>}</div><span className="hero-routine">Cleanse · Nourish · Activate</span></div><a className="hero-google-link" href={GOOGLE_REVIEW_SUMMARY.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label="Find Safa Bliss reviews on Google"><span aria-hidden="true">★★★★★</span> <strong>5.0 on Google</strong> <small>32 reviews · View on Google ↗</small></a>
   <div className="hero-buttons"><Link className="btn btn-primary" to={"/products/"+TRIO.handle}>Explore the Hair Growth Trio</Link><Link className="btn btn-ghost" to="/products">Shop All Products</Link></div><Link className="hero-founder-link" to="/our-story"><span aria-hidden="true">✧</span> Born from a family’s search for better hair care <span aria-hidden="true">↗</span></Link>
  </div>
  <Link className="hero-image-link" to={"/products/"+TRIO.handle} aria-label="Shop Miracle Hair Growth Trio"><img className="hero-photo" src={shopImage("SafaBlissNaturals_Hero_Image.png")} onError={e=>mediaFallback(e,TRIO.images[0].url)} alt="Safa Bliss botanical hair care products" loading="eager" fetchPriority="high" decoding="async"/></Link>
  </div>
 </section>
 <div className="container trust-bar"><span>✧ Botanical care</span><a href={GOOGLE_REVIEW_SUMMARY.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label="Find our 32 reviews on Google">★ 5.0 on Google · 32 reviews <span aria-hidden="true">↗</span></a><span>▣ COD in Karachi</span><span>↗ Nationwide delivery</span></div>
 <section className="section container shop-concerns" id="shop-by-concern">
  <SectionHeader title="Shop By Concern" desc="Find a starting point for your hair, skin or wellness routine."/>
  <div className="concern-grid">{concern.map(([title,slug,handle,file])=><Link key={title} to={"/products/"+handle} aria-label={"Explore "+title+" products"}><img src={shopImage(file)} onError={e=>mediaFallback(e,byHandle(handle).images[0].url)} alt={title} loading="lazy"/><span>{title}</span></Link>)}</div>
 </section>
 <section className="section bestsellers"><div className="container">
  <SectionHeader eyebrow="SHOP THE ROUTINE" title="Our Most Loved Products" desc="From complete hair care kits to everyday botanical essentials."/>
  <Grid list={chosen}/>
  <div className="centered"><Link className="btn btn-ghost" to="/products">View All Products</Link></div>
 </div></section>
 <GoogleReviews id="google-reviews"/>
 <section className="section light"><div className="container"><SectionHeader title="Real Stories. Real Results." desc="Hear directly from people who have shared their Safa Bliss experiences."/><VideoStories/></div></section>
 <section className="section container story-split"><div><span className="eyebrow">OUR STORY</span><h2>It Started at Home.<br/>Not in a Laboratory.</h2><p>One conversation about hair loss sparked our family’s search for better answers. We began learning about herbs and botanical ingredients before creating formulas we would feel comfortable using ourselves.</p><p>That personal journey became Safa Bliss Naturals.</p><Link className="btn btn-primary" to="/our-story">Discover Our Story</Link></div><img src={shopImage("Botanical_composition_on_travert__2K_202607151216.jpg")} onError={e=>mediaFallback(e,byHandle("miracle-hair-series").images[0].url)} alt="Botanical ingredients and Safa Bliss brand story" loading="lazy"/></section>
 <section className="section light"><div className="container"><SectionHeader title="Powered by Nature" desc="Explore the botanical ingredients featured across our formulas."/><div className="ingredient-grid">{INGREDIENTS.map(x=><div key={x.name} className="ingredient-card"><img src={shopImage(x.image)} onError={e=>mediaFallback(e,TRIO.images[0].url)} alt={x.name+" natural botanical ingredient"} loading="lazy"/><h3>{x.name}</h3><p>{x.benefit}</p></div>)}</div></div></section>
 <section className="routine"><div className="container routine-inner"><img src={shopImage("Luxury_cosmetic_product_arrangement_2K_202607151259.jpg")} onError={e=>mediaFallback(e,byHandle("miracle-hair-series").images[0].url)} alt="Complete Safa Bliss hair care routine" loading="lazy"/><div><span className="eyebrow">BOTANICAL ROUTINE</span><h2>Your Complete Hair Care Routine</h2><p>Four essentials: Shampoo, Hair Oil, Serum and Superfood.</p>{["Cleanse — Miracle Herbs Shampoo","Nourish — Miracle Hair Oil","Strengthen — Hair Growth Serum","Support — Hair Revival Superfood"].map((a,i)=><p key={a} className="routine-step"><b>{i+1}</b>{a}</p>)}<Link className="btn btn-gold" to={"/products/"+byHandle("miracle-hair-series").handle}>Explore the Complete Series</Link></div></div></section>
 <Faq/><Promo/>
 </>;
}
function Catalog({slug}){const [params,setParams]=useSearchParams(),[sort,setSort]=useState("featured"),query=params.get("q")||"";let list=products.filter(p=>!slug||p.collections.includes(slug));list=list.filter(p=>p.title.toLowerCase().includes(query.toLowerCase()));if(sort==="az")list.sort((a,b)=>a.title.localeCompare(b.title));if(sort==="price-asc")list.sort((a,b)=>a.variants[0].pricePkr-b.variants[0].pricePkr);if(sort==="price-desc")list.sort((a,b)=>b.variants[0].pricePkr-a.variants[0].pricePkr);return <><div className="collection-heading"><div className="container"><h1>{categories.find(x=>x.slug===slug)?.title||"Products"}</h1></div></div><section className="container section catalog-section"><div className="filter-bar"><label>Search products <input placeholder="Search by name" value={query} onChange={e=>{const next=new URLSearchParams(params);const q=e.target.value;if(q)next.set("q",q);else next.delete("q");setParams(next,{replace:true})}}/></label><label>Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="az">Alphabetically, A–Z</option><option value="price-asc">Price, low to high</option><option value="price-desc">Price, high to low</option></select></label><span>{list.length} products</span></div><Grid list={list}/>{!list.length&&<p>No products match your search.</p>}</section><Promo/></>;}
function CollectionPage(){const {slug}=useParams();return categories.some(x=>x.slug===slug)?<Catalog key={slug} slug={slug}/>:<NotFound/>;}
function ProductBuyingGuide({p}){
 const guide=productGuidance[p.handle];
 if(!guide)return null;
 return <section className="section buying-guide" aria-labelledby="buyer-guide-title">
  <div className="container">
   <div className="buying-guide-head"><span className="eyebrow">BEFORE YOU BUY</span><h2 id="buyer-guide-title">A Routine That Makes Sense</h2><p>Practical product information, with no promises we can't verify.</p></div>
   <div className="buying-guide-grid">
    <div className="buying-guide-steps"><h3>How to use {p.title}</h3><ol>{guide.steps.map((s,i)=><li key={i}>{s}</li>)}</ol><p className="guide-caption">{guide.routine}</p><div className="guide-highlight"><strong>What is included</strong><span>{guide.essentials.join(" · ")}</span></div></div>
    <div className="buying-guide-faq"><h3>Questions worth asking</h3>{sharedProductAnswers.map(([q,answer])=><details key={q}><summary>{q}</summary><p>{answer}</p></details>)}<Link to="/contact" className="guide-contact">Still have a question? Contact us <span aria-hidden="true">↗</span></Link></div>
   </div>
   <p className="guide-disclaimer">Information here supports your purchase decision; always follow the label that comes with your product.</p>
  </div>
 </section>;
}
function Product(){const {handle}=useParams();const p=byHandle(handle);const [img,setImg]=useState(0),[selected,setSelected]=useState(0),[qty,setQty]=useState(1);const {add}=useCart(),navigate=useNavigate();const [added,setAdded]=useState(false);useEffect(()=>{setImg(0);setSelected(0);setQty(1);setAdded(false);},[handle]);if(!p)return <NotFound/>;const v=p.variants[selected]||p.variants[0];const rv=reviewFor(handle);const trio=handle===TRIO.handle;return <>
  <section className="container product-top"><nav className="breadcrumbs"><Link to="/products">All Products</Link> / {p.title}</nav><div className="product-layout"><div className="gallery"><div className="gallery-main"><img src={p.images[img]?.url} alt={p.images[img]?.alt||p.title}/></div><div className="thumbs">{p.images.map((a,i)=><button key={a.url} onClick={()=>setImg(i)} aria-label={"Image "+(i+1)} className={img===i?"active":""}><img src={a.url} alt=""/></button>)}</div></div>
  <div className="product-info"><span className="eyebrow">SAFA BLISS NATURALS</span><h1>{p.title}</h1><Price v={v}/>{rv.length>0&&<a className="rating-link" href="#customer-reviews">★★★★★ {rv.length} customer reviews</a>}
  {p.variants.length>1&&<div className="variant-pills"><label>Choose size</label><div>{p.variants.map((a,i)=><button key={a.id} className={selected===i?"selected":""} onClick={()=>setSelected(i)}>{a.title}</button>)}</div></div>}
  <div className="quantity-line"><label>Quantity</label><div className="qty-control"><button aria-label="Decrease" onClick={()=>setQty(q=>Math.max(1,q-1))}>−</button><span>{qty}</span><button aria-label="Increase" onClick={()=>setQty(q=>Math.min(99,q+1))}>+</button></div></div>
  <button className="btn btn-primary add-cart" onClick={()=>{add(v.id,qty);trackAddToCart(p,v,qty);setAdded(true);}}>{added?"Added to cart ✓":"Add to Cart"}</button>
  <button type="button" className="btn btn-whatsapp-order" onClick={()=>{add(v.id,qty);trackAddToCart(p,v,qty);navigate("/checkout")}}>Order via WhatsApp ↗</button>
  {added&&<Link className="cart-hint" to="/cart">View cart</Link>}
  <p className="short-description">{productGuidance[p.handle]?.summary || snippets(p.descriptionHtml).slice(0,320)}</p><div className="product-promises"><span>✓ Original Safa Bliss product</span><span>✓ Nationwide delivery options</span><span>✓ COD in Karachi</span></div>
  </div></div></section>
  <ProductBuyingGuide p={p}/>
  {trio&&<>
  <section className="section light"><div className="container"><SectionHeader eyebrow="THE 3-STEP ROUTINE" title="HOW TO USE YOUR HAIR CARE TRIO" desc="Cleanse. Nourish. Activate."/><div className="three-steps">{[
    {n:"01",title:"Cleanse",name:"Miracle Herbs Shampoo",image:"Safa_Bliss_shampoo_product_photo__202608271630.jpg"},
    {n:"02",title:"Nourish",name:"Miracle Hair Oil",image:"Product_photography_for_hair_oil_202608271633.jpg"},
    {n:"03",title:"Activate",name:"Hair Growth Serum",image:"ChatGPT_Image_Aug_27_2026_04_35_14_PM.png"}
  ].map(step=><article key={step.n}><img src={shopImage(step.image)} onError={e=>mediaFallback(e,p.images[0].url)} alt={step.name} loading="lazy"/><span>{step.n}</span><h3>{step.title}</h3><p>{step.name}</p></article>)}</div></div></section>
  <section className="trio-formula section"><div className="container"><div><span className="eyebrow">POWERED BY NATURE</span><h2>THE FORMULA</h2><p>Three complementary products, with botanical ingredients selected for a complete hair care routine.</p></div><img src={shopImage("Creating_hair_care_product_image_202608272058.jpg")} onError={e=>mediaFallback(e,p.images[0].url)} alt="Miracle Hair Growth Trio formula and botanical ingredients" loading="lazy"/></div></section>
  <section className="section light"><div className="container"><SectionHeader title="Real Stories. Real Results." desc="Watch original Safa Bliss customer experience videos."/><VideoStories compact/></div></section>
  <section className="section container"><SectionHeader title="Experiences Shared by Our Customers" desc="These comments relate to individual shampoo and oil products—not confirmed Trio purchases."/><ReviewCards items={reviews.filter(r=>["natural-hair-growth-oil-with-amla-coconut-argan-miracle-200ml","natural-hair-growth-shampoo-with-amla-reetha-shikakai-200ml"].includes(r.productHandle)).slice(0,3)}/></section>
  <section className="section expo"><div className="container"><span className="eyebrow">PROUDLY PAKISTANI</span><h2>Made with Purpose</h2><p>Safa Bliss Naturals has participated in Mera Brand Pakistan at Expo Center Karachi.</p><p className="expo-note">Event footage will be incorporated once the original video is independently hosted.</p></div></section>
</>}
  <section className="section container" id="customer-reviews"><SectionHeader title="Customer Reviews" desc={rv.length ? rv.length+" published product reviews" : "No product-specific reviews in the current export."}/>{rv.length>0&&<ReviewCards items={rv}/>}</section><Faq/><Promo/>
</>;}
function WhatsAppCheckout(){
 const {cart,subtotal}=useCart();
 const [customer,setCustomer]=useState({name:"",phone:"",address:"",city:"Karachi",notes:""}),[error,setError]=useState("");
 const items=cart.map(line=>{const found=variantById(line.id);return found?{product:found.p,variant:found.v,quantity:line.qty}:null}).filter(Boolean);
 function update(key,value){setCustomer(s=>({...s,[key]:value}));if(error)setError("")}
 function send(event){
  event.preventDefault();
  try{window.location.assign(makeWhatsAppOrderUrl({customer,items,subtotal,siteOrigin:window.location.origin}))}
  catch(err){setError(err.message||"Please check the delivery details.")}
 }
 if(!items.length)return <section className="section container wa-empty"><h1>Your cart is empty</h1><p>Choose products before entering your delivery details.</p><Link to="/products" className="btn btn-primary">Shop Products</Link></section>;
 return <section className="section wa-page"><div className="container">
  <nav className="breadcrumbs"><Link to="/cart">Your Cart</Link> / Delivery Details</nav>
  <header className="wa-heading"><span className="eyebrow">PERSONAL SERVICE · NO ONLINE PAYMENT</span><h1>Complete Your Order on WhatsApp</h1><p>Add your delivery details and we'll prepare a message containing your selected products, links, photos and estimated subtotal. You can review it before sending.</p></header>
  <div className="wa-layout"><div className="wa-panel">
   <h2>01. Delivery Information</h2><p className="wa-help">All fields marked * are required.</p>
   <form onSubmit={send} className="wa-form">
    <div className="wa-pair"><label>Full name *<input required minLength={2} maxLength={100} autoComplete="name" value={customer.name} onChange={e=>update("name",e.target.value)} placeholder="Your full name"/></label>
    <label>Mobile number *<input required type="tel" inputMode="tel" autoComplete="tel" maxLength={22} value={customer.phone} onChange={e=>update("phone",e.target.value)} placeholder="03XX XXXXXXX"/><small>03…, +92… or 0092… accepted</small></label></div>
    <label>Complete delivery address *<textarea required minLength={10} maxLength={250} rows={3} autoComplete="street-address" value={customer.address} onChange={e=>update("address",e.target.value)} placeholder="House number, street, area, landmark"/></label>
    <label>City *<input required minLength={2} maxLength={70} autoComplete="address-level2" value={customer.city} onChange={e=>update("city",e.target.value)} placeholder="Karachi"/></label>
    <label>Delivery notes (optional)<textarea maxLength={400} rows={2} value={customer.notes} onChange={e=>update("notes",e.target.value)} placeholder="Landmark or special instructions"/></label>
    {error&&<p className="wa-error" role="alert">{error}</p>}
    <div className="wa-privacy"><strong>Privacy first.</strong> Your details are not stored by this website. They are placed in a WhatsApp draft that you choose to send.</div>
    <button className="btn btn-primary wa-submit" type="submit">Continue to WhatsApp ↗</button>
    <p className="wa-help">No payment now. Our team will confirm stock, delivery cost and payment arrangements before accepting your order.</p>
   </form>
  </div>
  <aside className="wa-panel wa-summary"><h2>02. Order Summary</h2>
   {items.map(({product,variant,quantity})=><div className="wa-item" key={variant.id}><Link to={"/products/"+product.handle}><img src={product.images[0]?.url} alt={product.title} loading="lazy"/></Link><div><Link to={"/products/"+product.handle} className="wa-item-title">{product.title}</Link>{variant.title!=="Default Title"&&<small>{variant.title}</small>}<small>Quantity: {quantity}</small></div><strong>{money(variant.pricePkr*quantity)}</strong></div>)}
   <div className="wa-subtotal"><span>Products subtotal</span><strong>{money(subtotal)}</strong></div><p className="wa-shipping">Delivery charges: To be confirmed</p><div className="wa-hint">Karachi: Cash on Delivery may be available. Other cities: advance payment arranged with our team.<p><Link to="/cart">Edit your cart ↗</Link></p></div>
  </aside></div>
 </div></section>;
}
function Cart(){const {cart,quantity,subtotal}=useCart();return <section className="container section cart-page"><h1>Your Cart</h1>{!cart.length?<div className="empty-cart"><p>Your cart is empty.</p><Link className="btn btn-primary" to="/products">Continue shopping</Link></div>:<><div className="cart-lines">{cart.map(line=>{const found=variantById(line.id);if(!found)return null;const {p,v}=found;return <div className="cart-line" key={line.id}><Link to={"/products/"+p.handle}><img src={p.images[0]?.url} alt={p.title}/></Link><div><Link className="cart-title" to={"/products/"+p.handle}>{p.title}</Link><p>{v.title!=="Default Title"&&v.title} {money(v.pricePkr)} each</p><div className="qty-control"><button aria-label="Decrease" onClick={()=>quantity(line.id,line.qty-1)}>−</button><span>{line.qty}</span><button aria-label="Increase" onClick={()=>quantity(line.id,line.qty+1)}>+</button></div><button className="text-button" onClick={()=>quantity(line.id,0)}>Remove</button></div><strong>{money(v.pricePkr*line.qty)}</strong></div>})}</div><div className="cart-summary"><h3>Subtotal: {money(subtotal)}</h3><p>Shipping and final total will be confirmed by our team on WhatsApp.</p><Link className="btn btn-primary" to="/checkout">Enter Delivery Details & Order ↗</Link><Link className="btn btn-ghost" to="/products">Continue shopping</Link><small className="whatsapp-caveat">WhatsApp enquiries are not confirmed orders. Our team will verify availability, delivery and payment.</small></div></>}</section>;}

function CheckoutPreview(){
 const {cart,subtotal,clear}=useCart();
 const [status,setStatus]=useState({ordersEnabled:false,karachiShippingPkr:300,freeShippingThresholdPkr:5000,otherCityShippingPkr:null});
 const [form,setForm]=useState({name:"",phone:"",email:"",address:"",city:"Karachi",notes:""});
 const [requestId,setRequestId]=useState(()=>crypto.randomUUID()),[pending,setPending]=useState(false),[error,setError]=useState(""),[success,setSuccess]=useState(null);
 useEffect(()=>{let active=true;fetch("/api/store-status",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(s=>{if(active&&s)setStatus(s)}).catch(()=>{});return()=>{active=false}},[]);
 const canOrder=status.ordersEnabled&&cart.length>0,karachi=form.city.trim().toLowerCase()==="karachi";
 const shipping=subtotal>=status.freeShippingThresholdPkr?0:(karachi?status.karachiShippingPkr:status.otherCityShippingPkr);
 const update=(k,v)=>setForm(s=>({...s,[k]:v}));
 async function submit(e){e.preventDefault();if(!canOrder||pending)return;setPending(true);setError("");
  try{const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,paymentMethod:karachi?"cod":"manual_advance",idempotencyKey:requestId,items:cart.map(l=>({variantId:l.id,quantity:l.qty})),website:""})});const data=await r.json();if(!r.ok||!data.ok)throw Error(data.error||"Could not record order");setSuccess(data.orderNumber);trackPurchase(data.orderNumber,cart,subtotal+shipping);clear();setRequestId(crypto.randomUUID())}
  catch(e){setError(e.message||"Could not save order")}finally{setPending(false)}
 }
 if(success)return <section className="container section order-success"><h1>Thank you for your order</h1><p>Order <strong>#{success}</strong> was recorded. Our team will contact you to confirm delivery details.</p><Link className="btn btn-primary" to="/products">Continue shopping</Link></section>;
 return <section className="checkout-preview"><div className="container checkout-grid">
 <div><h1>Checkout</h1>{!status.ordersEnabled&&<div className="notice"><strong>Online checkout is currently unavailable.</strong> You can still contact us on WhatsApp with your selected products. No customer details will be collected on this preview form.<div className="whatsapp-checkout"><Link className="btn btn-primary" to="/checkout">Enter Delivery Details & Order ↗</Link></div></div>}
 {error&&<p role="alert" className="checkout-error">{error}</p>}
 <form onSubmit={submit}>
 <h2>Contact</h2><label>Phone number<input type="tel" required placeholder="03XXXXXXXXX" autoComplete="tel" disabled={!canOrder} value={form.phone} onChange={e=>update("phone",e.target.value)}/></label>
 <label>Email (optional)<input type="email" autoComplete="email" disabled={!canOrder} value={form.email} onChange={e=>update("email",e.target.value)}/></label>
 <h2>Delivery</h2>
 <label>Full name<input required maxLength={100} autoComplete="name" disabled={!canOrder} value={form.name} onChange={e=>update("name",e.target.value)}/></label>
 <label>Delivery address<textarea required maxLength={250} autoComplete="street-address" disabled={!canOrder} value={form.address} onChange={e=>update("address",e.target.value)}/></label>
 <label>City<input required maxLength={70} autoComplete="address-level2" disabled={!canOrder} value={form.city} onChange={e=>update("city",e.target.value)}/></label>
 <label>Delivery notes (optional)<textarea maxLength={500} disabled={!canOrder} value={form.notes} onChange={e=>update("notes",e.target.value)}/></label>
 <h2>Shipping</h2><div className="checkout-option">Standard delivery <strong>{shipping===null?"Rate to be confirmed":money(shipping)}</strong></div>
 <h2>Payment</h2><div className="checkout-option">{karachi?"Cash on Delivery — Karachi":"Manual advance payment — other cities"}</div>
 <button type="submit" className={"btn "+(canOrder&&!pending&&shipping!==null?"btn-primary":"btn-disabled")} disabled={!canOrder||pending||shipping===null}>{pending?"Saving order…":canOrder?"Complete order":"Checkout unavailable — preview only"}</button>
 </form></div>
 <aside><h2>Order summary</h2>{cart.map(l=>{const item=variantById(l.id);return item&&<div key={l.id} className="checkout-line"><img src={item.p.images[0]?.url} alt=""/><div>{item.p.title}<small>Qty {l.qty}</small></div><strong>{money(item.v.pricePkr*l.qty)}</strong></div>})}<hr/><p>Subtotal <strong>{money(subtotal)}</strong></p><p>Shipping <strong>{shipping===null?"TBC":money(shipping)}</strong></p><p className="checkout-total">Total <strong>{shipping===null?"TBC":money(subtotal+shipping)}</strong></p><small>Prices in Pakistani Rupees. No card payment gateway is connected.</small></aside>
 </div></section>;
}
function AdminDashboard(){
 const [token,setToken]=useState(""),[orders,setOrders]=useState(null),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function load(){setBusy(true);setError("");try{const r=await fetch("/api/admin-orders",{headers:{Authorization:"Bearer "+token},cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error||"Unable to load orders");setOrders(d.orders||[])}catch(e){setError(e.message);setOrders(null)}finally{setBusy(false)}}
 async function update(id,kind,value){const r=await fetch("/api/admin-orders",{method:"PATCH",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({id,[kind]:value})});if(!r.ok){setError("Unable to update order");return}load();}
 return <section className="container section admin-page"><span className="eyebrow">PRIVATE ADMIN</span><h1>Order management</h1><p>Private access token is kept in memory only.</p>
 <div className="admin-login"><input type="password" value={token} onChange={e=>setToken(e.target.value)} placeholder="Admin access token" aria-label="Admin access token"/><button className="btn btn-primary" disabled={!token||busy} onClick={load}>{busy?"Loading…":"View orders"}</button></div>
 {error&&<p role="alert" className="checkout-error">{error}</p>}
 {orders&&<div className="admin-orders"><p>{orders.length} recent orders</p>{orders.map(o=><article key={o.id} className="admin-order"><div><strong>#{o.order_number}</strong> · {o.name} · {money(o.total_pkr)}<p>{o.phone} · {o.city} · {o.address}</p><small>{new Date(o.created_at).toLocaleString("en-PK")} · {o.payment_method} · Notifications {o.notification_status}</small></div><div><label>Fulfilment<select value={o.fulfillment_status} onChange={e=>update(o.id,"fulfillment_status",e.target.value)}>{["new","confirmed","packed","shipped","delivered","cancelled"].map(s=><option key={s}>{s}</option>)}</select></label><label>Payment<select value={o.payment_status} onChange={e=>update(o.id,"payment_status",e.target.value)}>{["unpaid","paid","refunded"].map(s=><option key={s}>{s}</option>)}</select></label></div></article>)}</div>}
 </section>;
}
function ReviewIndex(){return <section className="section container"><SectionHeader title="Customer Reviews" desc="25 published reviews imported from Judge.me. Customer photographs remain on the original review provider pending migration."/><ReviewCards items={reviews}/></section>;}
function Story(){return <>
 <section className="story-intro"><div className="container story-intro-grid"><div>
  <span className="eyebrow">THE SAFABLISS STORY · PURE BY NATURE</span>
  <h1>It Didn't Start in a Laboratory.<br/>It Started at Home.</h1>
  <p>Safa Bliss began with a question many families know: what can we do when the products we've always trusted no longer feel right for us?</p>
  <p>One conversation about hair loss inspired us to look more closely at what goes into everyday hair and skin care.</p>
  <Link to="/products" className="btn btn-primary">Explore Our Products</Link>
 </div><img src={shopImage("Botanical_composition_on_travert__2K_202607151216.jpg")} onError={e=>mediaFallback(e,TRIO.images[0].url)} alt="Botanical ingredients selected for Safa Bliss Naturals" loading="lazy"/></div></section>
 <section className="section container"><div className="story-chapters">
  <article><span>01 / THE BEGINNING</span><h2>A Conversation That Stayed With Us</h2><p>During a client meeting, a passing comment about hair loss and a possible transplant stayed in our minds. Instead of looking for one more bottle, our family began looking for answers.</p></article>
  <article><span>02 / LEARNING FIRST</span><h2>We Became Students of Botanicals</h2><p>We spoke with experienced herbal practitioners, explored traditional ingredient knowledge, and spent time learning about herbs and oils. We wanted to understand the ingredients before making anything of our own.</p></article>
  <article><span>03 / MAKING IT PERSONAL</span><h2>Formulas We Would Use Ourselves</h2><p>We began blending and refining ideas with care and patience. That family-led search grew into Safa Bliss Naturals: a Pakistani brand for considered hair, skin and everyday wellness routines.</p></article>
 </div></section>
 <section className="story-values section"><div className="container"><span className="eyebrow">WHAT MATTERS TO US</span><h2>Thoughtfully Made. Honestly Presented.</h2><div className="story-values-grid"><div><strong>Traditional botanical knowledge</strong><p>We look closely at why ingredients belong in a routine rather than chasing trends.</p></div><div><strong>Real customer experiences</strong><p>We feature actual feedback and clearly distinguish personal experiences from guaranteed outcomes.</p></div><div><strong>Transparency before promises</strong><p>We believe customers deserve understandable usage guidance and credible information about the products they choose.</p></div></div></div></section>
 <section className="section container story-next"><span className="eyebrow">CONTINUE THE JOURNEY</span><h2>Find Your Everyday Routine</h2><p>Explore the Miracle Hair Growth Trio or browse our full range of botanical essentials.</p><div className="story-buttons"><Link className="btn btn-primary" to={"/products/"+TRIO.handle}>Explore the Trio</Link><Link className="btn btn-ghost" to="/products">Shop All Products</Link></div></section>
 </>;}

function CustomerCare(){return <section className="section container care-page">
<div className="care-head"><span className="eyebrow">WE'RE HERE TO HELP</span><h1>Contact Safa Bliss Naturals</h1><p>Questions about a product, delivery or your routine? Our Karachi-based team is here to help.</p></div>
<div className="care-cards">
<a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer"><span>WHATSAPP</span><h2>Chat With Us</h2><strong>{SUPPORT_PHONE}</strong><p>Product and order enquiries.</p><b>Message on WhatsApp ↗</b></a>
<a href={"tel:"+SUPPORT_PHONE.replace(/\s/g,"")}><span>PHONE</span><h2>Call Us</h2><strong>{SUPPORT_PHONE}</strong><p>Customer support during office hours.</p><b>Call now ↗</b></a>
<a href="mailto:support@safabliss.pk"><span>EMAIL</span><h2>Write to Us</h2><strong>support@safabliss.pk</strong><p>Order, product and delivery questions.</p><b>Send email ↗</b></a>
</div><div className="care-details"><div><h2>Support Hours</h2><p>Monday to Friday: 9 AM–6 PM</p><p>Saturday: 9 AM–4 PM</p><p>Sunday: Closed</p><p>Pakistan Standard Time · Published response target: 24 hours</p></div><div><h2>Connect With Us</h2><p><a href="https://www.instagram.com/safablissnaturals" target="_blank" rel="noopener noreferrer">Instagram ↗</a></p><p><a href="https://www.facebook.com/safabliss" target="_blank" rel="noopener noreferrer">Facebook ↗</a></p><p><a href="mailto:wholesale@safabliss.pk">Wholesale enquiries ↗</a></p><p><a href="mailto:feedback@safabliss.pk">Feedback ↗</a></p></div></div>
<div className="care-cta"><p>Have your order number handy when contacting support.</p><Link to="/faq" className="btn btn-ghost">Explore FAQs</Link></div></section>}
function IngredientsPage(){const rel={Amla:"natural-hair-growth-oil-with-amla-coconut-argan-miracle-200ml",Reetha:"natural-hair-growth-shampoo-with-amla-reetha-shikakai-200ml",Hibiscus:"natural-hair-growth-oil-with-amla-coconut-argan-miracle-200ml","Aloe Vera":"natural-hair-growth-shampoo-with-amla-reetha-shikakai-200ml",Neem:"anti-acne-soap-natural-neem-turmeric-moringa-herbal-bar",Licorice:"skin-brightening-soap"};return <section className="section container ingredient-library"><div className="care-head"><span className="eyebrow">BOTANICAL KNOWLEDGE</span><h1>Our Ingredient Library</h1><p>Meet the botanicals behind our everyday care philosophy. Their inclusion in a formula does not guarantee a medical outcome.</p></div><div className="ingredient-library-grid">{INGREDIENTS.map(x=><article key={x.name}><img src={shopImage(x.image)} onError={e=>mediaFallback(e,TRIO.images[0].url)} alt={x.name+" botanical ingredient"} loading="lazy"/><div><span className="eyebrow">PURE BY NATURE</span><h2>{x.name}</h2><p>{x.benefit}</p><Link to={"/products/"+rel[x.name]}>Explore related products ↗</Link>{x.name==="Amla"&&<p><a href="https://safabliss.pk/blogs/ingredient-library/amla-benefits-for-hair" target="_blank" rel="noopener noreferrer">Read our Amla guide ↗</a></p>}</div></article>)}</div><div className="care-cta"><h2>Nature, Understood</h2><p>We choose ingredients with care and encourage customers to check full product labels, especially when managing allergies or sensitivities.</p></div></section>}
function PolicyPage({kind}){const sections={
"shipping-policy":["Shipping & Delivery","We serve Karachi and destinations across Pakistan.","Cash on Delivery is available in Karachi. Other cities are served through advance-payment arrangements. Delivery availability, shipping charges and timing will be confirmed before dispatch. The prior Shopify site advertises free shipping over Rs. 5,000; we will confirm the offer before enabling new checkout."],
"refund-policy":["Returns & Refunds","Questions about a damaged or incorrect order?","Please contact support with your order number and, where relevant, photographs. Do not send items back without return instructions. Eligibility windows, refund methods and any courier costs are pending approval of the final policy; we are not promising an unconditional refund."],
"privacy-policy":["Privacy Policy","How order information will be handled.","When checkout is enabled, we may collect contact details, delivery address, ordered products and optional notes to process and support orders. Our database and necessary courier/notification providers may process this information. Optional analytics are disabled until configured. Contact support to ask about your personal information."],
terms:["Terms & Conditions","How purchases will work.","Product details and prices may change. Orders will be reviewed before fulfilment. Cash on Delivery is offered in supported Karachi locations and manual advance payment applies elsewhere. Product experiences vary; no testimonial guarantees identical results. Checkout is currently disabled during development."]
};const info=sections[kind];if(!info)return <NotFound/>;return <section className="section container policy-page"><span className="eyebrow">CUSTOMER INFORMATION</span><h1>{info[0]}</h1><h2>{info[1]}</h2><p>{info[2]}</p><div className="policy-warning"><strong>Pre-launch review:</strong> The new website's policy wording is awaiting final owner approval. For currently applicable policies, refer to the <a href="https://safabliss.pk" target="_blank" rel="noopener noreferrer">existing Shopify store</a>.</div><p><Link to="/contact" className="btn btn-primary">Contact Customer Support</Link></p></section>}
function SimplePage(){const key=useLocation().pathname.split("/").pop();if(key==="contact")return <CustomerCare/>;if(key==="ingredients")return <IngredientsPage/>;return <PolicyPage kind={key}/>;}
function NotFound(){return <section className="section container"><h1>Page not found</h1><Link className="btn btn-primary" to="/products">Browse products</Link></section>;}

function PageMetadata(){
 const loc=useLocation(),path=loc.pathname;
 useEffect(()=>{
   let title="Safa Bliss Naturals | Botanical Hair, Skin & Wellness",desc="Explore thoughtfully crafted botanical hair care, skin care and wellness products from Safa Bliss Naturals in Pakistan.";
   const productMatch=path.match(/^\/products\/([^/]+)$/);
   if(productMatch){const p=byHandle(decodeURIComponent(productMatch[1]));if(p){title=p.title+" | Safa Bliss Naturals";desc=productGuidance[p.handle]?.summary||"Explore "+p.title+" at Safa Bliss Naturals."}}
   else if(path==="/our-story"){title="Our Story | Safa Bliss Naturals";desc="Discover the family story behind Safa Bliss Naturals and the search for thoughtful botanical hair care."}
   else if(path==="/ingredients"){title="Botanical Ingredient Library | Safa Bliss Naturals";desc="Explore Amla, Reetha, Hibiscus, Aloe Vera, Neem and Licorice in our botanical ingredient library."}
   else if(path==="/contact"){title="Contact Us | Safa Bliss Naturals";desc="Contact Safa Bliss Naturals by WhatsApp, phone or email for product, delivery and order support."}
   else if(path==="/reviews"){title="Customer Reviews | Safa Bliss Naturals";desc="Read customer feedback about Safa Bliss Naturals products."}
   else if(path==="/products"){title="Shop All Products | Safa Bliss Naturals";desc="Explore the complete Safa Bliss Naturals botanical care collection."}
   else if(path.startsWith("/collections/")){const slug=path.split("/").pop(),group=categories.find(c=>c.slug===slug);if(group){title=group.title+" | Safa Bliss Naturals";desc="Explore our "+group.title.toLowerCase()+" products."}}
   else if(path.startsWith("/pages/")||path.startsWith("/policies/")){const key=path.split("/").pop();title=({"shipping-policy":"Shipping & Delivery","refund-policy":"Returns & Refunds","privacy-policy":"Privacy Policy",terms:"Terms & Conditions"}[key]||"Customer Information")+" | Safa Bliss Naturals";}
   else if(path==="/checkout"||path==="/cart"||path==="/admin")title=path.slice(1).replace(/^./,x=>x.toUpperCase())+" | Safa Bliss Naturals";
   document.title=title;
   let description=document.querySelector('meta[name="description"]');
   if(!description){description=document.createElement("meta");description.setAttribute("name","description");document.head.appendChild(description)}
   description.setAttribute("content",desc);
   // Production-only per-route canonical. The Vercel preview stays noindexed.
   if(PUBLIC_LAUNCH){
    let canonical=document.querySelector('link[rel="canonical"]');
    if(!canonical){canonical=document.createElement("link");canonical.setAttribute("rel","canonical");document.head.appendChild(canonical)}
    const cleanPath=path==="/"?"/":path.replace(/\/+$/,"");
    canonical.setAttribute("href","https://safabliss.pk"+cleanPath);
    const robots=document.querySelector('meta[name="robots"]');
    if(robots)robots.setAttribute("content",["/cart","/checkout","/checkout-preview","/admin"].includes(path)?"noindex,follow":"index,follow");
   }
 },[path]);
 return null;
}
function Tracking(){
 const loc=useLocation();
 useEffect(()=>{initTracking()},[]);
 useEffect(()=>{trackPageView(loc.pathname+loc.search)},[loc.pathname,loc.search]);
 useEffect(()=>{
  const match=loc.pathname.match(/^\/products\/([^/]+)$/);
  if(match){const p=byHandle(decodeURIComponent(match[1]));if(p)trackViewContent(p)}
  if(!PUBLIC_LAUNCH&&loc.pathname==="/checkout-preview")fetch("/api/store-status").then(r=>r.json()).then(s=>{if(s.ordersEnabled)trackCheckoutStart()}).catch(()=>{});
 },[loc.pathname]);
 return null;
}
function ScrollTop(){const l=useLocation();useEffect(()=>window.scrollTo(0,0),[l.pathname]);return null;}
export default function Storefront(){return <BrowserRouter><CartProvider><ScrollTop/><PageMetadata/><Tracking/><Header/><main><Routes><Route path="/" element={<Home/>}/><Route path="/products" element={<Catalog/>}/><Route path="/collections/:slug" element={<CollectionPage/>}/><Route path="/products/:handle" element={<Product/>}/><Route path="/cart" element={<Cart/>}/><Route path="/checkout-preview" element={PUBLIC_LAUNCH?<NotFound/>:<CheckoutPreview/>}/><Route path="/checkout" element={<WhatsAppCheckout/>}/><Route path="/admin" element={PUBLIC_LAUNCH?<NotFound/>:<AdminDashboard/>}/><Route path="/reviews" element={<ReviewIndex/>}/><Route path="/our-story" element={<Story/>}/><Route path="/faq" element={<Faq/>}/><Route path="/pages/:slug" element={<SimplePage/>}/><Route path="/policies/:slug" element={<SimplePage/>}/><Route path="/contact" element={<SimplePage/>}/><Route path="/ingredients" element={<SimplePage/>}/><Route path="*" element={<NotFound/>}/></Routes></main><Footer/></CartProvider></BrowserRouter>;}
