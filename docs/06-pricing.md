# 6. Pricing and unit economics

> **Current prices (ADR 0021 + 0022, 2026-11-20):** setup / monthly: Business website $500 / $50; with online booking $1,000 / $130 (+$50 / $20 per extra team member, 300 texts each); AI receptionist $1,500 / $400 ($360 with a website; 200 + 100 bonus minutes, then $0.35/min or 500 for $149). Website + AI setup $1,800; booking + AI $2,250. Phone bookings with texts for AI-only +$500 / $50. No price lock on any plan (the 5-year website lock was removed, ADR 0023). Texts: 500/month per business, then $5 per 100. CHRISTMAS: 60% off only when paying setup + 12 months up front; from year 2, renewing the year up front is 30% off. 7-day full refund (setup included) less use over 100 minutes or 100 texts. Call sheet: `docs/22-call-cheat-sheet.md`. Source of truth: `lib/pricing.ts`. Older numbers below are history.

_Updated 2026-11-13, evening (ADR 0015, ADR 0016). Source of truth for numbers: `lib/pricing.ts`.
Stripe products and IDs: `docs/18-stripe-go-live.md`. The ADR 0016 changes are on the test site only._

**First month free:** monthly billing starts one month after go-live. In that month the AI
receptionist includes 100 minutes.

The code **CHRISTMAS** (until 31 Dec 2026) takes **60% off everything in the order**: one-time fees
at checkout, and every monthly fee for the first 12 months after go-live. From month 13 the regular
monthly price applies (or renew the year up front at 30% off). No multi-year price lock.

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

## Margin check on the new prices (USD to CAD at 1.40)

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
