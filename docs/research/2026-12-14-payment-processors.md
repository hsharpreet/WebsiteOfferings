# Card processors vs Stripe (14 Dec 2026)

Docs only. No code change, no new account, no price change. Pages were opened on 14 Dec 2026 unless a line names another date. A bare **$** on a US company's page is not labelled CAD. **Estimate** means the wholesale card cost is assumed, because that number is not on the processor's price page. **Not found** means the page did not show it.

## The company that starts with F

The ad is **Stax**, which was **Fattmerchant** until 2021. Their own pricing page says **"0% markup on direct-cost interchange"** and **"starting at $99/month"**. That "0%" is the markup they do not add. You still pay the bank's interchange (often about 1.3% to 2.3% online in Canada), plus **$0.15** per online sale, plus the monthly subscription.

The other F names are not that ad:

| Name | What it actually is | Use it for Bookfront now? |
|---|---|---|
| **Stax (Fattmerchant)** | US subscription processor. Price page is in dollars, not labelled CAD. Their own company page says United States and Canada. A CAD rate card was **not found**. | No. The monthly fee eats the saving at our size. |
| **Finix** | Stripe-like, for software companies that onboard other merchants. Canada is in their docs (Visa, Mastercard, Amex, Discover, Interac in person, EFT). | No. We are one company taking our own fees, not a payments platform. |
| **Fortis** | Merchant account, quote-based. A Canada disclosure still hosted on their site (file name dated 19 Oct 2022) lists a one-rate online price of **2.89% + $0.25**. | No. That old one-rate is not cheaper in a way that matters, and there is no current public CAD price. |
| **Fiserv / Clover** | Till and card machine, sold in Canada by banks and dealers. A Canadian online rate was **not found**. US direct plans often list about **3.5% + $0.10** for typed or online cards. | No. Built for a counter, not for our checkout. |
| **FluidPay** | A US gateway. The reseller sets the rate. A Canadian small-business price was **not found**. | No. |
| **Float** | The Canadian company of that name is a business spending card. It does not take a customer's payment for a website. | No. |

## One conclusion

**Stay on Stripe.** Look again only when card sales are about **$10,000 a month** and Helcim has put a written all-in quote in front of us. At 10, 50 or 100 clients the yearly gap is tens to a few hundred dollars. Rebuilding checkout, webhooks, receipts, refunds and the customer portal costs more than that.

None of these let a customer type two offers on one hosted checkout (50% for 12 months, and 10% off the website-and-booking bundle for good). We already handle that on Stripe by putting the 10% inside the price, so Stripe only has to apply the Christmas code.

## What each one charges

Online domestic cards, in CAD where the page says so. Payout is how fast the money reaches the bank.

