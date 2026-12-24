# 22. Call cheat sheet (prices and answers for sales calls)

_For whoever makes or takes sales calls. Updated 2026-12-02 (WEB-114). The website and `lib/pricing.ts` are the source of truth; if this sheet and the site disagree, the site wins. All prices CAD, taxes extra. Say "Custom AI Receptionist", not "AI receptionist"._

## The plans

| Plan | Setup (one-time) | Monthly | 50NY2027 (50% off, monthly, 12 mo) | 60NY2027 (60% off, prepaid year) | Year 2, paid up front (30% off) |
|---|---|---|---|---|---|
| Custom Website | $500 | $50 | **$250 + $25/mo** ($275 today) | **$440 today** ($200 setup + 12 × $20) | $35/mo |
| Website with online booking | $1,000 | $130 | **$500 + $65/mo** ($565 today) | **$1,024 today** ($400 + 12 × $52) | $91/mo |
| Extra team member (booking) | $50 | $20 | **+$25 + $10/mo** (+$35 today) | **+$116** ($20 + 12 × $8) | $14/mo |
| Custom AI Receptionist | $2,000 | $450 | **$1,000 + $225/mo** ($1,225 today) | **$2,960 today** | $315/mo |
| Website + Custom AI Receptionist | $1,800 | $410 | **$900 + $205/mo** ($1,105 today) | **$2,688 today** | $287/mo |
| Booking website + Custom AI Receptionist | $2,250 | $490 | **$1,125 + $245/mo** ($1,370 today) | **$3,252 today** | $343/mo |

**Booking only (on request, NOT on the website):** $500 setup, $80/mo · **50NY2027:** **$250 + $40/mo** ($290 today, cancel anytime) · **60NY2027:** **$584 today** ($200 + 12 × $32) · $56/mo in year 2. 1 staff member and 500 texts included; extra staff +$50 setup and +$20/mo. **When to offer:** the shop already has a website and only wants online booking. Quote it only if they ask; never put it on /pricing or in an order.

Phone bookings and 500 texts are included in the Custom AI Receptionist. Do not quote them as an add-on, and do not quote the old $1,500 / $400 split.

Animated design, Premium AI and custom agents have no price. Say "I'll have Harpreet quote that."

## How to say the two New Year codes

The New Year offer ends 31 January 2027, or after the first 100 businesses. Old codes still work until then: `CHRISTMAS50` = `50NY2027`; `CHRISTMAS60` and `CHRISTMAS` = `60NY2027`.

- **50NY2027 (monthly, easiest yes):** "50% off setup and monthly for your first 12 months, paid month by month, cancel anytime."
- **60NY2027 (prepaid year):** "60% off when you pay the setup and the year up front."
- Neither code applies to text packs ($5/100), minute packs ($29/100), priority build ($249), or `.ca` domains ($5/mo).
- Both codes include +100 bonus AI minutes a month (300 total) on the Custom AI Receptionist.
- Year 2 on: renew the year up front at 30% off, or pay the regular monthly price. One year at a time. Both codes end 31 Jan 2027, or after the first 100 businesses combined. Launch prices end January 31; prices go up on February 1, 2027.
- Monthly edits: Custom Website includes 1 small edit a month (text, hours, prices, photo swap, up to ~15 min; no rollover; larger/extra changes $25). Custom Website + Booking includes two change requests a month.
- If they worry about year 2: "Year 1 is 50% off monthly with 50NY2027 or 60% off prepaid with 60NY2027, year 2 is 30% off when you renew the year, then the regular price. No contract; cancel anytime."
- Without a code: setup + first month today, then regular monthly.

## Refunds

- Cancel within **7 days**: full refund, setup included, less any use over 100 AI minutes or 100 texts.
- After 7 days: cancel anytime. On monthly plans (no code or `50NY2027`), billing stops at the end of the current month and the setup fee is kept. On prepaid-year plans (`60NY2027`), we charge up to the cancel day, refund the unused prepaid time, and keep the setup fee.
- Do not say a prepaid year runs to its end.

## Texts (booking plans, and the Custom AI Receptionist)

- 500 texts a month per business, plus 300 for each extra team member on a booking plan.
- More texts: **$5 per 100**, added to the next bill. Neither New Year code applies.
- A text is up to 160 characters. All our messages fit in one.

## Custom AI Receptionist: what's included

- We train it on their business, set up their own toll-free number (we pay for it) and look after it.
- **200 minutes a month plus 100 bonus minutes** (300). After that, a pack of **100 minutes for $29**. No per-minute rate. Packs are never discounted.
- Premium AI and custom agents: custom pricing.
- **2 calls at once** per business, and only if they ask. The pricing page is the only place the site says it. If a third call comes in at the same moment, that caller is forwarded to the shop's own phone. No extra charge. Do not say 20 calls. Do not say 5. The repo says 2 (WEB-069). That change was not in the 2026-11-25 15:51 UTC deploy, so bookfront.ca may still say 5 until WEB-069 is deployed. Quote 2.
- Callers who book get a text confirmation with a link to change or cancel. They can reply STOP anytime.

## Timing

- Website: live in 5 to 10 business days once we have their services, team and hours.
- Texting and the AI phone line: ready within 4 weeks, subject to the phone carriers approving the business. We do the paperwork.

## How to describe them

- Website: "a modern, custom-designed website with high-quality graphics, built for you, not a WordPress or drag-and-drop template."
- Custom AI Receptionist: "trained on your business: your services, prices, hours and policies. It answers questions, books, moves and cancels appointments, and takes messages on the hours you choose."

## Good to know

- Our own line is (855) 772-2650. Harry's direct line, on Contact us, is 403-713-1007.
- Customers have no login. Stripe emails their receipts; they email hello@bookfront.ca for anything.
- Full table: bookfront.ca/pricing. Home says "Websites from $25/mo, cancel anytime" and shows both `50NY2027` and `60NY2027`.
