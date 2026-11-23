# 0018. Two website plans

_2026-11-16, Harry and lead._

- **Website** (`website_basic`): $299 setup, **$49 a month** ($19.60 with CHRISTMAS). The site,
  hosting and security. No online booking or reminders. Every change request is $25.
- **Website with booking** (`website`): $299 setup, **$99 a month** ($39.60 with CHRISTMAS).
  Booking, reminders, two changes a month. Unchanged.
- Why: a shop that takes no appointments should not pay for booking, and Harry wanted a headline
  under $20. Harry said $19.99; $49 with the 60% code gives $19.60, the same pattern as $99 and $39.60.
- The AI receptionist can be added to either plan at the bundle rate, or bought alone.
- Stripe: the $49 price is on the same product as the $99 price, so the coupon covers it
  (`STRIPE_PRICE_MONTHLY_BASIC`).
- Price promise: ~~5 years on the regular website price, 2 years on the AI receptionist~~ (removed, see ADR 0023).
- The Terms no longer state amounts; they point to the Pricing page (`lib/pricing.ts` is the source).