| | Alberta company? | Online card fee | Monthly fee | Payout | Currency |
|---|---|---|---|---|---|
| **Stripe** (what we use) | Yes. Already live. | **2.9% + $0.30**. International cards **+0.8%**. Typed-in cards **+0.5%**. Currency conversion **+2%**. Billing, on top, **0.7%** of subscription volume. Pre-authorized bank debit **1% + $0.40**, capped at **$5**. | $0 for Payments. Billing is the 0.7%, not a flat fee. | A few business days. The exact day count was not on the pricing page opened today. Instant payout is a separate paid option. | CAD |
| **Helcim** (Calgary) | Yes. | Interchange **+ 0.50% + $0.25** while monthly card volume is in the first band (their fee disclosure: **$0 to $50,000**). The margin steps down above that. Their page says most online effective rates land **under 2.5%**. Recurring-billing product: **+0.4%** per charge. Bank debit (EFT): **0.5% + $0.50**, capped at **$8**. | **$0**. No contract, no PCI fee, no cancellation fee. | **Next business morning**, free, on the pricing page. | CAD |
| **Square** | Yes. | Customer pays online: **2.8% + $0.30**. Their Subscriptions page uses that same rate. A card we type, or a card on file in the virtual terminal: **3.3% + $0.15**. Cards issued outside Canada: **+1.5%**. | **$0** on the free plan and on Subscriptions. | Not on the fees page opened today. | CAD |
| **PayPal** | Yes. | PayPal checkout: **2.90% + $0.30**. Advanced card checkout: **2.7% + $0.30**. US sender: **+0.8%**. Fee page last updated **4 Nov 2026**. | **$0** | Lands in the PayPal balance first. A bank withdrawal is a second step. Speed of that withdrawal: **not found** on the fee page. | CAD |
| **Moneris** | Yes. RBC, BMO and ATB send merchants here. | Card not present: **2.85% + $0.30**. In person: **2.65% + $0.10**. Interac online: **$1.00**. Foreign cards: **+0.80%**. | $0 shown on the flat-rate card page. Their separate website product (with Wix) is **$19 to $39 a month** and we would not buy it. | **Not found** on the pricing page. | CAD |
| **Clearly Payments** (Vancouver) | Yes. Membership is "Canadian businesses". | **Cost plus** published markup starts at **$150,000 a year** in card sales: online **0.48% + $0.23** plus the bank's cost. Below that, the public alternative is **Membership**: bank cost **+ $0.08** per sale, **no percentage markup**. | Membership **from $99/month** (up to about $50,000 a month on the Oct 2026 capture of their membership page). Pro on that capture: **$189/month + $0.06**. | **Not found** | CAD |
| **Stax** | Unconfirmed. US price page. Company text says Canada too. No CAD card. | Bank cost **+ $0.15** online (**$0.08** in person). **0%** on top of interchange. | **$99/month** up to $150,000 a year, **$139** to $250,000, **$199+** above. Page does not say CAD. | **Next business day**, on their pricing page. | Page shows **$**, not CAD |
| **Finix** | Canada, for a **platform**, not a normal shop account. | Public platform sheet (Canada tab on the same page; the figures were **not labelled CAD**): **0.30% + $0.15** per card **plus** interchange passed through. Subscription billing: **+0.40%**. A third-party brief (20 Oct 2026) claims a **CAD $550** monthly membership. That figure was **not** on Finix's page. | Not shown as $0. | Canada docs: domestic cards **1 business day** if created before 7 p.m. Pacific, otherwise **2**. | Unlabelled on the price sheet |
| **Fortis** | A Canada disclosure exists. Current signup price: **quote**. | Old hosted disclosure: one-rate online **2.89% + $0.25**, or interchange-plus by quote. | **Not found** | **Not found** | CAD on that disclosure |
| **Clover / Fiserv** | Yes, through a Canadian bank or dealer. | Canadian online rate: **not found**. Do not copy a US 3.5% figure into a Canadian quote. | Plan and hardware, by quote. | **Not found** | CAD when sold here |
| **FluidPay** | A Canadian merchant price was **not found**. | Set by the reseller. | A US reseller example was **$25/month + $0.05**, plus whatever the merchant account charges. | **Not found** | Not a CAD list price |

Helcim is the only one that is both Canadian and free of a monthly floor, and still in the same kind of business as Stripe (online cards, stored cards, an API, webhooks, recurring plans).

## Two discounts on one order

Our case: a customer can have **50% off for 12 months** and, if they take Website and Booking, **another 10% off for as long as they stay**.

