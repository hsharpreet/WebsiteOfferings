# P5 · AI Receptionist combined price: keep the old AI-with-website price (after P4)
- From: owner (terminal, 13 Dec 2026), answer to HQ: "Keep the old AI-with-website price". Meaning: when the AI Receptionist is ordered together with Website and/or Booking, the AI part is $1,300 setup + $360/mo (as before P3). The extra 10% bundle discount applies ONLY to Website + Booking, never to the AI part. AI alone stays $2,000 + $450. Nobody pays more than before.
- Read the `## Result` of docs/requests/2026-12-13-2025-p4-pricing-verify-fix-claude.md first (P4 must be finished).

## How to work
- Files: Read / Grep / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build` (exactly; no sed, python or `cd … &&`).

## Steps
- [x] 0. P4 stopped at the cap with 13 tests failing (see its Result: refund, checkout, prices-copy, pricing-table, checkout-route, + 2 new files). Fix them to the new prices (do not weaken checks; fix real bugs). Also the dead `aiBundle` label in lib/i18n/intake.ts and lib/i18n/legal.ts lines ~193/370/547 + lib/checkout.ts:70 comment. Then step 1.
- [x] 1. `lib/pricing.ts` + `lib/checkout.ts` + checkout route: restore the AI-with-website/booking price ($1,300 + $360) for the AI line whenever Website or Booking is also ticked; 10% bundle only on Website + Booking lines. Update Start My Order summary, /pricing AI card text ("$1,300 + $360/mo with a website or booking"), AI knowledge text, EN + FR. Tests: AI alone, Website + AI, Booking + AI, all three, Website + Booking, with no code / 50% / 60%. 0 failures, tsc, lint, build. Tick; `## Result` with the final price table. No deploy.

## Result (done, verified)
**Checks:** `npx tsc --noEmit` clean · `npm run lint` clean · `npx vitest run` 116 files, 1,284 tests, 0 failures (was 30 failing) · `npm run build` OK. Not deployed.

**Rule now:** AI alone $2,000 + $450/mo. AI with a Website and/or Booking: the AI part is $1,300 setup + $360/mo, no bundle discount (a CHRISTMAS code still applies to it). The extra 10% (after the code) is for Website + Booking only, including their extra staff. Nobody pays more than before.

**Final price table (CAD)**
| Order | No code | CHRISTMAS50 (today) | CHRISTMAS60 (setup + 12 mo prepaid) |
|---|---|---|---|
| Website | $400 + $40/mo | $200 + $20 | $160 + 12 x $16 |
| Booking | $400 + $50/mo | $200 + $25 | $160 + 12 x $20 |
| AI alone | $2,000 + $450/mo | $1,000 + $225 | $800 + 12 x $180 |
| Website + Booking (10%) | $720 + $81/mo | $360 + $40.50 | $288 + 12 x $32.40 |
| Website + AI | $1,700 + $400/mo | $850 + $200 | $680 + 12 x $160 |
| Booking + AI | $1,700 + $410/mo | $850 + $205 | $680 + 12 x $164 |
| All three | $2,020 + $441/mo | $1,010 + $220.50 | $808 + 12 x $176.40 |

**Files changed:** `lib/pricing.ts` (new `AI_COMBO`; 10% only when Website + Booking; `quoteProducts` same; the AI line uses key `aiBundle` = $310 recurring + the $50 phone-bookings price = $360), `lib/checkout.ts` (comments; the bundle coupon is needed only for Website + Booking; the `aiBundle` line already used `STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE`), `.env.example`, `components/portal/PricingTable.tsx` (AI card line "$1,300 + $360/mo with a website or booking", EN/FR/ES), `components/portal/AIReceptionistView.tsx`, `lib/i18n/{intake,pages,what-you-get,legal}.ts` (Start My Order summary, AI page, FAQ, what-you-get, Terms wording; EN/FR/ES; the dead "10% off with a website" label is replaced). Tests updated to the new numbers (pricing, pricing-mixes, intake-tiles, checkout, prices-copy, pricing-table, pricing-simplify, pricing-table-coupons) with cases for each mix and code; the table tests now expect the 4th Website + Booking example card.

**Stripe changes for HQ/owner (test mode first)**
1. New recurring price **$310/mo** for `STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE` (checkout refuses a mismatch). `STRIPE_PRICE_AI_RECEPTIONIST` stays $400, `STRIPE_PRICE_AI_BOOKING` $50.
2. `STRIPE_COUPON_BUNDLE10` (10% off, forever) must be limited to the Website, Booking and team-member products so it never touches the AI. It is used only for Website + Booking orders now.
3. P4 prices still to set: `STRIPE_PRICE_MONTHLY` $50, `STRIPE_PRICE_MONTHLY_BASIC` $40, `STRIPE_PRICE_TEAM_MEMBER` $10.

**Left open**
- No test-mode checkout per mix and no 390 px look yet (needs the Stripe prices above).
- The Spanish `addToSiteLead` line in lib/i18n/pages.ts is English (it already was).
- Older docs (docs/06-pricing.md, call cheat sheet, Retell knowledge file outside lib/) may still show pre-P5 numbers; not reviewed.
- Notion sync: see docs/STATUS.md.
