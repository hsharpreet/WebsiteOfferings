# P15 · BLOCKER for release: checkout fails for Website + Booking with a code (Stripe allows one discount)
- From: owner (Telegram 14 Dec 13:12 UTC): "lets release the test version live. Please make sure that the information on the leads dashboard or anywhere (e.g. Stripe products) needs to be updated". HQ created the new Stripe TEST prices ($50, $40, $10, $310) + coupon STRIPE_COUPON_BUNDLE10 (10% forever, applies to the Website/Booking/team product) on the test site, then tested real checkout sessions (bookfront-test):
  - website_basic no code: $440 ✓ · ai_only: $2,450 ✓ · booking_only CHRISTMAS50 teamMembers 2: $285 ✓ · website (W+B) no code: $801 ✓ (bundle coupon on monthly, setup lines inline at 90%)
  - **website + CHRISTMAS50: 500 stripe_error "Array discounts exceeded maximum 1 allowed elements."** (container log). This is the DEFAULT order now (50% is pre-applied).
  - **website + CHRISTMAS60: today $738**, expected $676.80 (setup 800×0.4×0.9 = $288 + 12 months 90×0.4×0.9×12 = $388.80). Check the math.
  - Cosmetic: the Booking monthly line shows as "Website management monthly" (MONTHLY and MONTHLY_BASIC share one Stripe product). Use inline product names or a clear nickname so the customer sees "Booking system, monthly".

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.

## Steps
- [ ] 1. lib/checkout.ts: never send more than ONE entry in `discounts`. When a code AND the bundle apply: the one-time lines are already inline (apply both % there); for the monthly recurring lines use ONE combined discount — either (a) a single combined coupon id from env per code (e.g. STRIPE_COUPON_CHRISTMAS50_BUNDLE = 55% for 12 months: 1 − 0.5×0.9) or (b) inline the discounted monthly amounts. Pick the simplest that keeps month 13+ billing at the bundled regular price ($81) and the 50% for exactly 12 months. Write in the Result exactly which new Stripe coupons/env vars HQ must create (id, %, duration, duration_in_months, applies_to).
- [ ] 2. Fix the CHRISTMAS60 + bundle total (expected today $676.80 for W+B; then $81/mo from month 13). Line names: "Booking system, monthly" vs "Custom Website, monthly". Unit tests for: W+B no code ($801 today, $81/mo), W+B CHRISTMAS50 ($400.50 today, $40.50/mo months 2–12, $81 from 13), W+B CHRISTMAS60 ($676.80 today, $81 from 13), Booking + 2 staff, AI + Website (AI part $1,300 + $360, no bundle), AI alone. Assert discounts.length ≤ 1. tsc, lint, vitest, build. Tick; `## Result`. No deploy.
