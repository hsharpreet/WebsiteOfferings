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

## Result
Completed Steps 1–5 of `docs/specs/WEB-114-two-christmas-codes.md` (no deploy, no live Stripe changes, no texts sent).

### What changed
- **Pricing, checkout, notifications & refund (Step 1):**
  - `.env.example` — added empty `STRIPE_COUPON_CHRISTMAS50`, `STRIPE_PROMO_CHRISTMAS50`, `STRIPE_PROMO_CHRISTMAS60`.
  - `lib/pricing.ts` — added `PROMO_CODES`, `PROMO_OFFERS`, `ALL_PROMO_WORDS`, `resolvePromoCode`, `matchPromoCodeWord`, `monthlyPromoPrice`, `launchPrice(regular, offPercent)`, `*MonthlyPromo` fields, and 3-mode `computeQuote` (regular, `CHRISTMAS50` 50% monthly 12 mo, `CHRISTMAS60` / legacy `CHRISTMAS` 60% prepaid year).
  - `lib/checkout.ts` & `app/api/checkout/route.ts` — added `CHRISTMAS50` checkout path (inline 50% setup + `discounts` from `STRIPE_PROMO_CHRISTMAS50` / `STRIPE_COUPON_CHRISTMAS50`, monthly billing, `billing_mode` + `promo_code` metadata), shared 100-business cap across `(CHRISTMAS50,CHRISTMAS60,CHRISTMAS)`, and `sessionTotalMatches` guard on all non-prepaid orders.
  - `lib/signup-notify.ts`, `lib/customer-emails.ts`, `lib/admin/refund.ts`, `components/admin/RefundCalculator.tsx` — support both codes, +100 bonus AI minutes on both, and monthly (`prepaidMonths: 0`) vs prepaid-year refund rules & presets.
- **Website pages EN/FR/ES & styling (Step 2):**
  - `components/portal/HomeView.tsx`, `lib/i18n/pages.ts`, `lib/i18n/portal.ts` — Home teaser updated to "Websites from $25/mo, cancel anytime", added visible two-code offer block (`CHRISTMAS50` and `CHRISTMAS60`, auto-hidden after `COUPON_ENDS_MS`), updated OfferBar and mobile bar in EN/FR/ES.
  - `components/portal/PricingTable.tsx`, `components/portal/PlanPrices.tsx`, `lib/i18n/pricing-table.ts` — PricingTable banner names both codes; each plan shows regular, 50% monthly, and 60% prepaid year rates.
  - `components/intake/IntakeForm.tsx`, `lib/i18n/intake.ts` — `/request` Pay step shows plain regular pricing first with an empty coupon box, "Available codes" tap-to-apply cards with live order totals and savings, Remove code button, clear Monthly vs Prepaid year badge, and instant switching between 50% and 60% (or typing any case / legacy `CHRISTMAS`).
  - `lib/i18n/what-you-get.ts`, `lib/i18n/legal.ts`, `lib/i18n/support.ts`, `lib/seo.ts`, `app/globals.css` — EN/FR/ES copy and responsive styles updated; zero remaining "no discount for monthly" strings.
- **Leads dashboard & info text (Step 3):**
  - `components/leads/LeadsView.tsx`, `lib/leads/offer.ts`, `lib/leads/playbook.ts` — updated `PriceBox`, `BookingOnlyRow`, and call briefs for both codes.
  - `lib/leads/text-info.ts` — leads with `CHRISTMAS50` 50% monthly prices + "cancel anytime" and mentions `CHRISTMAS60` 60% prepaid year, localized GSM-7 end dates, ≤ 4 segments in EN/FR/ES.
- **Admin portal (Step 4):**
  - `lib/admin/types.ts`, `lib/admin/normalize.ts`, `lib/admin/data.ts`, `components/admin/AdminView.tsx` — shows customer `promoCode` and `billingMode` (`Monthly` vs `Prepaid year`), infers `prepaidMonths: 0` for `CHRISTMAS50` so refund calculator applies the 7-day rule cleanly.
- **Docs, call guides, Retell drafts & ADR (Step 5):**
  - `docs/06-pricing.md`, `docs/18-stripe-go-live.md`, `docs/22-call-cheat-sheet.md`, `docs/guides/calls/01-how-bookfront-works.md`, `docs/guides/calls/02-call-script.md`, `docs/guides/calls/03-common-questions.md`, `docs/retell-bookfront-agent.md`, `docs/retell-knowledge-base.md`, `docs/media/ad-launch-plan.md`, `docs/decisions/0028-two-christmas-codes.md`, `docs/decisions/README.md`.
- **Tests updated/added:** `lib/pricing.test.ts`, `lib/checkout.test.ts`, `tests/unit/checkout-route.test.ts`, `lib/admin/refund.test.ts`, `lib/admin/admin.test.ts`, `tests/unit/admin-page.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/i18n/prices-copy.test.ts`, `lib/legal-gaps.test.ts`, `tests/unit/christmas-promo.test.ts`, `lib/customer-emails.test.ts`, `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`.

### Verification
- `npm run lint` — 0 errors, 0 warnings.
- `npx tsc --noEmit` — clean.
- `npm test` — **85 files, 870 passed, 0 failed**.
- `npm run build` — green (81 static pages + Proxy).
- Headless Chrome (`docs/test-reports/2026-12-02-two-codes/`): **18 screenshots** across Home, Pricing, and `/request` Pay step (regular, `CHRISTMAS50`, `CHRISTMAS60`) at **1280 px and 380 px, light and dark** — **0 px horizontal overflow**, **0 console/page errors**; confirmed empty coupon box on load, instant tap-to-apply totals ($1,130 → $565 / $65/mo → $1,024), and lowercase `christmas` → `CHRISTMAS60`.
- `git grep` confirmed zero active code or current-doc occurrences of "no discount for monthly" (EN/FR/ES).

### Left for HQ / Owner (Steps 6–7)
1. **Test mode (Step 6):** Create a 50% off, 12-month repeating Stripe coupon restricted via `applies_to.products` to the 6 discounted recurring plan products ONLY (NOT managed `.ca` domain), set `STRIPE_COUPON_CHRISTMAS50` (and optional `STRIPE_PROMO_CHRISTMAS50` / `STRIPE_PROMO_CHRISTMAS60`) per `docs/18-stripe-go-live.md`, and run 4242 test checkouts for `CHRISTMAS50`, `CHRISTMAS60`, and legacy `CHRISTMAS`.
2. **Live release (Step 7):** Repeat the Stripe coupon/promo setup in live mode, paste the updated `docs/retell-bookfront-agent.md` & `docs/retell-knowledge-base.md` text into Retell, and deploy when the owner says "release now".

