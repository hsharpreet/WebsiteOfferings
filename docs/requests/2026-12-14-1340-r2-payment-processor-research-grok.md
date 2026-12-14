# R2 [research] · Lower-fee alternatives to Stripe for Bookfront (Canada), incl. combining discounts
- From: owner (Telegram 14 Dec 13:18 UTC): "This reminds me of an ad of a company that is possibly a competitor of Stripe, just as easy to work with, and they have either a zero fee or very less fee than Stripe. I think it starts with the letter F. ... Could you please do a research and let me know, and maybe we can explore that service, including if multiple offers are possible there?"
- Agent: market-researcher. Output: docs/research/2026-12-14-payment-processors.md. Plain business language, sources with dates, CAD.

## Questions
1. Which Stripe-like processors advertise zero or very low fees to Canadian small businesses? Find the "F" one the owner saw (candidates: Finix, Fortis, Fiserv/Clover, Fattmerchant/Stax, FluidPay, Float, others) and also Helcim, Square, PayPal, Moneris, Clearly Payments. For each: available to an Alberta company? online card fee (%, fixed), monthly fee, payout speed, CAD.
2. For each: recurring subscriptions with a setup fee, promo codes, and whether MORE THAN ONE discount can apply to one order/subscription (our case: 50% code for 12 months + 10% bundle forever). How hard is it to switch from Stripe Checkout (hosted page, webhooks, customer portal)?
3. Our volume is small (first clients). Show the yearly fee difference vs Stripe (2.9% + $0.30 CAD domestic online) at 10, 50 and 100 clients paying ~$45/mo average plus setup.
4. Recommendation: stay on Stripe or switch, and when. One conclusion.

## Result

- **What changed:** `docs/research/2026-12-14-payment-processors.md` (new), one line in `docs/research/README.md`, WEB-155 marked done on `docs/BOARD.md`, a short note at the top of `docs/STATUS.md`. No code, no new account, no price change, no decision left open.
- **Finding:** The F company is Stax, formerly Fattmerchant. "0%" is 0% markup, on top of interchange, $0.15 per online sale, and $99/month (page does not say CAD). At 10–100 clients that monthly fee costs more than Stripe. Helcim (Calgary, $0/month, interchange + 0.50% + $0.25 online) is the only real Canadian saving, and it is tens to a few hundred dollars a year until volume is higher. Square, PayPal and Moneris are within about 0.2% of Stripe. No hosted checkout stacks a 12-month 50% code and a forever 10% code. We already put the 10% inside the price.
- **Conclusion:** Stay on Stripe. Ask Helcim for a written quote only around $10,000 a month in card sales. Bank debit on Stripe (1% + $0.40, cap $5) is a larger saving than any processor switch, and it is not built.
- **How it was checked:** Official pricing pages opened 14 Dec 2026 (Stripe, Stax, Finix, Helcim, Square, PayPal, Moneris, Clearly). Fee totals recomputed per charge, rounded to the cent. Helcim and Stax dollar rows use three assumed wholesale levels (1.30%, 1.80%, 2.30%) and are labelled estimates. After the doc edit: lint 0 errors (4 existing warnings in media render scripts, not touched), typecheck clean, vitest 1,335 passed. No browser check (no page changed).
- **What's left:** Nothing to build. Owner can read the note. Do not open a Stax account from the ad.
