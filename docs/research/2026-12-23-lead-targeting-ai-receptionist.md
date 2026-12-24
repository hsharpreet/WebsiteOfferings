# Lead targeting v2: AI-receptionist-first (23 Dec 2026)

Ask (owner, 23 Dec): scrape only businesses likely to buy; get a few AI receptionist clients for monthly income.
Labels: FACT = sourced, GUESS = my judgment. Vendor blogs sell answering products, so their numbers lean high.

## 1. What the code does today (read 23 Dec)
- Search (`lib/leads/run.ts` `LEAD_TYPES`): 15 types, all storefront/appointment trades (dental, physio, chiro, med spa, vet, auto repair/detailing, salons, barbers, tattoo, nails, spa, massage, lash/brow, dog groomer, cleaning/landscaping). **No plumber, HVAC, electrician, garage door, appliance, roofing, movers, snow removal.**
- `placesDrop` (`lib/leads/fit.ts`) removes any listing that is a service-area business, has no street number, has under 40 reviews, under 4.0 stars, over 800 reviews or a known brand. **Trades hide their address, so this filter removes almost every plumber and HVAC company before scoring.** This is the biggest gap.
- Fit score (`leadFit`): base 26 + reviews (log) + rating + recent reviews + "staff named" + 6-7 day hours + category bump. Min 60 to be added. The 7 Dec dry run returned only physio, chiro and dental clinics with 200-750 reviews (`docs/reports/2026-12-07-lead-fit-dry-run.md`). Those usually already have a front desk, so they are a weak AI-first pool (GUESS).
- Offer (`lib/leads/offer.ts` `recommendOffer`): no or old website leads with the website; AI-first only when the site is good. For AI-first we should lead with the AI regardless of the site.
- AI score (`leadScores().ai`): a small `PHONE_NEED` table (clinics 75, garage 70, trades 65, barber/salon 60). Review count nudges it. No signals for hours, ads or missed calls.
- AI line facts used here: answers during hours the shop chooses, up to 2 calls at once. Regular price $1,500 setup + $400/mo alone, or the tile with phone bookings and 500 texts at $2,000 + $450/mo (`lib/pricing.ts`). Never say 24/7.

