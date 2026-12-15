# Safa Bliss order system setup — NOT ACTIVE YET
API endpoints: `GET /api/store-status`, `POST /api/orders`, `GET/PATCH /api/admin-orders`.
No live orders are accepted by default. All prices, shipping and payment method rules are calculated **server-side** using the canonical product JSON.

1. Set up a Supabase project and run `supabase/schema.sql` privately in its SQL Editor. Project keys must never be committed.
2. Verify the sending domain with Resend and obtain a sending API key.
3. Add the following to the Vercel project encrypted environment variables (Preview & Production as needed):

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY` (secret/server-only; legacy service-role JWT accepted)
- `RESEND_API_KEY`
- `RESEND_FROM` (verified address, such as `orders@safabliss.pk`)
- `ORDER_NOTIFY_EMAIL` (recipient for new orders)
- `ADMIN_ACCESS_TOKEN` (cryptographically random 32+ characters; server-only)
- `IP_HASH_SALT` (random 32+ characters recommended)
- `SHIPPING_OTHER_PKR` (optional but REQUIRED before outside-Karachi checkout)
- `ORDERS_ENABLED` = `true` **ONLY AFTER** end-to-end verified test orders. Keep unset otherwise.

Rules currently encoded from the visible Shopify site:
- COD only in Karachi, Rs. 300 flat shipping before the free-shipping threshold.
- Free shipping for orders of Rs. 5,000 or more (verify with owner before release).
- Outside Karachi must use manual advance payment and requires the actual shipping rate configured.
- The existing Sum10 first-order coupon remains disabled: enforce first-time eligibility server-side before enabling it.
- No card payments are supported.

The admin API requires `Authorization: Bearer <ADMIN_ACCESS_TOKEN>` on every request. Only use the access token in memory; never store it in source, browser storage or logs. Harden admin authentication and audit logging before long-term production use.

**Required operational tests:** valid Karachi COD order, outside-Karachi advance payment order, quantity/variant tampering, coupon policy, duplicate submission, email notification failure, stock issues, shipping edge cases, admin authorization, cancellation, and GDPR-relevant data handling.

**Important:** This is not a full production security review. Add managed bot protection or stronger distributed rate limiting before launch. Keep Shopify live and do not change DNS until successful order + notification + admin retrieval tests.
