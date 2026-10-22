# 6. Pricing and unit economics

Done-for-you model with a one-time onboarding fee + monthly subscription.

| Item | Price (CAD) | Notes |
|---|---|---|
| Onboarding (one-time) | $199 | Stripe payment intent. Collected on intake form submission. Non-refundable once site is live. |
| Monthly subscription | $50 / month | Includes 2 revision requests/month. Stripe subscription, starts on go-live date. |
| Extra revision | $25 each | After 2/month; Stripe payment link generated per request. |
| AI receptionist add-on | $99 / month | Includes 250 Retell call minutes; $0.35/min after. Stripe subscription item. |
| Calendar feed (one-way iCal, bookings → owner's calendar) | Free | Included in base plan. A signed `.ics` URL the owner subscribes to in Apple/Google/Outlook; no OAuth. See ADR 0010. |
| Two-way calendar sync (owner's blocks → website) | Add-on, quoted on request | Via Cronofy/Nylas; not built until a paying client needs it. See ADR 0010. |
| Custom domain setup | Free | CNAME instructions provided; Harry sets up Cloudflare for SaaS entry. |
| Subdomain | Free | `<slug>.ROOT_DOMAIN` provisioned immediately on go-live. |

> **Open:** Harry to confirm final product name + domain before invoicing customers. Pricing is set.

## Unit economics (approximate, per shop per month)

| Item | Cost | Note |
|---|---|---|
| Stripe fee on $50 | ~$1.75 | ~3.5% Canadian cards |
| SMS reminders | $1–3 | ~100–200 messages; Twilio Canada rates |
| Email, storage, AI copy | < $0.50 | Mostly free tiers |
| Custom hostname | $0 (first 100) then US$0.10 | Cloudflare for SaaS |
| **Gross margin** | **~$45 / shop / month** | ~90% |

Onboarding fee ($199) covers Harry's ~2 hours of build time at first; recovers in ~4 months at $50/mo.
Break-even at ~5 shops if hosting + tools cost ~$250/month total.

## AI receptionist margin (per shop)
250 min × ~US$0.15 all-in (Retell + LLM + telephony) = ~US$38 cost vs $99 CAD revenue.
~50%+ margin after exchange rate. Retell billing is metered; no minimum commitment.

## Voice platforms (USD/min, approximate — verify on vendor pages)
| Platform | All-in | Fit |
|---|---|---|
| Retell | $0.07 base; ~$0.13–0.31 with LLM + telephony | Best turn-taking; recommended |
| Vapi | $0.05–0.07 + LLM, voice, telephony | Most flexible, most setup |
| Bland | ~$0.09–0.14 bundled | Outbound at volume |

## Domain registrars (.com renewal, USD, mid-2026)
Cloudflare ~$10.46 (at cost; requires Cloudflare DNS, which we use) · Porkbun ~$11.08 · Namecheap ~$10 yr 1 then ~$15–16. .ca pricing TBD.
