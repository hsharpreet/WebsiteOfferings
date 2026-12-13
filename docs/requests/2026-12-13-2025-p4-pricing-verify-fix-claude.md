# P4 · Verify and finish the pricing split (P2 + P3 wrote code but could not run checks)
- From: HQ for owner (D-030, D-031). Read `## Result` of docs/requests/2026-12-13-2030-p3-pricing-split-finish-claude.md first. HQ's run now: **92 tests fail / 1189 pass**.

## How to work (important)
- Use Read / Grep / Glob / Edit / Write for files. Do NOT use sed, python, awk or `cd … &&` chains (they are not allowed and get denied).
- The ONLY shell commands to run, exactly as written, from the project folder: `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`. These ARE allowed.

## Steps
- [ ] 1. Run `npx vitest run`. Update stale tests to the new prices (P3 Result table) — do not weaken what they check. Fix real code bugs the tests reveal. Get to 0 failures, tsc clean, lint clean.
- [ ] 2. Update the remaining old wording/numbers listed under "Left / not done" in P3: Retell/AI knowledge text, `AIReceptionistView`, `HomeView`, `PricingDetailsView`, `lib/i18n/pages.ts` ("AI is 10% lower with a website", $1,300/$1,250) → the new rule: 10% extra off when 2+ products. Check `RefundCalculator` matches real charges. EN + FR. Tests.
- [ ] 3. `npm run build`. Tick; `## Result`: final price table, the Stripe changes HQ/owner must make (prices, the 10% coupon), anything still open. No deploy.

## Result (unattended run, stopped at the $2 cap — NOT finished)
**State when stopped:** `npx tsc --noEmit` clean. `npx vitest run`: 92 failed -> **30 failed** / 1253 passed (two qa-tester agents were still fixing test files in the background when the budget ran out, so the count may be lower now: re-run). `npm run lint` and `npm run build` were NOT run. Steps 1 and 3 stay unticked; step 2 is mostly done.

**Done**
- `lib/pricing.test.ts` fully updated to the new prices (52/52 pass). Removed the obsolete "booking_only is never public" test (Booking alone is public now).
- Step 2 wording (EN/FR/ES): `lib/i18n/pages.ts` (AI FAQ, "add to a website" lead, `aiBundle`/`aiBundleSetup`), `lib/i18n/what-you-get.ts`, `lib/leads/offer.ts` (Booking alone $400 + $50, Website + Booking list vs bundled, "two or more products take an extra 10%"), `components/portal/AIReceptionistView.tsx` (now uses `quoteProducts`: Website + AI $2,160 + $441/mo, Booking + AI $2,160 + $450/mo), `components/portal/HomeView.tsx` (Website + Booking card shows $720 + $81), `components/admin/RefundCalculator.tsx` (defaults now the real charge $720 / $81, not list $800 / $90).
- Agents were asked to fix: `lib/checkout.test.ts`, `tests/unit/checkout-route.test.ts`, `lib/admin/*.test.ts`, `lib/intake-tiles.test.ts`, `lib/i18n/prices-copy.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/legal-gaps.test.ts`.

**Still failing at last run (stale numbers, not yet confirmed as code bugs)**
`lib/admin/refund.test.ts` (2), `lib/checkout.test.ts` (1), `lib/i18n/prices-copy.test.ts` (4), `lib/i18n/pricing-table.test.ts` (2), `tests/unit/checkout-route.test.ts` (11), and two NEW files the P3 list missed: `tests/unit/pricing-simplify.test.ts` (7), `tests/unit/pricing-table-coupons.test.ts` (2+). The checkout-route failures may be a real issue (e.g. missing `STRIPE_COUPON_BUNDLE10` / price env mocks for 2+ product orders): check first.

**Final price table (CAD, no code)**
| Product | Setup | Monthly |
|---|---|---|
| Custom Website | $400 | $40 |
| Booking system (1 staff, 500 texts) | $400 | $50 |
| AI Receptionist (phone bookings, 500 texts) | $2,000 | $450 |
| Extra staff | $50 | $10 |
Bundle (2+ products, 10% off AFTER the code): Website + Booking $720 + $81/mo; Website + AI $2,160 + $441; Booking + AI $2,160 + $450; all three $2,520 + $486. CHRISTMAS50 Website + Booking $360 + $40.50/mo; CHRISTMAS60 $288 + 12 x $32.40 = $676.80. Lowest public price: Website at 60% = $16/mo. Staff in a bundle get the 10% too (my choice; staff setup $45, monthly $9 each).

**HQ / owner must do in Stripe (test mode first)**
1. Recurring prices: `STRIPE_PRICE_MONTHLY` = **$50** (Booking), `STRIPE_PRICE_MONTHLY_BASIC` = **$40** (Website), `STRIPE_PRICE_TEAM_MEMBER` = **$10**; `STRIPE_PRICE_AI_RECEPTIONIST` stays $400, `STRIPE_PRICE_AI_BOOKING` $50. Checkout refuses a mismatch.
2. Create a **10% off, forever** coupon (recurring products) and set `STRIPE_COUPON_BUNDLE10`. Without it every 2+ product order fails on purpose.

**Left open**
- Finish the failing tests above, then `npm run lint`, `npm run build`, test-mode checkout per mix, 390 px look.
- Dead label `aiBundle` in `lib/i18n/intake.ts` still says "10% off with a website" (never produced as a quote line now); `lib/i18n/legal.ts` lines 193/370/547 and `lib/checkout.ts:70` comment ($359.99) not reviewed.
- Notion sync skipped: out of budget.
