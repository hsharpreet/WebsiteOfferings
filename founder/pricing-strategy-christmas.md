<!-- /founder:pricing-strategy · 2026-11-26 · input: Same three Bookfront products at CHRISTMAS effective prices: 60% off setup and monthly, 12 months paid up front, ends 2026-12-31, first 1,000 businesses -->

# Pricing strategy: CHRISTMAS effective prices (run B)

Assumptions: same as run A (`founder/pricing-strategy.md`). Prices from `lib/pricing.ts`: CHRISTMAS = 40% of list, prepaid year, never on packs, priority build or .ca domains.

## 1. Effective prices

| Product | Setup | Monthly | Paid on day 1 (setup + 12 mo) | Year-1 list | Saved | Effective per month, year 1 |
|---|---|---|---|---|---|---|
| Website | $200 | $20 | $440 | $1,100 | $660 | $36.67 |
| Booking | $400 | $52 | $1,024 | $2,560 | $1,536 | $85.33 |
| AI | $800 | $180 | $2,960 | $7,400 | $4,440 | $246.67 (300 min, not 200) |

Month 13: regular monthly, or 30% off if the year is prepaid again: $35, $91, $315.
The cliff at month 13: $20 to $50 is 2.5x, or 1.75x ($35) if prepaid.

## 2. Is the discount good, too deep or too shallow?

- Depth: 60% is far deeper than market annual discounts. Squarespace US $39 vs $29 is about 26% ([pricing](https://www.squarespace.com/pricing), checked 2026-11-24). Google One says "up to 16%" ([plans](https://one.google.com/about/plans), checked 2026-11-24).
- The prepay is not locked in. After 7 days a customer can cancel and get unused months back, with setup kept. So the discount buys cash timing, not commitment. That argues for a smaller discount.
- Still profitable on monthly. Estimate, worst-case use, Stripe included: Website about 89%, Booking about 77%, AI about 63% (at 300 minutes, 300 x $0.16 = $48).
- The weak spot is setup: $200 / $400 / $800 against Harry's hours (unknown; Estimate 4 / 6 / 8 hours, so $50 / $67 / $100 per hour). Alberta designers quote $1,999 and up.
- Verdict: good as a 5-week launch offer, too deep on setup, fine on monthly. Not too shallow.

## 3. The three products at the effective prices

- 1 to 2: +$200 setup, +$32/mo. Easy upsell.
- 2 to 3: +$400 setup, +$128/mo. AI at $180/mo with 300 minutes is below Smith.ai (about C$207 for 75 calls). A strong offer.
- Risk: the cheapest AI price anyone sees is the Christmas one. It must not become the reference price.

## 4. Psychology and launch rules

- Show the struck regular price next to the Christmas price (already on /pricing). The regular price has to be real and still charged after 31 Dec, which it is.
- Cap: "first 1,000 businesses" is more builds than Harry can do. At 4 to 8 hours per site that is 4,000 to 8,000 hours (Estimate). See D-013.
- Grandfathering: Christmas customers keep the month-13 price list. Decide the year-2 step before the first one reaches month 10 (D-015).
- 2027: do not repeat 60%. Use the 15% referral price or the 30% renewal.
