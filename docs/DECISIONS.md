# Decisions

Questions the agents need the owner to answer. A hook sends each new **Open** entry to Telegram.
Answer from Telegram (`D-003: A`) or by editing this file: fill in **Answer**, then move the entry to **Decided**.

Format (agents copy this exactly):

```
### D-001 Short question? (card WEB-012)
- Asked: 2026-11-15 by backend-dev
- Context: one or two sentences.
- Options: A) … · B) … · C) …
- Recommendation: A, because …
- Answer:
```

## Open

### D-022 Which scroll animation do we build first as a Bookfront demo? (WEB-097)
- Asked: 2026-11-30 by HQ (owner Tg 803/807: three research reports judged)
- Context: three independent reports agree the Scrolltide look is buildable with our stack at $0. Verdict and details: docs/research/2026-11-30-scroll-animated-sites.md (HQ verdict at the end).
- Options: A) Scroll film (clip cut into ~60 pictures, plays as you scroll), ½–2 days · B) "Turns to follow you" character/object hero, 2–3 days · C) One light water/gloss ripple over a photo, 1–2 days · D) Not now
- Recommendation: A first (barbershop or salon), then B on the same demo if A lands well. Template store: park.
- Answer:


## Decided

### D-021 Add a public Booking only plan at $500 setup and $80 a month? (card WEB-096)
- Asked: 2026-11-30 by market-researcher (run 77)
- Context: A shop that already has a website could use bookfront.ca/book/<shop> or the embed. There is no price for that. $80 is the gap between Custom Website ($50) and Custom Website + Booking ($130), so buying both costs the same as the bundle. Note: docs/research/2026-11-30-booking-only-pricing.md. Do not publish it until WEB-089 can save a booking.
- Options: A) Add it at $500 + $80 (CHRISTMAS $200 + $32, $584 today; year-2 prepaid $56). Same 500 texts, same extra staff, same $5 packs. Sell it only when they already have a site. Leave $1,000 + $130 alone · B) No public plan. If a shop asks, quote the same $500 + $80 by hand · C) Do not offer booking without a website
- Recommendation: A, because it covers the texts (about C$12 at 500) and it does not undercut the $130 plan.
- Answer:
- Answer: 2026-11-30, owner on Telegram (msg 735): "Add a public Booking only plan at $500 setup and $80 a month - I like the pricing. I'm thinking not to publish as of now. If the shop asks, we will quote the same on the call. However, we can put it on the pricing table that we have on the leads dashboard, and any other documentation, whenever they inquire about this service only." → A: $500 + $80/mo (CHRISTMAS $584 today), NOT on /pricing for now; quote on calls; add to the leads-dashboard pricing table, the call cheat sheet and the call guides.


### D-020 What does the AI receptionist say about texts on a phone booking, and "Alberta-built" vs the Laval, QC address? (run 65)
- Asked: 2026-11-29 by frontend-dev (run 65)
- Context: `/messaging` only describes opt-in for web boxes (sign-up form, demo call, shop booking page). It says nothing about consent on a phone call to the 855 line, so the FAQ now says booking texts need opt-in and links to `/messaging`. The home trust line says "Alberta-built" (EN/FR/ES) while the footer, Privacy, Terms and `/messaging` show 10 Rue D'Edimbourg, Laval, QC.
- Options: A) Keep both; add a call-flow consent sentence to `/messaging` once Retell asks the caller aloud · B) Change "Alberta-built" to "Proudly Canadian" (already used on the site) · C) Keep as is
- Recommendation: B for the trust line, A for the call flow. Not changed in this run.
- Answer: 2026-11-29, owner on Telegram (msg 554, said "D-025", speech-to-text for D-020): "how about agent say Canadian business? For us, we will keep Alberta because the business we scrap for leads are mostly local" → Site keeps "Alberta-built" (option C for the trust line). The AI receptionist describes Bookfront as "a Canadian business" when asked where we are. Call-flow consent sentence (A) stays open until Retell asks callers aloud.
- **Changed 2026-11-29 (owner, Telegram 571):** "I love the wording [Proudly Canadian]… put it on our website and go live with it and then do the same with the AI receptionist." → **B**: trust line becomes "Proudly Canadian" (EN/FR/ES); the AI receptionist says "Bookfront is a proudly Canadian business." Live deploy approved by the owner for this change.
- Applied (site only) 2026-11-29 run 69: home trust line is "Proudly Canadian" / "Fièrement canadien" / "Orgullosamente canadiense". Not deployed. The AI receptionist prompt was not changed in that run.


