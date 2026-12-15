# Safa Bliss Cloudflare launch checklist

This is the production setup for the WhatsApp-first store. Do not switch domain until the *.pages.dev site works on mobile.

## 1. Pages Git deploy
- Go to Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git.
- Connect GitHub repository DigitalFahad/safa-bliss-naturals.
- Select production branch shopify-replacement-v1 (not main).
- Build command: npm run build:live
- Output directory: dist
- Root directory: /
- Node version: 22 (set NODE_VERSION=22 if needed).
- No Supabase or Resend API credentials are needed because this release ONLY prepares WhatsApp enquiries.

## 2. Domain preparation
- In Cloudflare add safabliss.pk as a DNS zone and add the apex plus www as Pages custom domains.
- Domain currently uses external nameservers dns77.topsecureservers.com and dns76.topsecureservers.com.
- Before replacing nameservers, copy and verify ALL DNS records, especially MX, SPF, DKIM, DMARC, email and other app records.
- Use the exact nameservers assigned by Cloudflare, and change them at the actual domain registrar after email DNS is preserved. Never guess DNS values.
- First test the Cloudflare pages.dev URL, product photos, category routes and WhatsApp checkout.

## 3. Safety
- Ordinary npm run build remains a noindex Vercel development preview.
- Cloudflare npm run build:live produces indexable HTML, removes preview banner, and hides inactive admin and old checkout-preview routes.
- Customer data in WhatsApp checkout is not saved to Supabase; it is placed into a WhatsApp message URL and transmitted to WhatsApp when customer continues. The user sends it explicitly.
- First-product photo URLs are included in the message; wa.me links cannot auto-attach photographs.
- Confirm prices, delivery availability, return policy, privacy disclosure and product-page content before custom-domain launch.
- Keep a record of manual WhatsApp orders for fulfilment.
- SPA SEO still requires further improvements before being considered equivalent to a Shopify server-rendered store.
