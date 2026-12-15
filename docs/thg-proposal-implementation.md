# THG proposal — implemented trust & conversion changes

Reference: "THG-x-SafaBliss-Proposal.pdf" (The Halal Gang Productions, 09 September 2026), pages 5, 9, 10, 11.
Brand-story reference: https://safabliss.pk/pages/our-story (original publicly indexed content, retrieved Dec 2026).

Implemented on the **development feature branch only**:
- Homepage: a discreet authentic founder-story invitation in the hero; the existing story block now reflects the family experience.
- Our Story page: replaces the placeholder with a properly structured story based on the original family account; avoids unsupported manufacturing claims and uses locally mirrored botanical image assets.
- Product details: explanatory guide for every active catalog SKU, safe usage guidance grounded in published product information, honest outcome/timeline FAQs, and safety/contraindication guidance. Does **not** claim suitability during pregnancy, breastfeeding, or for children.
- Homepage FAQ: remove unrealistic uniform timeline promises; clarify Karachi COD and other-city prepayment.
- Mobile: responsive new sections, priority hero image loading, sticky add-to-cart within product area.

Explicitly excluded pending evidence or integrations:
- No certificate badges or institutional/ISO claims until actual documents are verified for issuing body, covered products, validity and scope.
- No fake before-and-after photos or promises of guaranteed 90-day results.
- 90-day customer panel and opt-in reorder campaigns are later-phase initiatives, not launch dependencies.
- Checkout remains disabled, because no dedicated Safa Bliss Supabase database + transactional email sender have been configured and verified. The existing Supabase project belongs to a different older project and is inactive: do NOT repurpose without owner approval.
- Delivery fees, COD confirmation processes and refund policy need business-owner signoff and end-to-end testing.
- Conversion tracking support exists but is not sending data until IDs/consent have been configured.