### D-019 For client 4 onward, hosted Cal.com Teams, or a copy we run ourselves? (card WEB-090)
- Asked: 2026-11-26 by market-researcher (run 50)
- Context: D-018 is C (hosted Cal.com for the first 3). You asked for a local Cal.com because it is open source. As of April 2026 the full product is closed. The public code is Cal.diy (MIT): no teams, no round-robin, no workflows, and Cal.com calls it personal and non-production. A full copy on our server is Enterprise, price unverified. Hosted Teams is about C$51/month for 3 staff (US$12 × 3 × 1.4243). Note: docs/research/2026-11-27-booking-engine-options.md.
- Options: A) Hosted Cal.com Teams per shop. Customer price stays $1,000 + $130. No server install · B) Ask Cal.com sales for an on-prem quote, and do not install until the quote is written here · C) Trial Cal.diy on a separate machine only, no paying shop · D) Build our own widget (WEB-089) before client 4
- Recommendation: A. Seats are our delivery cost, like Twilio. A local copy does not do a 3-person shop unless we pay Enterprise or write the team features ourselves.
- Answer: Owner on Telegram, 2026-11-27: "I would still lean towards building on our side, and since you told me we already have more than half of the code, let's build that in-house." Also: a solo shop may use the free Cal.com plan meanwhile. → D: build our own booking (WEB-089), embeddable on the client's own site; Cal.com free plan only as a bridge.

### D-018 How do shop clients take bookings at launch: Cal.com per client, or wait for our own booking engine? (card WEB-085)
- Asked: 2026-11-27 by lead (run 48)
- Context: The tenant booking sheet saves nothing yet and Supabase for tenants is not wired (WEB-010). Cal.com already works for the demo shop and sends booking texts (WEB-084). ADR 0013 left "how a shop's AI books into the shop's calendar" open. Cal.com team-seat cost is not verified.
- Options: A) Cal.com per client now, site links to the client's event; build our own engine later · B) Finish our own engine first (several more days) · C) Cal.com for the first 3 clients, then decide
- Recommendation: C. It gets the first Booking and AI clients live in days and keeps the choice open; revisit after 3 clients with real Cal.com cost and limits.
- Answer: Owner on Telegram, 2026-11-27: "I would probably lean on your recommendation. I'm okay with Cal.com" (also asked about Calendly, 3-staff shops, and building our own plug-and-play engine) → C: Cal.com for the first 3 clients. HQ research run 50 compares self-hosted Cal.com vs hosted seats vs our own engine before client 4.

### D-016 Is Website + Booking at $130/mo too high against booking apps?
- Asked: 2026-11-26 by lead (run 44 pricing review)
- Context: Booking apps cost US$24 to $35/mo (Vagaro, Booksy) and Square Plus is $35 CAD. Ours is $130 but includes the website and has no marketplace fees. Texts cost us at most $8.50/mo (Estimate).
- Options: A) Keep $1,000 + $130 and sell the total-cost comparison (3 staff) · B) Monthly $99 · C) Setup $750
- Recommendation: A through the first 5 sales (same rule as D-001), then revisit with real objections.
- Answer: Owner on Telegram, 2026-11-27: "I am more towards option number A for D016 because we are giving a huge discount, and it's too much to make changes everywhere on the pricing ... let's keep it still to the same price." → A (keep $1,000 + $130). Revisit after real sales calls.

### D-017 Is CHRISTMAS booking monthly $52 or $50?
- Asked: 2026-11-27 by lead (run 47, side-by-side table)
- Context: 60% off $130 is $52 in `lib/pricing.ts` (`launchPrice(130)`). The owner said it comes out to $50. $50 is the Custom Website price before the discount. $20 is that plan after it. Changing one plan to $50 would break the single 60% rule. Table: docs/research/2026-11-27-pricing-side-by-side.md.
- Options: A) Keep $52 · B) Change the CHRISTMAS booking monthly to $50
- Recommendation: A, because it is $24 over the year and every other plan uses the same 60% rule.
- Answer: Owner on Telegram, 2026-11-27: "let's keep it to $52 ... Let us make maybe some calls, and if I have feedback that the price is too high ... we will definitely adjust. Right now, we haven't even gone to the market, so I would say let's hold." → A (keep $52).

