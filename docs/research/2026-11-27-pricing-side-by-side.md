# Side-by-side prices, 2026-11-27 (regular vs CHRISTMAS)

Docs only. No price was changed. Prices were printed from `computeQuote` in `lib/pricing.ts` on 2026-11-26 (see Price check). Hours are the owner's, from the run 47 request, not the old 4 / 6 / 8 guess.

Labels: **code** = `lib/pricing.ts`. **Owner** = Harry, 2026-11-26. **Estimate** = a cost or a rate we calculated. **Assumption** = stated below, not a measured fact.

> 1. A booking site with the code is **$52 a month (code)**, not $50. The **$20** figure is the website plan after 60% off (code).
> 2. On a one-person booking shop the only extras are texts past 500, extra staff, a .ca domain, and a rush build (code).
> 3. Discounted setup works out to **$25/h** on a slow website or booking site, and **$33/h** on the AI plan (Estimate). After bills, about **90%**, **77%** and **63%** of those monthly fees is left (Estimate).
> 4. Keep 60% off until 31 Dec, which you already decided (D-012). These hours support a smaller setup discount in 2027. No price was changed.
> 5. At 20 hours a week (assumption), one person can finish about **6 to 12** booking sites by 31 Dec, or **16 to 33** by the end of February (Estimate).
> 6. The cap of **100** (code) is how many can buy the discount. It is not how many you can build.

All figures are CAD, before GST. We do not charge GST yet.

## Table 1. One row per plan

CHRISTMAS is 60% off setup and the monthly fee, only when the year is paid up front (`launchPrice`, lines 45–48). Pay 40%. From month 13 the regular monthly price returns, or 30% off if they prepay the next year (`renewalPrice`, lines 113–116). Packs, the $249 rush build, and the .ca domain are never discounted.

Effective $/hour is the setup fee divided by the hours. The left number is the fast build (fewer hours, higher pay). The right number is the slow build.

Monthly cost is our bills for that plan at full included use, not your time. The stack is under the table. Margin is (monthly fee − that cost) ÷ monthly fee.

| Plan | Regular setup | CHRISTMAS setup | Regular monthly | CHRISTMAS monthly | Hours (owner) | $/hour on setup, regular | $/hour on setup, CHRISTMAS | Monthly cost (Estimate) | Monthly margin, regular | Monthly margin, CHRISTMAS | Year-1 revenue, regular | Year-1 revenue, CHRISTMAS | Recommendation | Comment | Question |
|---|---:|---:|---:|---:|---|---|---|---|---:|---:|---:|---:|---|---|---|
| Custom Website | $500 | $200 | $50 | $20 | 4–8 h | $125 to $62.50 | $50 to $25 | $2.75 / $2.09 | 94.5% | 89.6% | $1,100 | $440 | Keep | Slow build is $25/h on the discount. Monthly still covers bills. Includes about 15 minutes of your time a month (D-014); that time is not in the cost. | Keep this plan through 31 Dec? yes/no |
| Custom Website + Booking | $1,000 | $400 | $130 | $52 | 8–16 h | $125 to $62.50 | $50 to $25 | $13.57 / $12.00 | 89.6% | 76.9% | $2,560 | $1,024 | Keep the $130 until D-016 is answered. Leave the code at $52. | You said 60% off $130 is $50. The code charges $52. A one-person shop pays nothing else unless they pass 500 texts ($5 per 100), add staff (+$20/mo, or $8 with the code), take the .ca domain ($5/mo, never off), or pay $249 to rush. | A) Keep $52 or B) Make it $50? |
| Custom AI Receptionist (the tile, on its own) | $2,000 | $800 | $450 | $180 | up to 24 h (no low given) | $83.33 at 24 h | $33.33 at 24 h | $57.00 / $66.83 | 87.3% | 62.9% | $7,400 | $2,960 | Keep (D-001). Plan on a full week of your time per build. | Includes phone bookings, 500 texts, and 200 minutes (300 with the code). The 63% is if they use every included minute. Half the minutes leaves more. | Keep $2,000 then $450? yes/no |
| AI add-on on a Custom Website (extra, on top of the website) | +$1,300 | +$520 | +$360 | +$144 | up to 24 h on top of the 4–8 h (assumption) | $54.17 at 24 h | $21.67 at 24 h | $44.59 / $55.58 | 87.6% | 61.4% | +$5,620 | +$2,248 | Keep the 10% bundle. Do not quote this split on a call. | Bill for both together: $1,800 then $410, or $2,688 with the code (code). This add-on includes minutes and no texts. Texts are on the booking plan or the AI tile. | A) Leave it with no texts or B) Add 500 texts? |
| AI add-on on Website + Booking (extra, on top of that plan) | +$1,250 | +$500 | +$360 | +$144 | up to 24 h on top of the 8–16 h (assumption) | $52.08 at 24 h | $20.83 at 24 h | $44.59 / $55.53 | 87.6% | 61.4% | +$5,570 | +$2,228 | Same as the row above. | Bill for both together: $2,250 then $490, or $3,252 with the code (code). The 500 texts come from the booking plan, not from a second allowance. | Are the 24 h on top of the website hours? yes/no |

