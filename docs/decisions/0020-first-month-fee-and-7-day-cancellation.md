# 0020 First-month fee, and a 7-day no-questions cancellation

Date: 2026-11-17 · Decided by: Harry (with his wife's input: keep it simple to say on a call)

- Every plan has a **first-month fee** paid on the day of the order = one-time setup + month 1. No
  trial: Stripe bills the monthly items on the first invoice and then on the same day each month.
  Business website $199.99 → $49.99/mo ($150 setup). With online booking $299.99 → $99.99/mo ($200).
  AI receptionist $499.99 → $249.99/mo ($250); with a website $224.99/mo. Animated +$9.99/mo from
  month 1, a price on the website monthly product so CHRISTMAS takes it to $4.00 (Harry, same night). CHRISTMAS: 60% off the first-month fee and 12 months.
- Replaces "first month free" and the 30-day refund of the first paid month (ADR 0016).
- Cancel within **7 days** = 100% refund, less use over 100 AI minutes ($0.25/min) or 100 texts
  ($0.05 each). After that, cancel anytime: billing stops that day; the first-month fee is kept.
- Plan names: "Business website", "Business website with online booking", "Animated …" (never "simple").
- New env var `STRIPE_PRICE_SETUP_BASIC`; prices made by `/root/stripe_prices_2026-11-17.py`.
- LIVE on bookfront.ca 2026-11-17 (commit 11b620c). Stripe applies the 60% to the invoice total, so a
  total can be one cent below the page (e.g. $83.99 vs $84.00); never above.
