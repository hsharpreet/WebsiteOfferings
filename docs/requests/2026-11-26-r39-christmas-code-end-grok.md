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
- [ ] Tests for Dec 31 23:59 Edmonton (accepted) and Jan 1 00:00 Edmonton (rejected); banner hidden after the end.
- [ ] All checks pass. Move WEB-030 to Review. Fill in `## Result` below.
