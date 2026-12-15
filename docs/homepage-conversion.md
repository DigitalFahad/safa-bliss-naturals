# Safa Bliss Conversion UX — Dec 2026

This branch contains a conversion-focused update to the storefront, without activating checkout or promising unimplemented discounts.

Implemented:
- Preserve brand headline while featuring the actual Trio price, compare-at price, Rs. 801 savings (computed from imported catalog) and 3-step product routine.
- Primary hero CTA to Trio product detail, secondary CTA to complete catalog.
- Compact trust strip: 25 published reviews, Karachi COD, nationwide delivery.
- Concern images link to relevant products instead of broad collections.
- Feature Trio, shampoo, oil, serum in the product grid directly after Shop by Concern.
- Single-variant Quick Add; multi-variant Choose Size routes to detail. Shopping cart state persists locally.
- Review counts only appear on products with review records; no fabricated "verified purchase" badge.
- Functional header search with product suggestions; search term persists in catalog URL.
- Responsive mobile Quick Add, updated promotional bottom CTA.
- Conditional Meta Pixel and GA4 support, both OFF unless values are set through Vercel environment variables.

Before enabling analytics, obtain consent where required and confirm privacy policy; set:
- VITE_META_PIXEL_ID — **optional** Meta pixel ID.
- VITE_GA_MEASUREMENT_ID — **optional** GA4 measurement ID.
In Vite these IDs appear in public JS: do not put credentials or secrets in VITE_ variables.

Checkout is still disabled; neither discounts nor live purchase tracking activate without a successful server-acknowledged order.
Confirm Sum10 coupon restrictions, shipping incentives, ownership of domain/media, and backend order capture before DNS migration.