| | Setup fee + monthly plan | A code the customer types | Two discounts at once | Hosted pay page, webhooks, a page where they update a card |
|---|---|---|---|---|
| **Stripe** | Yes. This is what checkout does today. | Yes. One promotion code on the hosted Checkout page. | **Not on the hosted page.** The API allows up to **20** discounts on a subscription, applied in order. Two percent-off discounts do not become one simple "60%". The order changes the dollars. We do not need that: the 10% is already inside the Website + Booking price (done 14 Dec), so Checkout only applies the Christmas code. | Yes. Already built. |
| **Helcim** | Yes. Payment plans, subscriptions, add-ons, and an API. Webhooks fire when a card payment happens. | Yes, on their checkout and till. Their help page says the till allows **one code per order**. | **Not found** as "50% for 12 months and 10% forever" on one subscription. You would set the plan price yourself, the same way we already set the bundled price. | Hosted payment pages: yes. A customer portal like Stripe's (change card, cancel, see invoices): **not found**. |
| **Square** | Yes. Subscriptions are **$0/month** plus the **2.8% + $0.30** rate. | Yes for a normal online sale. **One code** at checkout (Canada help). | A lasting second discount on a subscription: **not found**. Community posts say a coupon often hits the first charge only, or the box is missing on a subscription checkout. | Their hosted link: yes. Same portal as Stripe: no. |
| **PayPal** | Yes. A subscription has one price. A cheaper first period is a trial or a separate plan, not a second code. | Not two codes on one subscription. **Not found.** | We would create the plan at the already-discounted price. | Buyer uses PayPal. Webhooks exist. Not our current portal. |
| **Moneris** | Recurring charges exist (vault). It is a gateway: we decide the amount, then send it. | No Stripe-style coupon field was found. | Only if **we** calculate both discounts first. | Hosted Moneris Checkout exists. Replacing our portal and webhook handling is a rebuild. |
| **Clearly, Stax, Finix, Fortis, FluidPay** | Recurring is advertised by Stax, Finix and FluidPay. Clearly sells processing, not a billing product like Stripe Billing. | **Not found** as two codes on one subscription. | Same answer everywhere: put both offers into the price before the charge. | None of them replace Stripe Checkout plus the customer portal without new work. |

**Switching difficulty: high on every row.** Checkout is one Stripe Subscription session (setup charged today, monthly price, Christmas code, prepaid year as a delayed start). Receipts, refunds and the "manage my billing" link hang off that. Helcim will move stored cards for **$0**, which removes one painful step, and still leaves the rest of the rebuild. Budget a few weeks, not an afternoon, and do it only when the fee gap pays for that time.

## What we would pay in a year

Assumptions, so the rows can be checked:

- Each client pays a **$400** setup once, then **$45** a month. Year 1 is 12 card charges: **$445** today (setup + month 1), then 11 charges of **$45**. Year 2 is 12 charges of **$45**. Volume is **$940** in year 1 and **$540** in year 2, per client.
- Fees are rounded to the cent on each charge (2.9% of $445 is $12.905, billed as $12.91, plus $0.30).
- The Stripe column is **cards only**, the comparison the question asked for (2.9% + $0.30). The next column adds Billing's **0.7%**, which we do pay on subscription volume.
- Helcim's real cost depends on the cards. Three wholesale levels are used (interchange plus network fees): **1.30%**, **1.80%**, **2.30%**. Helcim's own margin (0.50% + $0.25) is added. A second Helcim row adds their **0.4%** recurring-product fee. These are estimates, not a quote.
- Stax and Clearly Membership add **$99 x 12 = $1,188 once per account**, not once per client. Stax's $99 may be USD. Counting it as CAD is the kind case for Stax.

### Year 1 (setup + 12 months)

| | 10 clients | 50 clients | 100 clients |
|---|---:|---:|---:|
| Stripe cards, 2.9% + $0.30 | $309 | $1,546 | $3,092 |
| Stripe cards + Billing 0.7% | $374 | $1,872 | $3,744 |
| Square subscriptions, 2.8% + $0.30 | $299 | $1,496 | $2,992 |
| PayPal advanced cards, 2.7% + $0.30 | $290 | $1,452 | $2,904 |
| Moneris, 2.85% + $0.30 | $304 | $1,518 | $3,036 |
| Helcim, cheap cards (1.30% wholesale), no 0.4% | $199 | $996 | $1,992 |
| Helcim, mid cards (1.80%), no 0.4% | $247 | $1,234 | $2,468 |
| Helcim, mid cards, with 0.4% recurring | $284 | $1,422 | $2,844 |
| Helcim, premium cards (2.30%), with 0.4% | $331 | $1,654 | $3,308 |
| Stax, mid cards, plus $1,188 membership | $1,375 | $2,124 | $3,060 |
| Clearly Membership, mid cards, plus $1,188 | $1,367 | $2,082 | $2,976 |
| Stripe bank debit (PAD), 1% + $0.40 cap $5 | $142 | $710 | $1,420 |