### D-012 Is the CHRISTMAS setup discount (60%) too deep? (card WEB-030)
- Asked: 2026-11-26 by lead (run 44 pricing review)
- Context: Setup becomes $200 / $400 / $800 for a build Harry does by hand (Estimate 4 / 6 / 8 hours). Monthly margins stay 63 to 89% (Estimate). The prepaid year can be cancelled with unused months refunded, so the discount buys cash timing, not commitment. Review: docs/research/2026-11-26-pricing-review.md.
- Options: A) Keep 60% on setup and monthly · B) 40% off setup, 60% off monthly · C) 50% off both
- Recommendation: A for this launch. The copy and Stripe coupons are live and the window is 5 weeks. Log real build hours, and do not repeat 60% in 2027.
- Answer: Owner, 2026-11-26: "Now that I look at this research, I am leaning more toward point number B here. But I think until the end of this year, we will keep option A. We can certainly write on our website that prices will go higher after January 1." → A until 31 Dec 2026 (60% off setup and monthly); B (40% off setup, 60% off monthly) is the lean for any 2027 offer. Add "prices go up on January 1" wording.

### D-013 Lower the "first 1,000 businesses" cap on CHRISTMAS? (card WEB-030)
- Asked: 2026-11-26 by lead (run 44 pricing review)
- Context: `CHRISTMAS_CAP` is 1,000. At 4 to 8 hours a build (Estimate) that is more work than one person can deliver, all at 60% off setup. No customers have used the code yet, so lowering it now breaks no promise.
- Options: A) Keep 1,000 · B) 100 · C) 50
- Recommendation: B, because it is still more than we can build before 31 Dec, and it adds real "limited" wording. It is a one-line code change plus copy, so it needs a ticket.
- Answer: Owner, 2026-11-26: "Agree to lower the number of customers to 100." → B (cap 100).

### D-014 Include one small edit a month in the $50 Custom Website plan?
- Asked: 2026-11-26 by lead (run 44 pricing review)
- Context: SalonAI sells a done-for-you site at US$24.99/mo with unlimited edits (Slashdot, 2026-11-23). Ours is $50/mo and each change costs $25 (`EXTRAS.extraRevision`).
- Options: A) Keep, edits paid · B) One small edit a month included · C) Drop the monthly to $39
- Recommendation: B, because it costs about 15 minutes of Harry's time (Estimate), keeps $50 and answers the "unlimited edits" rival.
- Answer: Owner, 2026-11-26: "B option" → B (one small edit a month included in the $50 Custom Website plan).

### D-015 Soften the month-13 price jump for CHRISTMAS customers?
- Asked: 2026-11-26 by lead (run 44 pricing review)
- Context: After the prepaid year, $20/mo Website becomes $50 (2.5x), or $35 if they prepay year 2 (1.75x). Booking $52 to $130 or $91. AI $180 to $450 or $315. Churn risk in Dec 2027.
- Options: A) Keep as written (30% off prepaid renewal) · B) Year-2 prepaid renewal at 50% off for CHRISTMAS customers only · C) Cap the year-2 monthly at 2x the Christmas price
- Recommendation: A for now. It is already published (ADR 0022). Decide by Sept 2027, before the first customer reaches month 10, with real usage in hand.
- Answer: Owner, 2026-11-26: "agree with recommendation, A." → A (keep as written; revisit by Sept 2027).

### D-010 Build the phone-booking demo (WEB-058) now, or after VoIP.ms is live? (card WEB-058)
- Asked: 2026-11-24 by lead (unattended)
- Context: The VoIP.ms wait is over. The demo shop's 30-minute texts use VoIP.ms and went live on 2026-11-25 (WEB-061, deploy 15:51 UTC). WEB-058 still needs a new demo Retell agent, which is a paid service (extra minutes). No owner answer was found in STATUS, the board, or the request files, so this stays open.
- Options: A) Wait for WEB-043 go-live, then build (that wait is over) · B) Build the Retell and Cal.com part now with Twilio texts and switch to VoIP.ms later · C) Drop it until after the first paying shop
- Recommendation: A’s wait has passed. Build only if you want to spend on the extra Retell agent. C if that spend waits until after the first paying shop.
- Answer: 2026-11-25, owner: "I don't foresee a lot of benefits... Let's see how the first few conversations go, so let's keep that on low priority." → C. WEB-058 stays parked. Pitch for now: test our AI receptionist on the line listed on the website.

### D-001 Is our AI receptionist price ($400/mo) and site setup ($500) defensible against cheap rivals? (cards WEB-035, WEB-037)
- Asked: 2026-11-23 by market-researcher
- Context: Rosie about US$49/mo, Goodcall from US$79/mo, SalonAI site $24.99/mo + $79 setup. Sources are third-party USD blogs, unverified in CAD. Our edge is done-for-you, local, and phone-plus-site bundle. The tile is now $2,000 + $450/mo (`lib/pricing.ts`), not $400/mo. The question (keep the price, or add a cheaper tier) is still open.
- Options: A) Keep prices, sell on done-for-you and no marketplace fees · B) Add a cheaper AI tier or trial · C) Add a low-cost site-only entry
- Recommendation: A for launch, with a 7-day AI demo trial (B) if shops hesitate. Revisit after the first 5 sales.
- Answer: 2026-11-25, owner: "D-001 - A". Keep $2,000 + $450/mo for launch; revisit after the first 5 sales.

