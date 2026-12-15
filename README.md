# Safa Bliss Naturals — Independent Storefront (Pre-launch)

A brand-specific replacement for the current Shopify storefront. Built with React, Vite, GitHub, Vercel preview hosting, and a dedicated Supabase database project.

## Deployment safety
**The Shopify site at https://safabliss.pk remains the real store.** The preview includes a noindex directive and ordering is **OFF** unless a guarded server-side configuration explicitly activates it. Do not change production DNS or cancel Shopify before completing end-to-end test orders.

## Implemented
- 11 active products, variants, local photos, imported 25 Judge.me reviews, and 32 owner-reported Google reviews kept separate.
- Conversion-focused hero, product search, bundles, product-level advice, founder story, testimonial gallery, ingredient library, contact, customer-care policy drafts, cart, and WhatsApp manual-order enquiry fallback. Customer contact number: **+92 335 0352169** (`https://wa.me/923350352169`); WhatsApp is the primary order channel until secure checkout is activated. The `/checkout` form collects name, phone, city, delivery address and optional notes in browser memory only, then prepares a WhatsApp draft with products, page links, photo links and subtotal. The customer must send that draft; click-to-chat cannot auto-attach a photo file.
- Responsive pages, route-specific titles, static sitemap preparation and original brand assets locally mirrored in public/media.
- Server-calculated COD/manual-payment order API, protected API for order administration, validation and mocked regression tests.
- Supabase project **Safa Bliss Store**, ID `aiimmoiiszuqkjywnkke`, Mumbai; secure `sb_orders` table exists with RLS and no public roles granted.
- Vercel has `SUPABASE_URL` and `ORDERS_ENABLED=false`. Sensitive database and notification credentials are **not** yet present.
- `npm run build`, `npm test`; GitHub Actions runs both.

## Still required before accepting online orders
1. Obtain Supabase project secret key/service role key **inside secure dashboards**. Add as encrypted `SUPABASE_SECRET_KEY` only in Vercel; NEVER put it in code, chat or GitHub.
2. Verify a transactional sender domain and set `RESEND_API_KEY`, `RESEND_FROM`, and `ORDER_NOTIFY_EMAIL` in Vercel. Set `ADMIN_ACCESS_TOKEN` to a unique cryptographically random 32+ character secret and `IP_HASH_SALT` to another random value.
3. Confirm exact Karachi and nationwide shipping amounts, free-shipping thresholds, COD restrictions, tax treatment, inventory, and whether the Sum10 welcome voucher should be retained. Configure `SHIPPING_OTHER_PKR` for other-city orders.
4. Add bot protection and notification retry/operations process; verify successful actual order insert, email, backend retrieval, fulfillment and cancellation using non-customer test data.
5. Review/approve return and refund rules, privacy, shipping and terms, and validate any product certification displays against actual certificates.
6. Keep `ORDERS_ENABLED=false` until tests succeed. Never activate this flag merely because the schema exists.
7. SEO: production needs prerender/SSR or equivalent indexable HTML. Preview noindex must be removed only at production launch. Migrate existing article content before shutting Shopify down. Verify URL redirects and Google Search Console.
8. Vercel Hobby is for noncommercial usage. Before a commercial production domain, upgrade to appropriate hosting or choose Cloudflare.
9. Move `safabliss.pk` only after full QA and payment/delivery/fulfillment rehearsal.

## Routes
Home, all-products, collections, 11 product detail URLs, cart, checkout, reviews, our-story, FAQ, contact, ingredients, policy pages, admin and SPA fallback.

## Commands
```bash
npm ci
npm run build
npm test
```