### Year 2 (monthly only, no setup)

| | 10 clients | 50 clients | 100 clients |
|---|---:|---:|---:|
| Stripe cards | $193 | $966 | $1,932 |
| Stripe cards + Billing 0.7% | $230 | $1,152 | $2,304 |
| Square subscriptions | $187 | $936 | $1,872 |
| PayPal advanced cards | $182 | $912 | $1,824 |
| Moneris | $190 | $948 | $1,896 |
| Helcim, cheap cards, no 0.4% | $127 | $636 | $1,272 |
| Helcim, mid cards, no 0.4% | $155 | $774 | $1,548 |
| Helcim, mid cards, with 0.4% | $176 | $882 | $1,764 |
| Helcim, premium cards, with 0.4% | $203 | $1,014 | $2,028 |
| Stax, mid cards, plus $1,188 | $1,303 | $1,764 | $2,340 |
| Clearly Membership, mid cards, plus $1,188 | $1,295 | $1,722 | $2,256 |
| Stripe bank debit (PAD) | $102 | $510 | $1,020 |

Reading the table:

- Against the card rate alone, **Square, PayPal and Moneris save about $6 to $19 per client in year 1**, and less in year 2. That is not a reason to move.
- **Helcim** is the only published saving that can reach about **$60 to $110 per client in year 1** (cheap-card estimate, no recurring add-on) or about **$6 per client** if the cards are premium and the 0.4% applies. At 10 clients the whole prize is about **$110 in the kind case**, and Helcim can cost **more** than Stripe in the harsh case ($331 vs $309).
- **Stax and Clearly's $99 membership lose money** at 10 and 50 clients. At 100 clients in year 1, mid-card Stax is about **$32** under Stripe's card-only bill, then **about $400 more expensive in year 2**, because the setups have stopped and the $99 is still there. The "0%" ad does not win at this size.
- **Bank debit on Stripe** is the large saving that does not need a new processor: about **$167 less per client in year 1** than cards ($142 vs $309 at 10 clients, scaled up). It is not free of work. Checkout's one-time bank-debit guide still says subscriptions are not supported in that Checkout flow. A separate Billing guide does cover a PAD subscription. Money can take about **5 business days**. A failed debit or a dispute is **$5**. The customer must sign a PAD agreement. Worth a later look for clients who will pay from a bank account. Not a reason to leave Stripe.

## When a switch would be worth it

Stay until all of these are true:

1. We are taking about **$10,000 a month** on cards (roughly 200 clients at $45, or fewer if setups and the AI plan are in the mix). Helcim's margin only starts to step down at **$50,000** a month, so the first reason to move is the gap versus 2.9%, not a volume tier.
2. Helcim (or another interchange-plus firm) has emailed a quote for **our** business type: online, recurring, Canadian cards, software / websites. The quote's all-in examples, on a $45 charge and a $445 charge, beat Stripe by enough to matter after the 0.4% if we use their recurring tool.
3. There is a quiet stretch to rebuild checkout. Do it in test mode, with one real $1 charge, before any live customer is moved.

Until then, the 10% bundle stays inside the price, and the Christmas code stays the one code Stripe applies.

## Sources

Opened 14 Dec 2026 unless noted.