### D-008 May paying shops send booking texts through VoIP.ms, one number per shop? (card WEB-059)
- Asked: 2026-11-24 by lead (unattended)
- Context: VoIP.ms can shut off automated or bulk SMS, and the API cap is 100 texts a day. A shared 403 number would put every shop on one failure. Full note: docs/research/2026-11-24-voipms-sms-rules.md. The demo stays on the current 403 number.
- Options: A) Ask VoIP.ms in writing, then one number per shop if they allow automation · B) Twilio toll-free verification per shop; VoIP.ms stays on the demo only · C) Hold shop-client texts until after the first paying site
- Recommendation: A, and do not scale past the demo until they reply. B if they refuse automation.
- Answer: A. The owner emailed VoIP.ms on 2026-11-25. Source: HQ note in `docs/requests/2026-11-25-r21-docs-cleanup-grok.md`. No sent-mail copy is stored in the repo. Do not put a paying shop on VoIP.ms until they reply. If they refuse automation, use B.
- Note (2026-11-26, run 52, does not change this answer): Vendor comparison is in `docs/research/2026-11-27-sms-senders.md`. VoIP.ms's SMS wiki still caps the API at 100 texts a day and still allows them to shut off automation. A cheaper vendor does not skip toll-free verification. Paying-shop texts should be one new Twilio toll-free in Bookfront's name, not VoIP.ms, until VoIP.ms replies. This note does not close D-008.

### D-007 Which demo site sends the VoIP.ms booking texts? (cards WEB-043, WEB-044)
- Asked: 2026-11-24 by lead (unattended)
- Context: Northline and Stillwater are display demos with no real booking behind them. The only real booking is /demo-shop (Cal.com + `demo_bookings`), so the texts were wired there, with the business name "Bookfront Demo Shop".
- Options: A) Keep /demo-shop (built) · B) Make a real booking behind Northline Barbers (a bigger build) so the text says "Northline Barbers"
- Recommendation: A for launch; B only if the call script needs the barbershop story.
- Answer: 2026-11-24, owner: "demo-shop is already connected to twilio and it's up and running and why even change that … we can also make another section for different kinds of appointments. It could be 30 minutes each appointment, and then those can be connected with VoIP.ms." → Keep the existing 15-min call booking on Twilio. Add a second appointment type on the same /demo-shop page (30-minute appointments) whose texts go through VoIP.ms (run 11). That 30-minute section is live on bookfront.ca (WEB-061, deploy 2026-11-25 15:51 UTC). `VOIPMS_DID` is on. Source: the owner quote, ADR 0024, and the run 21 HQ note.

### D-006 Stripe prices for the new AI tile ($2,000 + $450/mo)? (card WEB-039)
- Asked: 2026-11-23 by lead
- Context: The AI tile always bills AI + booking ($2,000 setup, $450/mo). Checkout builds prices from lib/pricing.ts.
- Options: A) Check docs/18 and create any missing live prices before deploying · B) Hold the deploy
- Recommendation: A.
- Answer: 2026-11-24, owner via Telegram: "I am good with the custom AI receptionist pricing and the Stripe update. Let's go ahead and make the changes on Stripe as well." → $2,000 + $450/mo confirmed. The tile uses the existing AI ($1,500/$400) and phone-bookings ($500/$50) prices, so no new monthly price was required (`docs/18-stripe-go-live.md`). On 2026-11-25 HQ pointed `STRIPE_PRICE_AI_EXTRA_MINUTES` at the $29 pack. (Earlier hold on 2026-11-23 was lifted by the 2026-11-24 answer.)

### D-011 On the next Retell publish, should the sales line say it is closed outside office hours and still book? (card WEB-064)
- Asked: 2026-11-25 by lead (unattended)
- Context: Retell has no hours switch. (855) 772-2650 can keep answering, or the next publish (with the WEB-054 prices) can add one line: outside a window, "We're closed, I can still book you a 15-minute call." A reject would hang up with no message. Full note: docs/research/2026-11-25-retell-business-hours.md. Shop "hours you choose" is a later build, not this decision.
- Options: A) Leave the sales line always on · B) Add the closed-but-still-books line on the next publish (weekdays 9–17 Alberta time, America/Regina) · C) Add that line for a different window (reply with the hours)
- Recommendation: A until you care. B if you want to hear it on your own agent this week. Do not hang up on after-hours callers.
- Answer: B — always on, but outside hours say we are closed and still book (owner via Telegram, 2026-11-25). Applied: Retell agent version 13 published 2026-11-25.

