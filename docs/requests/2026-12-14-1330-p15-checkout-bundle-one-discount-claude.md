# P15 · BLOCKER for release: checkout fails for Website + Booking with a code (Stripe allows one discount)
- From: owner (Telegram 14 Dec 13:12 UTC): "lets release the test version live. Please make sure that the information on the leads dashboard or anywhere (e.g. Stripe products) needs to be updated". HQ created the new Stripe TEST prices ($50, $40, $10, $310) + coupon STRIPE_COUPON_BUNDLE10 (10% forever, applies to the Website/Booking/team product) on the test site, then tested real checkout sessions (bookfront-test):
  - website_basic no code: $440 ✓ · ai_only: $2,450 ✓ · booking_only CHRISTMAS50 teamMembers 2: $285 ✓ · website (W+B) no code: $801 ✓ (bundle coupon on monthly, setup lines inline at 90%)
  - **website + CHRISTMAS50: 500 stripe_error "Array discounts exceeded maximum 1 allowed elements."** (container log). This is the DEFAULT order now (50% is pre-applied).
  - **website + CHRISTMAS60: today $738**, expected $676.80 (setup 800×0.4×0.9 = $288 + 12 months 90×0.4×0.9×12 = $388.80). Check the math.
  - Cosmetic: the Booking monthly line shows as "Website management monthly" (MONTHLY and MONTHLY_BASIC share one Stripe product). Use inline product names or a clear nickname so the customer sees "Booking system, monthly".

## HQ decision on approach (14 Dec 13:25 UTC)
Use BUNDLED PRICES, not combined coupons: when Website + Booking are both ordered, the monthly lines use separate "bundled" Stripe prices that already include the 10% (Website $36/mo, Booking $45/mo, extra team member $9/mo) via new env vars STRIPE_PRICE_MONTHLY_BASIC_BUNDLE, STRIPE_PRICE_MONTHLY_BUNDLE, STRIPE_PRICE_TEAM_MEMBER_BUNDLE (product names: "Custom Website, monthly (bundle)", "Booking system, monthly (bundle)"). Then the only coupon ever sent is the Christmas code (or none), so discounts.length ≤ 1, month 13+ stays $81 by itself, and STRIPE_COUPON_BUNDLE10 is no longer used. One-time setup lines stay inline with the 10% applied. The price check (unit_amount match) must accept the bundled prices. List in the Result the exact prices HQ must create in Stripe (test + live).

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.

## Steps
- [x] 1. lib/checkout.ts: never send more than ONE entry in `discounts`. When a code AND the bundle apply: the one-time lines are already inline (apply both % there); for the monthly recurring lines use ONE combined discount — either (a) a single combined coupon id from env per code (e.g. STRIPE_COUPON_CHRISTMAS50_BUNDLE = 55% for 12 months: 1 − 0.5×0.9) or (b) inline the discounted monthly amounts. Pick the simplest that keeps month 13+ billing at the bundled regular price ($81) and the 50% for exactly 12 months. Write in the Result exactly which new Stripe coupons/env vars HQ must create (id, %, duration, duration_in_months, applies_to).
- [x] 2. Fix the CHRISTMAS60 + bundle total (expected today $676.80 for W+B; then $81/mo from month 13). Line names: "Booking system, monthly" vs "Custom Website, monthly". Unit tests for: W+B no code ($801 today, $81/mo), W+B CHRISTMAS50 ($400.50 today, $40.50/mo months 2–12, $81 from 13), W+B CHRISTMAS60 ($676.80 today, $81 from 13), Booking + 2 staff, AI + Website (AI part $1,300 + $360, no bundle), AI alone. Assert discounts.length ≤ 1. tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
**Approach:** HQ's bundled prices (no combined coupons). When Website + Booking are both ordered, the three monthly lines use their own Stripe prices with the 10% already in. The only coupon ever sent is the Christmas code, so `discounts.length` is 0 or 1. `STRIPE_COUPON_BUNDLE10` is no longer read.

**Files:** `lib/checkout.ts` (bundle price map `RECURRING_BUNDLE`, price check uses the bundled amount, bundle coupon removed), `app/api/checkout/route.ts` (3 new env vars), `.env.example`, `lib/checkout.test.ts`, `tests/unit/checkout-route.test.ts`.

**What HQ must create in Stripe (test + live), CAD, monthly, no tax behaviour change:**
| Env var | Product name | Amount |
|---|---|---|
| `STRIPE_PRICE_MONTHLY_BASIC_BUNDLE` | Custom Website, monthly (bundle) | $36.00/mo |
| `STRIPE_PRICE_MONTHLY_BUNDLE` | Booking system, monthly (bundle) | $45.00/mo |
| `STRIPE_PRICE_TEAM_MEMBER_BUNDLE` | Extra team member, monthly (bundle) | $9.00/mo per member |

Must be exact: the checkout compares each price's `unit_amount` and refuses (501) on a mismatch. **No new coupons.** But the existing CHRISTMAS50 coupon (50%, repeating, 12 months) must have these three new products added to `applies_to.products`, or the 50% will not apply to the bundled monthly lines. Existing prices (`STRIPE_PRICE_MONTHLY` $50, `_BASIC` $40, `_TEAM_MEMBER` $10) are still used for Booking alone / Website alone. Unset `STRIPE_COUPON_BUNDLE10` is fine.

**Naming:** the separate products give "Custom Website, monthly (bundle)" and "Booking system, monthly (bundle)" on the receipt, which fixes the "Website management monthly" mix-up for bundle orders. Booking alone still uses the old `STRIPE_PRICE_MONTHLY` product, so rename that product in Stripe to "Booking system, monthly" (Stripe-side only).

**CHRISTMAS60 $738 vs $676.80:** the code already computes $676.80 (setup $288 + 12 x $32.40, in a unit test). The extra was most likely the bundle coupon being applied together with the prepaid inline lines on the live test; with the coupon gone, no discount is sent for CHRISTMAS60. Re-test on the test site to confirm.

**Checks:** new tests in `lib/checkout.test.ts` ("P15"): W+B no code $801 / $81 a month; W+B CHRISTMAS50 $400.50 today, $40.50/mo (months 2-12), $81 from month 13, one coupon; W+B CHRISTMAS60 $676.80, no coupon, trial to month 13; Booking + 2 staff ($570, and $285 with CHRISTMAS50); Website + AI ($1,700 inline, no bundle); AI alone $2,450. All assert at most one discount. `npx tsc --noEmit` clean, lint 0 errors, vitest 121 files / 1,327 tests pass, `npm run build` ok.

**Left:** HQ creates the prices, sets the env vars, updates the coupon, re-tests the 4 sessions on the test site. Not deployed. Notion sync skipped: Notion tools not used this run (unattended, budget).
