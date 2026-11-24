# WEB-049 and friends: pricing page overhaul (Run 4)

Brief: `docs/requests/2026-11-24-pricing-and-site-overhaul.md` (Owner answers override) · Request: `docs/requests/2026-11-24-r4-pricing-claude.md` · Research: `docs/research/2026-11-24-pricing-checkout-research.md`.

## Steps
### WEB-050 (backend-dev, first): lib/pricing.ts
- [x] 1. Minute pack = 100 min for $29; drop per-minute overage text/field; text pack 100 for $5
- [x] 2. CHRISTMAS never applies to packs (setup + monthly only); premium model and custom agents have no price ("custom pricing")
- [x] 3. AI tile $2,000 / $450 with texts + booking included (verify, already so)
- [x] 4. Update lib/pricing.test.ts, checkout.ts and other tests; list Stripe prices to create/archive in the Result
### WEB-050 copy (frontend-dev): Terms EN/FR/ES
- [ ] 5. Refund wording in lib/i18n/legal.ts, intake.ts, order box: 7 days full incl. setup; after: cancel anytime, charged to cancel day, unused prepaid refunded, setup kept. Remove "a prepaid year runs to its end" everywhere
### WEB-049 (frontend-dev): /pricing
- [ ] 6. PricingTable component (3 columns spaced, one highlighted, rows per brief, struck regular + CHRISTMAS price, "5 calls at once" only here, no-lock-in highlight, packs, custom requests + phone, CAD note top right)
- [ ] 7. /pricing page: table + existing order window on right; 380 px stack/swipe
- [ ] 8. Remove prices/extras lists from every other page; Home keeps "Websites from $20/mo"; link to /pricing
### WEB-051 (frontend-dev)
- [ ] 9. /request step 2 plain 3 tiles; remove WEB-041 stage/FLIP code; animated add-on "Available on request; additional charges may apply."
### WEB-056 / 057 / 055 (frontend-dev)
- [ ] 10. /leads "Pricing table" tab reusing PricingTable
- [ ] 11. /leads "What to say" rewritten, short lines (~12 words), EN first
- [ ] 12. /demos: "Booking texts + AI receptionist" group to top
### Verify (qa-tester)
- [ ] 13. lint, typecheck, tests green; Playwright at 1280 and 380 px