### D-009 Which Bookfront palette should we apply? (card WEB-052)
- Asked: 2026-11-24 by lead (unattended)
- Context: The live site feels dark and heavy (night navy and pole red). The colours they like are Velvet Nails and Townhomes. Three options, all WCAG AA, are in docs/research/2026-11-24-palette-options.md. Body type in the samples is 18px (the site is 16px today).
- Options: A) Velvet paper (blush page, wine text, rose button) · B) Townhome stone (warm dark page, cream text, brass button) · C) Warm paper and brass (Townhome cream page, brass button with a dark edge, Velvet wine for secondary text)
- Recommendation: C, because it drops the heavy navy without making Bookfront look like only a nail salon. B if the site should stay dark.
- Answer: 2026-11-24, owner: "I like color B and color C. I'm wondering if we could create a setting at the top to change the colors to dark mode and light mode." → Light mode = C (warm paper + brass), dark mode = B (Townhome stone), 18 px body scale, header switch beside Language (follows `prefers-color-scheme` by default, persisted in `localStorage`). Built in run 8 (`docs/requests/2026-11-24-r8-theme-toggle-antigravity.md`).

### D-002 Price of the AI receptionist tile now that texts are always included? (card WEB-039)
- Asked: 2026-11-23 by lead
- Context: Today AI alone is $1,500 + $400/mo, and texts are a +$500 + $50/mo add-on. Owner wants texts always included.
- Options: A) $1,500 + $400/mo, include 500 texts · B) $2,000 + $450/mo (today's AI + texts total)
- Recommendation: A, simplest headline; text cost is under $25/mo. Revisit after 5 sales.
- Owner note (2026-11-23, Telegram): "we definitely need to take the pricing out for AI receptionist only now, and we would only need to consider now AI receptionist with the SMS online booking system. And then we can probably showcase somewhere in the pricing that it includes SMS reminders and whatever description we have."
- Answer (2026-11-23, owner via Telegram): "D-002 is B) Make sure to highlight what kind of booking is included, like it's an effort for us to configure their services" → B) $2,000 + $450/mo. AI-only option removed. The price card must spell out the included booking setup (we configure their services, staff/hours, online booking, text confirmations and reminders).

### D-003 Wording for the website style picker, and is a hero video offered? (card WEB-039)
- Asked: 2026-11-23 by lead
- Context: "Heavy graphics" is unconvincing. Today's $10/mo add-on is scroll motion only, no video.
- Options: A) "Clean & fast" (included) vs "Eye-catching" (+$10/mo), no video · B) same plus a priced "Hero video" option
- Recommendation: A for launch; add video only when a customer asks.
- Answer (2026-11-23, owner via Telegram): "I think animated websites or hero video can just go into custom request and then there could be little description in case you have anything in particular then it could have additional service charge." → Neither A nor B: no style picker. Animations and hero video are handled through the "Custom" request (short description: tell us what you want; extra work may carry an additional service charge).

### D-004 AI receptionist with a website: toggle inside tiles 1 and 2, or its own combined tile? (card WEB-039)
- Asked: 2026-11-23 by lead
- Context: Three tiles only. Today AI + website has combined prices ($1,800 / $2,250) and a 10% monthly discount.
- Options: A) "Add the AI receptionist" toggle inside tiles 1 and 2 · B) AI tile includes a website choice
- Recommendation: A, keeps 3 tiles and today's bundle prices.
- Answer (2026-11-23, owner via Telegram): "I was thinking we keep it outside the tile right underneath with the checkboxes option. One thing I forgot to mention was I wanted to put a custom option or something around the custom if you have more ideas or require any information like they can write in there, or maybe it can lead to contact us page." → Neither A nor B: add-ons sit below the 3 tiles as checkboxes, plus a "Custom" option (free-text box and/or link to Contact us).

### D-005 Name for tile 2 (card WEB-039)
- Asked: 2026-11-23 by lead
- Context: Wife was confused by the current booking name.
- Options: A) Online Booking (subtitle: clients book online and get text reminders) · B) Website with Booking & Text Reminders · C) Booking Website · D) Website + Appointments & Reminders · E) Book Online + Text Reminders
- Recommendation: A for the title, with the subtitle spelling out text reminders.
- Answer (2026-11-23, owner via Telegram): "D-005 sounds good to me" → A) Online Booking, with the text-reminders subtitle.