Year-1 revenue is the setup plus 12 monthly fees. With the code that equals what they pay on day one. Without the code they pay the setup and the first month on day one, then 11 more months. After 7 days, unused prepaid months are refunded and the setup is kept, so a CHRISTMAS year is not locked in (code, `CANCEL`).

### Monthly cost stack (Estimate)

Used in the two cost columns above. Regular figure first, CHRISTMAS figure second.

| Piece | Website | Booking | AI tile | AI add-on |
|---|---|---|---|---|
| Hosting share | $1.00 / $1.00 | $1.00 / $1.00 | $1.00 / $1.00 | $0 / $0 (already on the website row) |
| Texts at full allowance | $0 / $0 | $8.50 / $8.50 | $8.50 / $8.50 | $0 / $0 |
| Retell minutes at full allowance | $0 / $0 | $0 / $0 | $32.00 / $48.00 | $32.00 / $48.00 |
| Phone number | $0 / $0 | $0 / $0 | $2.15 / $2.15 | $2.15 / $2.15 |
| Cal.com | $0 | $0 | $0 | $0 |
| .ca domain | not in the plan | not in the plan | not in the plan | not in the plan |
| Stripe | $1.75 / $1.09 | $4.07 / $2.50 | $13.35 / $7.18 | $10.44 / $5.43 (booking add-on $5.38) |
| **Total** | **$2.75 / $2.09** | **$13.57 / $12.00** | **$57.00 / $66.83** | **$44.59 / $55.58** |

Where each piece comes from:

- Hosting share **$1**. Estimate: a **C$100/mo** pool for the VPS, Supabase and Resend, split across 100 clients (`founder/pricing-strategy.md`). Supabase, Resend, Cal.com and n8n are on free plans (`docs/23-services-credits-alerts.md`). The VPS is already shared with TRUAgentic (`docs/PROJECT.md`), and the architecture note says there is spare capacity (`docs/03-architecture.md`). One more site does not add C$100. If you instead split C$100 across only 10 clients, add $9 to each cost. A website on the code ($20) would then keep about $9 before your time.
- Texts **C$0.017** a segment (code, line 206). 500 texts = $8.50 if every one is sent. Booking plans include 500 (`SMS_ALLOWANCE`, line 210). The AI tile includes 500 (`AI_BOOKING.texts`, line 258). The website + AI add-on includes none (`computeQuote` returned 0). Paying shops stay off VoIP.ms until they reply (D-008). VoIP.ms list price is US$0.0075 a text (`docs/research/2026-11-24-voipms-sms-rules.md`). We did not use that figure.
- Retell **C$0.16** a minute, Standard (code, line 137; the USD build-up is in `docs/06-pricing.md`). 200 minutes = $32. With the code, 300 minutes = $48 (`christmasMinutes`, line 171).
- Number **$2.15/mo**, Twilio toll-free (`docs/13-tools-and-recommendations.md`). Counted on AI rows only. An older note says about C$3 (`docs/06-pricing.md`). Booking texts are assumed to share Bookfront's own number, so they are not charged $2.15 again.
- Cal.com **$0**. Harry's sales calendar is the free plan (`docs/23-services-credits-alerts.md`). Shop booking is our own calendar, not a paid Cal.com seat per shop.
- Domain is optional. We charge **$5/mo**, never discounted (code, line 279; `computeQuote` marks it `discounted: false`, line 611). Our cost is about **C$15–20 a year** (Estimate, `docs/06-pricing.md`), so about $1.25–$1.67 a month. Not added to the plan rows.
- Stripe **2.9% + $0.30** a charge (sourced from the project brief via `founder/pricing-strategy.md`; not re-read on Stripe today). On a normal month that is $1.75, $4.07 and $13.35. With the code there is one charge for the year, so the fee is divided by 12: $13.06 ÷ 12 = $1.09, $30.00 ÷ 12 = $2.50, $86.14 ÷ 12 = $7.18. The add-on is the same card charge as the website, so its row has the 2.9% only, and the $0.30 stays on the website row.
- Your build hours and the 15-minute edit are not in these bills. Neither is a wage.

