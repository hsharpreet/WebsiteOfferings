# 0022 Whole-dollar monthly prices; renew the year at 30% off

Date: 2026-11-20 · Decided by: Harry · Changes the monthly numbers in ADR 0021 (setups unchanged)

- Monthly prices lose the cents: website $50, booking $130, AI $400 ($360 with a website), extra team member $20, phone bookings add-on $50, animated $10, managed domain $5. Premium $49 and the 500-minute pack $149 unchanged.
- Why: mixed "$129.99" and "$52" did not line up, and B2B services use whole dollars. With CHRISTMAS (60%) every monthly price is a whole number ($20, $52, $160, $144, $8, $4). Prepaid-year totals are unchanged ($439.60 / $1,023.60 / $2,519.60); an extra member becomes +$116.
- Year 2 on: pay monthly at the regular price, or **renew the year up front at 30% off** ($35 / $91 / $280, $252 with a website). Every year, one year at a time, no multi-year contract. Premium and packs excluded. Market: annual plans are 17–30% off monthly (Shopify ~25%, Squarespace ~29%, Jobber up to 25%, HighLevel 2 months free).
- The order form no longer shows "Regular monthly from month 13" on every step; it shows what the first year works out to per month and one quiet year-2 line. Step 5 (pay) still shows the monthly fee and its date, and Stripe shows it too.
- Stripe calls the prepaid year a "trial"; a note above the pay button explains it (`prepaidYearNote`).
- Renewal is manual for now (a Stripe invoice for the year + move the trial end); the flow and the reminder email are in the parking lot, needed by Oct 2027.
- Later the same day (Harry): setups round too, $500 / $1,000 / $1,500 (with AI $1,800 / $2,250; phone bookings $500), so every price and every CHRISTMAS price is whole ($440 / $1,024 / $2,520 a year). The AI receptionist has **no price lock** any more (costs follow call minutes; 30 days' notice of a change); the website kept its 5-year lock (removed later, ADR 0023). Texting and the AI line: "ready within 4 weeks, subject to the phone carriers' approval". The note above Stripe's button links the refund policy on every order.
- LIVE on bookfront.ca 2026-11-20 (commit 69a1cbf) after Harry's go-ahead. Stripe prices by `/root/stripe_prices_2026-11-20.py`; eight live sessions matched ($440 / $1,024 / $2,520 / $2,688 / $3,252; no code $550 / $1,130 / $1,900).
