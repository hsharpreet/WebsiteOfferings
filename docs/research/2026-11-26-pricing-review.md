# Pricing review, 2026-11-26 (founder:pricing-strategy, run twice)

Full runs: [regular prices](../../founder/pricing-strategy.md) · [CHRISTMAS prices](../../founder/pricing-strategy-christmas.md). Prices are read from `lib/pricing.ts`. Docs only, nothing changed.

> **Are our regular prices right?** Mostly. Website ($500 + $50) is far below Alberta designers and fine. AI ($2,000 + $450) is the top of the market but justified by done-for-you, and D-001 already decided to keep it. Booking ($1,000 + $130) is the weak one: booking apps cost $24 to $35 a month.
> **Is the CHRISTMAS discount good?** Good as a 5-week launch offer. Too deep on setup ($200 / $400 / $800 for a build we do by hand). Fine on monthly (margins stay 63 to 89%, Estimate). It is not too shallow.
> **Top 3 changes:** (1) Lower the "first 1,000 businesses" cap to about 100 (D-013). (2) Soften the month-13 price jump, $20 to $50 (D-015). (3) Include one small edit a month in the $50 site plan (D-014).
> Also open: booking monthly vs apps (D-016), discount depth (D-012).
> Every number below has a source or says "Estimate:".

## Table

| Product | Our price (setup + monthly) | CHRISTMAS (day 1 / effective per month) | Competitor range | Margin (regular / CHRISTMAS, worst case, Estimate) | Verdict |
|---|---|---|---|---|---|
| Custom Website | $500 + $50 | $440 / $36.67 | Alberta designers $1,999 to $8,000 one-time; Wix US$17 to $29/mo; SalonAI US$24.99/mo + $79 | 94% / 89% | Right. Add one included edit (D-014). |
| Website + Booking | $1,000 + $130 | $1,024 / $85.33 | Vagaro US$23.99, Booksy US$29.99, Square $35 and $85 CAD | 90% / 77% | Highest price against alternatives. Keep for now, sell on "no marketplace fees" (D-016). |
| AI Receptionist | $2,000 + $450 | $2,960 / $246.67 | Rosie about US$49, Goodcall from US$79, Smith.ai US$150 to $500 | 87% / 63% | Top of range, defensible. Keep (D-001). |

## Competitor prices

Reused from `docs/research/competitors.md` and the 2026-11-23 scan (3 days old, so not re-checked unless noted):
- Vagaro from US$23.99/mo, +$10 per calendar, 20% on new marketplace clients ([Capterra](https://www.capterra.com/compare/142741-153752/Booksy-vs-Vagaro), 2026-11-23).
- Booksy from US$29.99, +$20 per member ([GlossGenius](https://glossgenius.com/blog/booksy-price), 2026-11-23).
- Fresha: UK GBP 14.95 solo, +9.95 per member; no CAD price found ([GlossGenius](https://glossgenius.com/blog/fresha-pricing), 2026-11-23).
- Square Appointments Canada: Free, Plus $35, Premium $85 CAD ([Square](https://squareup.com/ca/en/appointments/pricing), 2026-11-24).
- SalonAI: $24.99/mo + $79 setup, currency unstated ([Slashdot](https://slashdot.org/software/p/SalonAI/), 2026-11-23).
- Rosie about US$49, Goodcall from US$79 ([eesel](https://www.eesel.ai/blog/ai-phone-receptionist), 2026-11-23). Third-party, not from vendor pages.
- Squarespace US$39 monthly vs $29 annual ([pricing](https://www.squarespace.com/pricing), 2026-11-24).

Checked on 2026-11-26 (search results, vendor marketing pages, treat as rough):
- Calgary: $2,000 to $8,000 for 5 to 7 pages; one firm advertises a 5-page site at $499 (regular $999) ([Oxone](https://oxone-ca.pages.dev/blog/website-cost-calgary-2026), [Marvel Marketing](https://marvelmarketing.ca/?p=78537)).
- Edmonton: custom design $1,999 to $5,000 ([Elevate Edmonton Web](https://elevateedmontonweb.netlify.app/pricing)).
- Smith.ai AI plan: free for 25 calls; Pro US$150 for 75 calls, US$270 for 150, US$500 for 300 ([Beside comparison citing Smith.ai pages, July 2026](https://www.beside.com/blog/smith-ai-alternatives)). Sources conflict; verify at smith.ai.
- Wix: Light US$17, Core US$29, Business US$39 on annual billing; currency not stated ([ExpertMarket Canada](https://www.expertmarket.com/ca/website-builders/wix-pricing)).
- GoDaddy US$9.99 from the 2026-11-23 scan. Not re-checked. Not found: Booksy and Vagaro CAD prices; Rosie, Goodcall prices on vendor pages.

## Our costs

| Cost | Value | Status |
|---|---|---|
| Stripe Canada | 2.9% + $0.30 per charge | Sourced (project brief, not re-read on Stripe) |
| Texts | about C$0.017 per segment | Sourced (`lib/pricing.ts`, from Twilio) |
| Retell Standard | about C$0.16 per min | Sourced (`lib/pricing.ts`); public range US$0.07 to $0.31 ([eesel](https://www.eesel.ai/blog/retell-ai-pricing)) |
| Phone number | about $2.15/mo | Sourced (`docs/13-tools-and-recommendations.md`) |
| Extra Retell calls at once | US$8 per call per month over 20 | Sourced ([Retell pricing](https://www.retellai.com/pricing), 2026-11-24) |
| Hostinger VPS, Supabase, Resend, Cal.com, n8n | Estimate: about C$100/mo total | Estimate. Supabase and Resend are on free plans (`docs/23`), Cal.com and n8n free |
| Harry's build hours | Estimate: 4 / 6 / 8 hours | Estimate. This is the biggest unknown. Please log real hours on the first 3 builds. |
| VoIP.ms texts | Not found | Cost not in the docs read |

Break-even (Estimate, fixed $100/mo): about 2 Website, 1 Booking or 1 AI customer. Blended ARPU at a 60/30/10 mix: $114/mo regular, $45.60 with CHRISTMAS (Estimate, no customers yet).

## Other findings

- The refund promise means the prepaid year is not a commitment. The 60% discount buys cash timing only.
- Home says "Websites from $20/mo with CHRISTMAS", which is labelled, so no problem. Make sure it is gone on 1 Jan.
- Not reopened: AI at $2,000 + $450 (D-001 = A, 2026-11-25). The 7-day full refund is already a trial.

## Decisions raised

D-012 to D-016 in `docs/DECISIONS.md`.
