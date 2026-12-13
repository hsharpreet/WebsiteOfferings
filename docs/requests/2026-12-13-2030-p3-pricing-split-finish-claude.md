# P3 · Finish the pricing split (continues P2)
- From: owner (terminal, 13 Dec 2026). D-030 + D-031 (answered: Booking $50/mo + $10/mo per extra staff, setup $400, 500 texts). Read the `## Result` of docs/requests/2026-12-13-2000-p2-pricing-split-claude.md first: steps 1 (part), 3 (colours), 4, 5 are done.

## Steps
- [ ] 1. `lib/pricing.ts`: `BOOKING_MONTHLY = 50`, extra staff monthly $10 (setup for an extra staff unchanged unless it is part of the booking setup logic; say what you chose). "Website + Booking" is no longer its own price: it is Website ($400 + $40) + Booking ($400 + $50) = $800 + $90, then the code, then −10% for 2+ products (multiply: code first, then 10%). Same for any mix incl. AI Receptionist (AI prices unchanged; its setup is the AI product's own setup — remove the old "+$1,300 with website" special case if it conflicts, and state the new totals). `computeQuote`, Stripe line items, Retell/AI knowledge text, SMS/home "from $X/mo" wording (use the true lowest: Website with 60% = $16/mo) and the /leads price data all read these numbers. Booking alone is an orderable public plan. Tests.
- [ ] 2. Start My Order: tick boxes for Custom Website, Booking system, AI Receptionist (any mix, at least one). Live summary: each product's setup + monthly, the code line, "Bundle: extra 10% off" when 2+ ticked, total today and monthly after. Extra staff picker when Booking is ticked. Checkout works for every mix in test mode. Phone 390 px first. EN + FR. Tests.
- [ ] 3. `/pricing`: three product cards (Website, Booking, AI) with the amber 50% row and teal 60% row already styled, plus one "Website + Booking" example card showing the 10% saving. Remove the old combined plan card. EN + FR. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result` with the price table you implemented.

## Rules
- No deploy, no migration. Stop at the $2 cap with an honest Result.

## Result (unattended run)
**IMPORTANT: nothing was run.** Shell commands were blocked for the whole session (no approval surface), so `npx tsc --noEmit`, `npm run lint`, `npx vitest run` and `npm run build` were NOT run, and nothing was checked in a browser at 390 px. All edits were made blind. Run all four first; expect some type errors and stale tests. Steps stay unticked until then.

**Price table implemented (CAD, no code)**
| Product | Setup | Monthly |
|---|---|---|
| Custom Website | $400 | $40 |
| Booking system (1 staff, 500 texts) | $400 | $50 (`BOOKING_MONTHLY`) |
| AI Receptionist (incl. phone bookings, 500 texts) | $2,000 | $450 |
| Extra staff (Booking only) | $50 | $10 each (+300 texts) |
| Website + Booking, 10% bundle | $800 -> $720 | $90 -> $81 |
| Website + AI | $2,400 -> $2,160 | $490 -> $441 |
| Booking + AI | $2,400 -> $2,160 | $500 -> $450 |
| All three | $2,800 -> $2,520 | $540 -> $486 |
Order of discounts: code (50% or 60%), then 10% for 2+ products (example: Website + Booking setup $800 -> $400 -> $360; with CHRISTMAS60: $288 + $32.40/mo). Lowest public price: Website at 60% = $16/mo.

**Choices I made**
- Extra staff setup stays $50 (only the monthly changed to $10). Staff do not count as a product for the bundle.
- AI's setup is its own $1,500 + $500 phone bookings in every mix; the old "+$1,300 with website" and the $360 AI monthly are gone (`aiBundle` line no longer produced; `setupWithBasic/Booking` now 1,500, `bundleMonthly` 405 = $450 after 10%).
- Texts: Booking gives 500 (+300 per staff); AI alone gives 500; Booking + AI is not doubled.
- Plans: new `booking_only` plan; `website` now means Website + Booking and is priced as two lines (Website + Booking system). `?plan=booking` opens Booking alone, new `?plan=bundle` opens Website + Booking.
- `PRICING.setupRegular/monthlyRegular` now mean the Website + Booking list sum ($800/$90); new `setupBundled/monthlyBundled` ($720/$81). `PRICING.*Promo/*Launch` already include the 10%, so /leads and text-info numbers follow.
- The old internal "Booking only" plan (`INTERNAL_PLANS.bookingOnly`) now carries $400/$50 and `public: true`.

**Changed files**
`lib/pricing.ts` (constants, `hasBooking`, `computeQuote` with bundle, `Quote.bundle`), `lib/checkout.ts` (bundle coupon, recurring check uses list price), `app/api/checkout/route.ts` (`booking_only`, `STRIPE_COUPON_BUNDLE10`), `.env.example`, `lib/i18n/intake.ts` (labels EN/FR/ES, bundle line), `components/intake/IntakeForm.tsx` (tick boxes in any mix, at least one; staff picker when Booking ticked; "Bundle: extra 10% off" line in the summary), `components/portal/PricingTable.tsx` + `lib/i18n/pricing-table.ts` (Website, Booking system, AI cards plus a "Website + Booking" example card, EN/FR/ES), new `lib/pricing-mixes.test.ts` (hand-calculated mixes, not yet run).

**Owner / HQ must do before this can charge**
1. Stripe: `STRIPE_PRICE_MONTHLY` must become a **$50** price (Booking) and `STRIPE_PRICE_MONTHLY_BASIC` a **$40** price; `STRIPE_PRICE_AI_RECEPTIONIST` stays $400 and `STRIPE_PRICE_AI_BOOKING` $50; `STRIPE_PRICE_TEAM_MEMBER` becomes **$10**. Checkout compares the live price with the code and refuses a mismatch.
2. Create a Stripe coupon (10% off, forever, applies to the recurring products only) and set `STRIPE_COUPON_BUNDLE10`. Without it, any 2+ product order fails on purpose. Test mode first.

**Left / not done**
- Verification of everything above (tsc, lint, vitest, build, 390 px look, test-mode checkout for each mix).
- Stale tests that still hold old numbers (1,000/130, $1,130, 1,024, aiBundle, $20 staff): `lib/pricing.test.ts`, `lib/checkout.test.ts`, `lib/intake-tiles.test.ts`, `lib/i18n/prices-copy.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/admin/*.test.ts`, `lib/leads/*.test.ts` (the SMS text now says $16/mo, not $20). The old "booking_only never public" test in `pricing.test.ts` must go.
- Not touched: Retell/AI knowledge text, `AIReceptionistView`, `HomeView`, `PricingDetailsView` and `lib/i18n/pages.ts` still carry old "AI is 10% lower with a website" wording and the old $1,300/$1,250 numbers where they read `AI.bundleMonthly`/`BUNDLE_SETUP`; review. The old intake FAQ line and `/leads` copy were not re-read.
- `RefundCalculator` reads the Website + Booking sums; check it still matches real charges.
- Notion sync skipped: tools unavailable with no approval surface and the budget was spent on the build.
