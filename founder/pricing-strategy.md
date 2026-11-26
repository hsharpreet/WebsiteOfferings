<!-- /founder:pricing-strategy · 2026-11-26 · input: Bookfront, 3 separate products (Custom Website, Website + Booking, AI Receptionist), regular prices from lib/pricing.ts, Alberta small appointment businesses, CAD -->

# Pricing strategy: regular prices (run A)

Assumptions:
- Assumption: three separate products, not tiers of one. The "3 tiers" section judges these three.
- Assumption: US$ to CAD is about 1.38 (Estimate, not checked on a bank page).
- Assumption: prices are before GST. Not confirmed in code.
- Assumption: a typical mix is 60% Website, 30% Booking, 10% AI (Estimate, no customers yet).

Our prices (source: `lib/pricing.ts`, CAD): Website $500 + $50/mo. Website + Booking $1,000 + $130/mo (500 texts; extra member +$50 and +$20/mo). AI Receptionist $2,000 + $450/mo (200 min, bookings, 500 texts). Packs: 100 texts $5, 100 min $29.

## 1. Pricing model analysis

| Model | Fit | Pros | Cons |
|---|---|---|---|
| Flat subscription | 5 | Owners know the bill. Matches 87 to 94% margins. | Heavy AI users cost more. |
| Usage-based | 2 | Fair for AI minutes. | Small shops hate surprise bills. |
| Per-seat | 3 | Already used for team members (+$20/mo). | Penalizes growth. |
| Freemium | 1 | None. A build costs Harry hours. | Free builds cannot be funded. |
| Credits | 2 | Packs act like credits. | More to explain. |
| One-time purchase | 3 | Setup fee covers the build. | No recurring revenue for hosting, texts and minutes. |

Recommend: flat monthly plus a one-time setup, with packs for overage. Because the setup pays for Harry's build hours, the flat monthly pays for hosting, texts and minutes, and the packs ($5 per 100 texts, $29 per 100 minutes) cap our loss on heavy use.

## 2. The 3 products and the jumps

| Product | Setup | Monthly | Year-1 cash | Cost to serve per month, worst case | Margin |
|---|---|---|---|---|---|
| Custom Website | $500 | $50 | $1,100 | about $2.75 (Stripe $1.75 + $1 infra, Estimate) | about 94% |
| Website + Booking | $1,000 | $130 | $2,560 | about $13.57 (Stripe $4.07 + 500 texts $8.50 + $1 infra) | about 90% |
| AI Receptionist | $2,000 | $450 | $7,400 | about $56.65 (Stripe $13.35 + 200 min $32 + 500 texts $8.50 + number $2.15 + $1 infra) | about 87% |

Jumps:
- 1 to 2: +$500 setup, +$80/mo. The $80 buys booking, reminders and 500 texts that cost us at most $8.50. Rivals sell booking alone for $24 to $35 a month. This is the steepest step against outside alternatives.
- 2 to 3: +$1,000 setup, +$320/mo. Our cost rises about $43/mo. A comparable AI plan from Smith.ai is US$150 for 75 calls (about C$207), so we are about 2x, with booking and texts included.
- Verdict: the order is sensible, each step adds a visible capability. The 1 to 2 step is the weakest against outside options. The 2 to 3 step is fine for a done-for-you service, and the 7-day full refund already works as the trial.
- Upgrade triggers: Website to Booking when the owner takes bookings by phone or DM. Booking to AI when calls go unanswered during appointments.

No new SaaS tiers are needed. A cheaper "AI only, no bookings" tier would lower the price floor but conflicts with decision D-002.

## 3. Competitive context (links and dates in `docs/research/2026-11-26-pricing-review.md`)

- Local web designers: about $1,999 to $5,000 one-time in Edmonton, $2,000 to $8,000 in Calgary (vendor pages, checked 2026-11-26), plus hosting. We are far below.
- DIY builders: Wix Light US$17, Core US$29 (currency unconfirmed). Below our monthly, but the owner builds it.
- Booking apps: Vagaro from US$23.99, Booksy US$29.99, Square Appointments Plus $35 and Premium $85 CAD. Well below our $130.
- AI receptionists: Rosie about US$49, Goodcall from US$79, Smith.ai US$150 and up. We sit at the top of the range.
- Position: below designers on setup, above DIY and booking apps on monthly, top of the AI range.

## 4. Unit economics

- Stripe: 2.9% + $0.30 per charge (project brief). On $130 that is $4.07.
- Texts: about C$0.017 per segment (`lib/pricing.ts`). 500 texts = $8.50 worst case.
- Retell: about C$0.16 per minute Standard (`lib/pricing.ts`). 200 min = $32. Public pay-as-you-go range is US$0.07 to $0.31 per minute ([third-party summary](https://www.eesel.ai/blog/retell-ai-pricing), 2026).
- Infra (Hostinger VPS, Supabase, Resend): Estimate: C$100/mo fixed in total, shared. Not read from invoices.
- Harry's build time: Estimate: 4 hours Website, 6 Booking, 8 AI. That is $125, $167 and $250 per hour of setup revenue.
- Break-even on the Estimate fixed cost: 2 Website customers, 1 Booking, 1 AI. Founder time not counted.
- Blended ARPU at the assumed mix: 0.6 x 50 + 0.3 x 130 + 0.1 x 450 = $114/mo.

## 5. Pricing psychology

- Anchor: the AI Receptionist at $450 makes $130 look small. Keep it visible.
- Decoy: none designed. The Booking middle is the target product, and that is fine.
- Annual framing: say "paid for the year" and show the monthly equivalent. The discount side is in run B.

## 6. Launch vs scale pricing

- Launch: CHRISTMAS (run B). Regular prices stay as the reference.
- Grandfathering: Christmas customers renew at regular monthly, or 30% off if they prepay year 2 ($35, $91, $315 per month). Keep that promise as written.
- Raise prices when: 10 customers are live and build hours per site are measured, or the build queue passes 10 days. Raise setup first, not monthly, because monthly changes hit existing customers.

## Where the current pricing is weak

- $130 booking is hard to defend line by line against $24 to $35 apps. The defence is "website included, no marketplace fees". Show a total-cost table for 3 staff.
- $50/mo for a site where each change costs $25 is above SalonAI at US$24.99 with unlimited edits (Slashdot, 2026-11-23). See D-014.
