export function productionIndexHtml(original){
 const noindex='<meta name="robots" content="noindex,nofollow"/>';
 const title='<title>Safa Bliss Naturals — Development Preview</title>';
 const description='<meta name="description" content="Safa Bliss Naturals storefront development preview. Orders are disabled." />';
 if(!original.includes(noindex)||!original.includes(title)||!original.includes(description))throw Error("Unexpected preview HTML. Live release blocked.");
 return original
  .replace(noindex,'<meta name="robots" content="index,follow"/>')
  .replace(title,'<title>Safa Bliss Naturals | Botanical Hair, Skin & Wellness</title>')
  .replace(description,'<meta name="description" content="Shop Safa Bliss Naturals botanical hair, skin and wellness care in Pakistan. Select products and send a manual order enquiry on WhatsApp." />')
  .replace("</head>",'<link rel="canonical" href="https://safabliss.pk/" /></head>');
}
