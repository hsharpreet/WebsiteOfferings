# Run 39 (Grok): WEB-030, stop accepting CHRISTMAS after Dec 31, 2026 in code

- From: owner via Telegram, 2026-11-26 ("yes for all A, B, C, D, E"). Item c = WEB-030.

## What HQ understood
Today the end date exists only in wording. `isChristmasCode` (find it in `lib/`) accepts the code forever.
- Make it accept the code only until **2026-12-31 23:59:59 America/Edmonton**. Use one constant for the end date, which later coupons can reuse.
- After the end date: checkout ignores the code with a friendly message in EN/FR/ES ("This code has ended."). The promo banner and pricing promo line stop showing.
- Make the "now" date injectable so tests can check before, on, and after the end.
- Stripe: if a Stripe coupon or promotion code is involved, don't call the Stripe API. List what the owner should expire in the dashboard on Jan 1.

## Hard rules
- No price changes. EN/FR/ES together.
- Run lint, typecheck, tests and `npm run build`. If you can't run commands, say so plainly.

## Done means
- [x] Tests for Dec 31 23:59 Edmonton (accepted) and Jan 1 00:00 Edmonton (rejected); banner hidden after the end.
- [x] All checks pass. Move WEB-030 to Review. Fill in `## Result` below.

## Result

- CHRISTMAS is accepted through 2026-12-31 23:59:59 America/Edmonton and rejected from 2027-01-01 00:00:00 in that zone. One constant: `COUPON_ENDS_MS` in `lib/pricing.ts` (`CHRISTMAS_ENDS_MS` is the same instant). Later coupons call `couponOpen(endsMs, now)` or reuse `COUPON_ENDS_MS`.
- After the end, `POST /api/checkout` with the word CHRISTMAS returns `{ error: "code_ended" }` (409) and does not create a Stripe session. The pay step says "This code has ended." (FR "Ce code est terminé.", ES "Este código ha terminado.") and clears the code. Any other word still checks out at the regular price.
- The offer bar (`components/portal/OfferBar.tsx`) and the /pricing promo line (`components/portal/PricingTable.tsx`) hide after that instant. `now` is injectable. The browser clock takes over after hydration, because prerender cannot call `Date.now()`.
- No price changes. Still showing after the end, on purpose for this card: the home "from $20/mo with CHRISTMAS" line, and the green launch prices next to the struck regular prices on /pricing.
- Stripe was not called. There is no customer-facing promotion code. On 1 Jan 2027, in the Dashboard (live and test), expire `CHRISTMAS-SETUP-60`, `CHRISTMAS-12M-60`, `CHRISTMAS-2026`, and old `CHRISTMAS-60` if it is still listed. Leave `Early2027`.
- Files: `lib/pricing.ts`, `lib/pricing.test.ts`, `app/api/checkout/route.ts`, `tests/unit/checkout-route.test.ts`, `tests/unit/christmas-promo.test.ts`, `components/portal/OfferBar.tsx`, `components/portal/PricingTable.tsx`, `components/portal/use-offer-now.ts`, `components/intake/IntakeForm.tsx`, `lib/i18n/intake.ts`, `docs/BOARD.md`, `docs/STATUS.md`, `docs/14-next-steps.md`, `docs/18-stripe-go-live.md`.
- Checked: `npm run lint` (0), `npm run typecheck` (clean), `npm test` (398 passed), `npm run build` (50 routes). Render tests cover the banner and the promo line at 23:59:59 (shown) and 00:00:00 (hidden).
- Left: not deployed. Home teaser and green launch prices. Owner expires the Stripe coupons on 1 Jan 2027. A checkout in the last 32 minutes before the end still returns `offer_ended` (Stripe needs a 30-minute session). That was already true.
