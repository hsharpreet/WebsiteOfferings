# 6. Pricing and unit economics

> **Current prices (2026-12-02, WEB-114). Source of truth: `lib/pricing.ts`. Do not quote the history below.** Two New Year codes (renamed 23 Dec 2026, ADR 0036): **50NY2027** (50% off setup + monthly for 12 months, paid monthly, cancel anytime) and **60NY2027** (60% off setup + 12 prepaid months up front). The old codes still work quietly until the end date: **CHRISTMAS50** resolves to 50NY2027; **CHRISTMAS60** and **CHRISTMAS** resolve to 60NY2027.
> Customer-facing prices live on `/pricing` and `/request`. Home shows "Websites from $25/mo, cancel anytime" plus a visible offer block naming both codes. Call sheet: `docs/22-call-cheat-sheet.md`.

## Quote these (CAD, before GST)

| Plan | Setup | Monthly | 50NY2027 (50% off, paid monthly, 12 mo) | 60NY2027 (60% off, prepaid year) | Year 2, year paid up front (30% off) |
|---|---|---|---|---|---|
| Custom Website | $500 | $50 | **$250 + $25/mo** ($275 today) | **$440 today** | $35/mo |
| Custom Website + Booking | $1,000 | $130 | **$500 + $65/mo** ($565 today) | **$1,024 today** | $91/mo |
| Extra team member (booking only) | +$50 | +$20 | **+$25 + $10/mo** (+$35 today) | **+$116 today** | $14/mo |
| Custom AI Receptionist (phone bookings and 500 texts included) | $2,000 | $450 | **$1,000 + $225/mo** ($1,225 today) | **$2,960 today** | $315/mo |
| Custom Website + Custom AI Receptionist | $1,800 | $410 | **$900 + $205/mo** ($1,105 today) | **$2,688 today** | $287/mo |
| Booking website + Custom AI Receptionist | $2,250 | $490 | **$1,125 + $245/mo** ($1,370 today) | **$3,252 today** | $343/mo |

The Custom AI Receptionist tile is what we quote. Checkout still splits it into the AI line and "Phone bookings with text confirmations" so the existing Stripe prices stay put. With a website the AI monthly line is $360 (10% off). Do not quote that split on a call; the order form shows the lines.

- **Packs, never discounted:** 100 texts $5, billed at month end. 100 AI minutes $29 (standard model), after the included minutes. No per-minute overage and no 500-minute pack.
- **No listed price:** Premium AI, custom agents, animated design. Say "reach out for custom pricing."
- **Included on booking plans:** 500 texts a month, plus 300 per extra team member.
- **Included on the Custom AI Receptionist:** 200 minutes plus 100 bonus (300). 2 calls at once per business. That "2 calls" line is on `/pricing` only. How the cap is enforced, and when to buy more Retell slots: `docs/25-ai-concurrency.md`.
- **Two New Year codes** (New Year offer, to 31 Jan 2027, or the first 100 businesses combined — D-024, ADR 0028):
  - **50NY2027:** 50% off setup and monthly for the first 12 months, **billed monthly, cancel anytime** (paid today = 50% setup + 50% month 1). Month 13 on: regular monthly, or renew year 2 up front for 30% off.
  - **60NY2027** (old **CHRISTMAS60** and **CHRISTMAS** still work and resolve to `60NY2027`): 60% off setup and 12 prepaid months paid up front. Unused prepaid time is refunded if you cancel after 7 days. From year 2, renewing the year up front is 30% off, or pay regular monthly.
  - Both codes include the +100 bonus AI call minutes/mo (300 total). Neither code applies to text packs, minute packs, priority build ($249), or managed `.ca` domains ($5/mo). No price lock. Launch prices end January 31; prices go up on February 1, 2027 (D-012, D-013; extended 2026-12-21).
- **Monthly edits (D-014):** Custom Website ($50/mo) includes 1 small edit a month (text, hours, prices, photo swap, up to ~15 min; does not roll over; larger/extra changes $25). Custom Website + Booking keeps two change requests a month.
- **Refund:** full refund within 7 days, setup included, less any use over 100 AI minutes or 100 texts. After 7 days, cancel anytime: on monthly plans (`50NY2027` or no code) billing stops at the end of the current month with nothing prepaid to refund; on prepaid-year plans (`60NY2027`) we charge up to the cancel day and refund the unused prepaid time. Setup is kept after 7 days. The per-minute and per-text deduction rates stay in `CANCEL` in `lib/pricing.ts` and are not printed on the site.
- **Contact phone** on Contact us: 403-713-1007. The answering line is (855) 772-2650.

## History (do not quote)

_Updated 2026-11-13, evening (ADR 0015, ADR 0016). Stripe product IDs of that era: `docs/18-stripe-go-live.md`._

The code **CHRISTMAS** used to be described as 60% off everything, including a first month free. That is no longer true: it is a prepaid year only, and it does not touch packs. No multi-year price lock.

