# 6. Pricing and unit economics

Done-for-you model with a one-time onboarding fee + monthly subscription.

Prices are regular rates; the code **CHRISTMAS** (until 31 Dec 2026) gives the launch rate. Source of truth
for numbers: `lib/pricing.ts` (`PRICING`, `AI_RECEPTIONIST`, `SMS_ALLOWANCE`, `EXTRAS`). Decision: ADR 0012.

| Item | Regular (CAD) | With CHRISTMAS | Notes |
|---|---|---|---|
| Website setup (one-time) | $499 | $199 | Paid at checkout (ADR 0011). 30-day money-back guarantee on setup + first month. |
| Website monthly | $125/mo | $50/mo | From go-live. 2 change requests/mo, hosting, booking, email reminders, **500 texts/mo**, 2 languages. |
| AI receptionist, with a website | $250/mo | **$99/mo** (60% off, rounded down) | 500 min/mo, 5 calls at once, Standard model. Setup **waived**. Cancel anytime. |
| AI receptionist, on its own | $250/mo | **$125/mo** (50% off) | Same plan, no website. **$99 one-time setup**, not discounted. |
| Premium AI model | +$50/mo | +$50/mo | Top-tier GPT/Claude. Never discounted. |
| Extra AI minutes | $0.25/min (Standard) · $0.40/min (Premium) | same | ≈2–3× our cost. Usage email at 80%. |
| Extra reminder texts | $15 per 1,000 | same | ~1¢/text to us. |
| .ca domain we register + manage | $10/mo | same | Standard business names only; premium/keyword names quoted first. In the customer's business name; theirs if they leave. Connecting their own domain is free. |
| Priority build (2 business days) | $99 one-time | same | Never discounted. |
| Extra change request | $25 each | same | After the 2 included. |
| More than 2 languages | Quoted | — | |
| Live Google reviews | $25/mo | $10/mo | Added by Harry on request. |
| Calendar feed (one-way iCal) | Free | — | ADR 0010. Two-way sync quoted on request. |
| Subdomain `*.bookfront.ca` | Free | — | |

> **Open:** Harry to confirm final product name + domain before invoicing customers. Pricing is set.

## Unit economics (approximate, per shop per month)

| Item | Cost | Note |
|---|---|---|
| Stripe fee on $50 | ~$1.75 | ~3.5% Canadian cards |
| SMS reminders | ~$5–6 at the 500-text cap | ~1¢/text incl. carrier fees; most shops use far less |
| Email, storage, AI copy | < $0.50 | Mostly free tiers |
| Custom hostname | $0 (first 100) then US$0.10 | Cloudflare for SaaS |
| **Gross margin** | **~$45 / shop / month** | ~90% |

Onboarding fee ($199) covers Harry's ~2 hours of build time at first; recovers in ~4 months at $50/mo.
Break-even at ~5 shops if hosting + tools cost ~$250/month total.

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