## 2. Evidence: who misses calls and loses money
- FACT: Of 38.9M calls to small businesses on one phone platform (Aug-Oct 2026), 47% went unanswered; only 15% of callers leave a voicemail; business calls back 31% of the time. Home services and health care beat that average, real estate and legal sat slightly below. [Quo](https://www.quo.com/blog/business-call-answer-rate/)
- FACT: Home services had the highest AI-receptionist adoption of any sector (over 1 in 4 of that platform's home-services businesses); 45% of home-service owners named "never miss a call" a top goal vs 29% overall. [Unite.AI on Quo report](https://www.unite.ai/home-services-lead-in-ai-receptionist-adoption-quo-report/)
- FACT: Auto service, 8.7M calls (2019): about 8.6% unanswered and about 30% of calls ended without a sale. Old and US only. [Marchex](https://www.marchex.com/up-to-21-percent-of-automotive-service-customer-calls-go-unanswered-creating-significant-revenue-leakage/) , [summary](https://www.autoremarketing.com/trends/poor-phone-call-handling-it-could-mean-millions-missed-sales)
- FACT (vendor, weak): small businesses miss 22-40% of calls; up to 85% of callers who cannot get through do not retry; trades jobs run $500 to $15,000. No studies named. [Signpost](https://www.signpost.com/blog/how-much-revenue-do-home-services-businesses-lose-from-missed-calls)
- Home-services miss rate has no solid figure: 14% to 74% across vendors (the 14% is credited to CallRail's 2025 benchmark, unverified). [search summary](https://zadarma.com/en/blog/missed-calls-cost-research/)
- Dental: vendors say 30-38% of calls missed in business hours; ADA suggests a practice audit if over 20% of new-patient calls are lost. The "85% never call back" claim has no primary source. [Dental Economics](https://www.dentaleconomics.com/practice/article/55385634/the-economics-of-missed-calls-quantifying-revenue-loss-in-dental-practices), [ADA](https://ada.org/resources/practice/practice-management/marketing_inquiriesprospectivepatients)
- Salons (vendor claims): 30-40% of calls missed at peak; 37% unanswered; only 24% of missed callers leave voicemail. [Zenoti](https://www.zenoti.com/blog/ai-agents-missed-call-salon-appointment)
- Alberta value per job: furnace diagnostic $125 + GST; minor repairs $150-$400, bigger $500-$1,200+; new furnace $3,000-$6,000 in Calgary. [Enercare](https://www.enercare.ca/alberta/heating/furnace-repair), [HomeStars](https://www.homestars.com/heating/furnace-repair-pros/lloydminster-alberta), [furnaceprices.ca](https://www.furnaceprices.ca/city/calgary/furnaces-calgary/)
- Not found: Calgary data for garage door, plumbing job values; any ranked willingness-to-pay study. Ranking below is GUESS built on the facts above.

Break-even (GUESS, simple maths): $450/mo pays back after about 2 saved furnace or plumbing repairs ($150-$400 each plus follow-on work), about 11 saved haircuts at $40. That is why trades beat barbers for AI-first.

## 3. Ranked categories
AI-receptionist-first (owner busy hands-on, phone is the lead source, one job is worth hundreds):
1. HVAC / furnace repair (Alberta winter peak, urgent, high ticket)
2. Plumbing and drain
3. Electricians
4. Garage door repair and install
5. Independent auto repair (owner on the floor; 30% of calls lost per Marchex)
6. Appliance repair
7. Roofing, restoration and exterior (quote calls worth $1,000s)
8. Snow removal and landscaping (winter peak now; seasonal churn risk)
9. Movers and junk removal (call-to-quote, high urgency)
10. Solo or small massage, med spa, physio (hands busy with a patient; small independents only, no front desk)
11. Small independent dental (1-3 chairs, no named receptionist)
12. Towing and mobile mechanics / tire shops

Booking-first (hands busy, low ticket, so site + booking + texts at $81/mo fits better):
A. Barber shops (owner's example: great for booking, weaker for AI at $450/mo: GUESS)
B. Hair salons
C. Lash, brow and nail studios
D. Dog groomers
E. Auto detailers (offer AI as a later upsell)

## 4. Buying signals (detectable) and disqualifiers
From Google Places (fields we already request, `FIELD_MASK`): phone listed (required); 25-400 reviews and 4.0+ stars; hours with evenings or weekends, or open 6-7 days; `primaryType` in the lists above; a handful of review texts (Places returns up to 5): flag words like "couldn't reach", "no answer", "voicemail", "never called back", "hard to get a hold of"; website missing or no booking tool.
From the site (`lib/leads/analyse.ts`): no online booking (`onlineBooking` false); no chat widget or answering-service wording ("leave a message", "our answering service"); a Google Ads or call-tracking tag on the page (GUESS: ad spend means each call has a known cost); "1-10 staff" from team page (`staffNamed` stays, but a team of 11+ lowers it); "emergency" or "same day" wording.
Disqualify: franchise or national brand (extend `KNOWN_BRANDS`: Enercare, ATCO, Mr. Rooter, Roto-Rooter, Mr. Electric, Aire Serv, Overhead Door, Mr. Appliance, Fix Auto, Canadian Tire and similar); over 800 reviews; a visible 24-hour call centre or answering service; already uses an AI or chat phone agent; 3+ named receptionists; permanently closed; not Alberta.

## 5. Likelihood score (0-100), `aiLikelihood`
| Part | Points | How |
|---|---|---|
| Category tier | 30 | ranks 1-4 = 30, 5-9 = 24, 10-12 = 16, booking-first types = 8 |
| Size sweet spot | 15 | 25-400 reviews = 15; 10-24 or 401-800 = 8; else 0 |
| Missed-call evidence | 15 | one review keyword = 10; two or more = 15 |
| No front desk | 10 | team 1-10 or not mentioned = 10; named receptionist = 0 |
| Demand hours | 10 | evenings/weekends or 6-7 days = 10; emergency wording = +0 (counted here) |
| No booking tool / answering service | 10 | none detected = 10; booking tool = 3 |
| Ads or call tracking | 5 | detected = 5 |
| Single location, independent | 5 | yes = 5 |
Hard drops: disqualifiers above, no phone, rating under 4.0. Tiers: 70+ call first, 55-69 call second, under 55 skip. Weights are GUESSES; tune after 2 weeks of call results (log which score band said yes).

## 6. How it maps onto code (no code written)
- `lib/leads/run.ts`: add `LEAD_TYPES` keys (hvac, plumbing, electrical, garagedoor, appliance, roofing, snow, movers); change `planQueries` so about 70% of a day's searches are AI-first types; keep `MAX_SEARCHES` 8.
- `lib/leads/fit.ts`: `placesDrop` must not drop service-area or no-street-number listings for trade categories, and lower `FIT_DROP_MIN_REVIEWS` for them (about 15); add `aiLikelihood()` beside `leadFit()`; extend `KNOWN_BRANDS`, `CATEGORY_HIGH/LOW`.
- `lib/leads/analyse.ts`: detect answering-service wording, ads or call-tracking tags, chat widget.
- `lib/leads/offer.ts`: `PHONE_NEED` and `leadScores().ai` use the new score; `recommendOffer` leads with the AI for AI-first categories whatever the site looks like.
- `lib/leads/types.ts`, `list-filter.ts`: store and sort by `aiLikelihood`; add an "AI-first" filter on `/leads`.
- `scripts/leads-fit-dry-run.mjs` and tests `fit.test.ts`: add trade cases; rerun a Calgary dry run before going live.
- `lib/leads/playbook.ts`: new AI-first opener (below).

## 7. Weekly volume for the wife (GUESS, adjust after week 2)
- 20 dials a day, Mon-Fri = 100 a week. Keep the daily job at 30 new leads (some are skipped or no-answer). Trades answer best early morning or late afternoon, so add a 7:30-8:30 am and 4-5:30 pm block alongside the current windows (GUESS).
- Plan for roughly 10-15 real conversations a week, 2-4 demo or follow-up asks, and 1 trial in 1-2 weeks. Aim: 2-3 AI clients in the first 6 weeks. The conversion numbers are my guess, no source.

## 8. Call opener, AI-first (site claims only)
"Hi, is this the owner? I'm [name], calling about a Calgary service we offer to local businesses. When you're out on a job or with a customer and the phone rings, what happens to that call? We set up a Custom AI Receptionist that answers your phone during the hours you choose, takes up to 2 calls at once, and books people in. Would it help if I sent a short sample call?"
Rules: no 24/7, no "never miss a call", no competitor names, quote only card prices.

## 9. Open questions for the owner
- Pricing for trades: $2,000 + $450/mo is heavy for a one-truck shop; pricing D-023 is already open. Do not change here.
- Pilot: 1-2 weeks of mixed trades and clinics, then compare yes-rate by score band.

Sources: links inline above.