Names only, from `.env.example` (values not read; the live server file was not opened): `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `VOIPMS_API_USER`, `VOIPMS_API_PASSWORD`, `VOIPMS_DID`, `RETELL_API_KEY`, `CALCOM_WEBHOOK_SECRET`, `CALCOM_EVENT_SLUGS`. No variable holds a vendor price.

## Table 2. What the customer pays vs rivals

Website + Booking only. Rival prices are copied from `docs/research/2026-11-26-pricing-review.md` and `docs/research/competitors.md`. They were not opened again today. US$ rows stay in US$. The CAD guess uses **US$1 = C$1.40**, the rate `docs/06-pricing.md` used on 2026-10-30. That rate was not checked today (Estimate).

Square's $35 and $85 are per the Canada page cited on 2026-11-24. `competitors.md` says other pages disagree, and our notes do not say what a third person costs on Square. Do not tell a 3-person shop a Square staff price until that is checked.

| Offer | Year-1 cash | After year 1 | What they get | Comment | D-016 |
|---|---|---|---|---|---|
| Bookfront, 1 person, regular | **C$2,560** (code) | C$130/mo, or C$91 if they prepay year 2 (code) | Site, booking, 500 texts, no marketplace fee | Hard to put next to a $35 app on its own. | A, B, or C? |
| Bookfront, 1 person, CHRISTMAS | **C$1,024** (code) | Same C$130, or C$91 | Same | Close to Square Plus plus a $2,000 site (row below: C$2,420). Cheaper than that pair. A bit more than Square Plus plus a $499 promo site (C$919). | A, B, or C? |
| Bookfront, 3 people, regular | **C$3,140** (code) | C$170/mo, or C$119 if they prepay year 2 (code) | Site, booking, 1,100 texts. Two extra people at +$50 and +$20 each (code) | About a tie with Booksy for 3 plus a $2,000 site (about C$3,176, Estimate). | A, B, or C? |
| Bookfront, 3 people, CHRISTMAS | **C$1,256** (code) | Same C$170, or C$119 | Same. Extra people are $20 setup and $8/mo with the code (code) | This is the row to show on a call. It is about a Booksy 3-person year (about C$1,176, Estimate) and the website is included. | A, B, or C? |
| Square Plus + a $2,000 Calgary site | **C$2,420** | C$35/mo, plus hosting if the designer does not include it (not in our notes) | Booking app + a separate site. Two products. | $35 × 12 = $420, plus $2,000 at the bottom of the Calgary range cited 2026-11-26. Staff price for person 2 and 3 is not in our notes. | A, B, or C? |
| Square Plus + a $499 promo site | **C$919** | C$35/mo | Same, cheaper site | One firm advertised $499 (regular $999) in the 2026-11-26 check. Year 1 is about $100 under our CHRISTMAS price. Year 2 they pay $35 and we charge $130. | A, B, or C? |
| Square Premium + a $2,000 site | **C$3,020** | C$85/mo | Higher Square tier + a site | $85 × 12 = $1,020, plus $2,000. | A, B, or C? |
| Vagaro, 1 calendar, + Wix Core | **US$635.88** a year | US$23.99 + US$29 a month | Booking app + a site they build | US$23.99 × 12 = US$287.88, plus US$29 × 12 = US$348. About **C$890** at 1.40 (Estimate). Wix currency was not confirmed. Vagaro takes 20% on new marketplace clients. | A, B, or C? |
| Vagaro, 3 calendars, + a $2,000 site | **about C$2,739** | US$43.99/mo + hosting | App for 3 + a site | US$23.99 + 2 × US$10 = US$43.99. Year US$527.88, about C$739 (Estimate), plus C$2,000. Marketplace fee still applies. | A, B, or C? |
| Booksy, 1 person, + Wix Core | **US$707.88** a year | US$29.99 + US$29 a month | App + a site they build | US$29.99 × 12 = US$359.88, plus US$348. About **C$991** (Estimate). Boost takes a cut of a new client's first visit. The size of the cut is not in our notes. | A, B, or C? |
| Booksy, 3 people, + a $2,000 site | **about C$3,176** | US$69.99/mo + hosting | App for 3 + a site | US$29.99 + 2 × US$20 = US$69.99. Year US$839.88, about C$1,176 (Estimate), plus C$2,000. | A, B, or C? |

D-016 is still open. It is not answered here. Options already written: **A)** keep $1,000 + $130 and sell the total **B)** monthly $99 **C)** setup $750. The earlier recommendation was A through the first 5 sales. These rows support that: the CHRISTMAS 3-person total is the easy comparison, and the regular $130 is still the hard one against the app alone.

## Table 3. Can one person deliver 100 spots?

**Assumption:** 20 hours a week go to builds. Sales calls, lead calls, and the monthly edits sit outside those 20 hours. The window starts 26 Nov 2026. That is 35 days to 31 Dec (5 weeks, **100 hours**) and 94 days to 28 Feb 2027 (**269 hours**). If the week of 24 Dec is off, December is **80 hours**, and the February total is **249 hours**. Counts below use 100 h and 269 h, and the holiday column uses 80 h. A started site that does not fit in the leftover hours is not counted.

Hours per build are the owner's. The fast and slow ends are both shown. AI has no fast end: only "up to 24 h". Hours should fall once the template is in use (run 48). These counts are the early ones.

| Build | Hours each | Finished in a 20 h week | By 31 Dec (100 h) | By 31 Dec if that week is off (80 h) | By 28 Feb (269 h) | Question |
|---|---:|---:|---:|---:|---:|---|
| Website, fast | 4 | 5 | 25 | 20 | 67 | Is 20 h a week about right? yes/no |
| Website, slow | 8 | 2 | 12 | 10 | 33 | Is 20 h a week about right? yes/no |
| Booking site, fast | 8 | 2 | 12 | 10 | 33 | Is 20 h a week about right? yes/no |
| Booking site, slow | 16 | 1 | 6 | 5 | 16 | Is 20 h a week about right? yes/no |
| AI receptionist | 24 | 3 every 4 weeks | 4 | 3 | 11 | Is 20 h a week about right? yes/no |

100 spots at the fastest website (4 h) is 400 hours, which is 20 weeks, about mid-April 2027, with no week off. 100 booking sites at 16 h is 1,600 hours, which is 80 weeks. A mix of real orders lands between the rows. The sales cap can stay at 100 (D-013, already decided). The build queue cannot be 100 by New Year's Eve.

## Price check (code)

Printed from `computeQuote` on 2026-11-26. CHRISTMAS year-1 cash equals `todayPayable` with the code. `PREPAID_YEAR` is basic **440**, booking **1024**, aiAlone **2960**. The comment above `aiAlone` (lines 681–682) still describes $1,500 + $400. The value is the full tile, $2,000 + $450. The comment was not edited (docs only).

| Order | Setup regular → with code | Monthly regular → with code | Year-1 regular | Year-1 with code | Year-2 monthly if prepaid |
|---|---|---|---:|---:|---:|
| Custom Website | $500 → $200 | $50 → $20 | $1,100 | $440 | $35 |
| Website + Booking | $1,000 → $400 | $130 → $52 | $2,560 | $1,024 | $91 |
| AI tile | $2,000 → $800 | $450 → $180 | $7,400 | $2,960 | $315 |
| Website + AI add-on | $1,800 → $720 | $410 → $164 | $6,720 | $2,688 | $287 |
| Booking + AI add-on | $2,250 → $900 | $490 → $196 | $8,130 | $3,252 | $343 |
| Booking, 3 people | $1,100 → $440 | $170 → $68 | $3,140 | $1,256 | $119 |

Line numbers: setup and monthly for the two website plans, lines 53–64. AI tile = lines 154–155 plus 249–255, totals at 262–266. Add-on setup difference, lines 156–159 and 270–274. Bundle monthly $360, lines 150–152. Team members, lines 233–238. Cap 100, line 525. Prepaid months 12, line 119. Domain $5, line 279. Rush build $249, line 66. Packs $5 and $29, lines 40–43.

Same rows as a sheet: `docs/research/2026-11-27-pricing-side-by-side.csv`.
