# Two Christmas codes: CHRISTMAS50 monthly cancel-anytime + CHRISTMAS60 prepaid year (WEB-114)
- From: owner via Telegram, 2026-12-02 18:03 and 18:06 UTC (msgs 1142, 1145)
- Agent: frontend-dev + backend-dev

## Owner's words
"Let's offer a 50% discount on the setup and monthly fees. The plan will be cancelable at any time, with no requirement for an upfront annual payment. ... And then we can give 60% on both the pricing when they pay upfront prepaid for a year."
"Go D-024, I like the coupon names as well. Just make sure that whenever we go to the front page, we tell them about the offer on the page somewhere on the front page, the homepage. And when we go to the checkout, it shows the plain pricing and a field to apply coupons. And whenever a customer applies a coupon, then it can suggest at the bottom available coupons, and then they can choose between 50 and 60 and the price changes accordingly."

## Do
Follow `docs/specs/WEB-114-two-christmas-codes.md`: the offer table, "Owner's screen rules", and "Every place to update" sections 1–4 and 8 (code + site + leads + admin + docs). Work through `## Steps` 1–5 in order and tick each box when built and tested; this run may stop after any step, and the next run continues from the first unticked one.
- Every text change in EN, FR and ES together.
- All amounts from `lib/pricing.ts`; no hard-coded prices.
- Stripe: do NOT create live coupons. Code must read the new coupon/promo IDs from env vars (add them to `.env.example`, empty). HQ creates them in test mode then live (steps 6–7).
- Retell and call guide docs (section 6): update the .md files only; the owner pastes them into Retell.
- Headless Chrome screenshots of home and the Pay step (both codes picked) at 1280 and 380 px, light and dark, into `docs/test-reports/2026-12-02-two-codes/`.

## Rules
No deploy, no live Stripe changes, no texts. Lint, typecheck, full tests. Update `docs/STATUS.md` (Next step line), the spec's Steps, and add `## Result` here.