- Stripe Canada pricing: [stripe.com/en-ca/pricing](https://stripe.com/en-ca/pricing) (cards 2.9% + CA$0.30; Billing 0.7%). Payments detail: [stripe.com/en-ca/payments/pricing](https://stripe.com/en-ca/payments/pricing) (PAD 1% + CA$0.40, cap CA$5). Local methods: [stripe.com/en-ca/pricing/local-payment-methods](https://stripe.com/en-ca/pricing/local-payment-methods). Coupons, up to 20 on a subscription: [docs.stripe.com/billing/subscriptions/coupons](https://docs.stripe.com/billing/subscriptions/coupons). PAD on a subscription is a separate guide from one-time Checkout: [docs.stripe.com/billing/subscriptions/acss-debit](https://docs.stripe.com/billing/subscriptions/acss-debit) and [docs.stripe.com/payments/acss-debit/accept-a-payment](https://docs.stripe.com/payments/acss-debit/accept-a-payment) (Checkout one-time flow: subscriptions not supported there). Settlement "typically 5 business days": same accept-a-payment guide.
- Stax pricing: [staxpayments.com/pricing](https://staxpayments.com/pricing) ($99 / $139 / $199+, $0.15 online, $0.08 in person, next-business-day funding, 0% markup). Fees help: [support.fattmerchant.com/what-are-staxs-fees](https://support.fattmerchant.com/what-are-staxs-fees) (updated page fetched 14 Dec 2026). Company text "United States and Canada": [staxpayments.com/stax-ai-information](https://staxpayments.com/stax-ai-information) (page dated 19 Nov 2025).
- Finix platform pricing: [finix.com/pricing/platforms](https://finix.com/pricing/platforms) (0.30% + $0.15, billing +0.40%, Canada tab present). Canada behaviour: [docs.finix.com/guides/regional-considerations/canada](https://docs.finix.com/guides/regional-considerations/canada). The CAD $550 membership is second-hand (paymentpop.com, 20 Oct 2026) and is **not** treated as Finix's price.
- Helcim pricing: [helcim.com/pricing](https://www.helcim.com/pricing/) (0.50% + $0.25 online at the first band, +0.4% recurring, $0 monthly, next-business-morning, EFT 0.5% + $0.50 cap $8, card migration $0). Fee disclosure last updated 8 Dec 2026: [legal.helcim.com/ca/fee-disclosures](https://legal.helcim.com/ca/fee-disclosures/) (Cloudflare blocked a direct open today; the tier "$0–$50,000, card-not-present 0.50% + 25¢" is from that page's text in search, and it matches the first row on the pricing page). One code per order: [learn.helcim.com/docs/create-a-discount-code](https://learn.helcim.com/docs/create-a-discount-code) (6 Dec 2025). Recurring API: [devdocs.helcim.com/docs/recurring-api](https://devdocs.helcim.com/docs/recurring-api).
- Square Canada fees: [squareup.com/ca/en/payments/our-fees](https://squareup.com/ca/en/payments/our-fees). Subscriptions: [squareup.com/ca/en/subscriptions](https://squareup.com/ca/en/subscriptions) ($0, 2.8% + 30¢). One online code: [squareup.com/help/ca/en/article/8485-create-vanity-code-coupons](https://squareup.com/help/ca/en/article/8485-create-vanity-code-coupons).
- PayPal Canada merchant fees, last updated 4 Nov 2026: [paypal.com/ca/business/paypal-business-fees](https://www.paypal.com/ca/business/paypal-business-fees). Advanced cards 2.7% + $0.30: [paypal.com/ca/business/accept-payments/checkout/integration](https://www.paypal.com/ca/business/accept-payments/checkout/integration).
- Moneris: [moneris.com/en/pricing](https://www.moneris.com/en/pricing) (2.85% + $0.30 card-not-present, foreign +0.80%).
- Clearly: [clearlypayments.com/pricing](https://www.clearlypayments.com/pricing/) (membership from $99/month; cost plus as the other model). Cost-plus bands from $150,000 a year: [clearlypayments.com/pricing/cost-plus](https://www.clearlypayments.com/pricing/cost-plus). Membership $99 + $0.08 and Pro $189 + $0.06 are from a 9 Oct 2026 capture of their membership page (paymentpop, compiled 26 Oct 2026), not re-rendered as a table on the main pricing page today.
- Fortis Canada disclosure PDF (file name 10.19.22, still on fortispay.com): one-rate online 2.89% + $0.25. Not a 2026 quote.
- Clover in Canada is quote-based (paymentgateway.ca comparison, reviewed 8 Nov 2026). No Canadian online list price is used here.
- Our checkout shape (one subscription, setup today, one code): `lib/checkout.ts`. The 10% bundle is inside the price as of 14 Dec (P15).