| Item | Regular (CAD) | With CHRISTMAS | Notes |
|---|---|---|---|
| Website setup (one-time) | $299 | $119.60 | Paid at checkout. Not refunded once work has started |
| Website monthly | $99/mo | $39.60/mo for 12 months | From go-live. Hosting, booking, 2 change requests, email reminders, 500 texts, 2 languages |
| AI receptionist monthly | $249/mo | $99.60/mo for 12 months | 500 minutes, 5 calls at once, Standard model |
| AI receptionist monthly, with a website | $224.10/mo (10% off) | $89.64/mo for 12 months | Same plan |
| AI receptionist setup (one-time) | $299 | $119.60 | Charged with or without a website |
| Premium AI model | +$49/mo | not discounted | Stronger model. Adds no minutes |
| Extra AI minutes | $129 per 500 | not discounted | Added when the 500 run out, for that month. Unused minutes do not carry over |
| Priority build (2 business days) | $249 one-time | $99.60 | |
| .ca domain we register and manage | $4.99/mo | $2.00/mo for 12 months | Standard names only; premium names quoted. Registered in the customer's name; transfer is free after 12 months as a customer, $50 before. Connecting their own domain is free |
| Custom logo | $49 once | same | On request. A simple text logo is free |
| Ads on Google, Facebook, Instagram | Quoted | | On request |
| Extra change request | $25 each | same | After the 2 included |
| Extra reminder texts | $15 per 1,000 | same | About 1 cent a text to us |
| Live Google reviews | $25/mo | $10/mo | Added by Harry on request. Not in Stripe yet |
| More than 2 languages | Quoted | | |
| Calendar feed, `*.bookfront.ca` address | Free | | |

**Refunds (bookfront.ca/refund):** the first month is free; the first paid month is refunded in full
if asked within 30 days of that payment. One-time fees (website setup, AI setup, Priority) are not refunded once work has
started; refunded in full if the customer cancels before we start.

## Margin check on the 2026-11-13 prices (do not quote)

_The two margin sections below use the old $249 / $99 catalogue. They are not the current plans. Current prices are the table at the top._

| Plan | Revenue | Our cost at full use | Left |
|---|---|---|---|
| AI receptionist, regular | $249 | 500 min x C$0.16 = C$80, number C$3, Stripe about C$8 | about C$158 |
| AI receptionist, CHRISTMAS year | $99.60 | same C$91 | about C$9 at full use, about C$49 at half use |
| Premium AI model | $49 | 500 min x C$0.06 extra = C$30 | about C$19 |
| Extra minutes pack, Standard | $129 | 500 min x C$0.16 = C$80 | about C$49 at full use |
| Extra minutes pack, Premium | $129 | 500 min x C$0.22 = C$110 | about C$19 at full use |
| Website monthly, CHRISTMAS year | $39.60 | texts up to C$6, Stripe C$1.50, hosting share | about C$30 |
| Managed .ca domain, regular | $4.99/mo = $59.88 a year | a .ca name is about C$15-20 a year | about C$40-45 a year |
| Managed .ca domain, CHRISTMAS year | $2.00/mo = $24 a year | same | about C$4-9 in year one |
| AI receptionist free month | $0 | 100 min x C$0.16 = C$16 | costs up to C$16 per new AI customer |

Open: raise the Extra minutes pack (suggested $129), or price it by model.

## AI receptionist margin (per shop; Retell list prices checked 2026-10-30, USD→CAD assumed 1.40)
Per minute, USD: voice engine $0.055 + voice $0.015 + telephony $0.015 + knowledge base $0.005 + AI model.
Standard (GPT 5.4 mini, $0.024): US$0.114 ≈ **C$0.16/min** → 500 min full use ≈ C$80; half use ≈ C$40. Number ≈ C$3/mo.
Premium (Claude 5.5 Sonnet or GPT 6.1 Sol, $0.064): US$0.154 ≈ **C$0.22/min** → 500 min full use ≈ C$108.
At $99 Standard, after number and Stripe fees: ≈ C$12 margin at full use, ≈ C$52 at half use. Premium at $149: ≈ C$33 at full use.
Overage: Standard $0.25 (≈C$0.09 margin), Premium $0.40 (≈C$0.18 margin). Retell includes 20 simultaneous calls **per account, shared across customers**, +US$8/mo each.
Retell billing is metered with no commitment, so we sell cancel-anytime; the $99 setup (waived with a
website) pays for building the agent.

## Voice platforms (USD/min, approximate — verify on vendor pages)
| Platform | All-in | Fit |
|---|---|---|
| Retell | $0.07 base; ~$0.13–0.31 with LLM + telephony | Best turn-taking; recommended |
| Vapi | $0.05–0.07 + LLM, voice, telephony | Most flexible, most setup |
| Bland | ~$0.09–0.14 bundled | Outbound at volume |

## Domain registrars (.com renewal, USD, mid-2026)
Cloudflare ~$10.46 (at cost; requires Cloudflare DNS, which we use) · Porkbun ~$11.08 · Namecheap ~$10 yr 1 then ~$15–16. .ca pricing TBD.
