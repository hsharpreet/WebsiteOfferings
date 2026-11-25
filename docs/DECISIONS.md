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

### D-010 Build the phone-booking demo (WEB-058) now, or after VoIP.ms is live? (card WEB-058)
- Asked: 2026-11-24 by lead (unattended)
- Context: WEB-058 needs a new demo Retell agent (a paid service, extra minutes) and the VoIP.ms texts (WEB-043). WEB-043 is built but not live: it waits on the owner's setup in docs/23-voipms-setup.md and migration 0006. The card itself says it starts after that go-live.
- Options: A) Wait for WEB-043 go-live, then build · B) Build the Retell and Cal.com part now with Twilio texts and switch to VoIP.ms later · C) Drop it until after the first paying shop
- Recommendation: A, because the text step cannot be tested before the VoIP.ms go-live, and a half-tested demo is no use on a sales call.
- Answer:

### D-008 May paying shops send booking texts through VoIP.ms, one number per shop? (card WEB-059)
- Asked: 2026-11-24 by lead (unattended)
- Context: VoIP.ms can shut off automated or bulk SMS, and the API cap is 100 texts a day. A shared 403 number would put every shop on one failure. Full note: docs/research/2026-11-24-voipms-sms-rules.md. The demo (WEB-043) can stay on the current number under that cap.
- Options: A) Ask VoIP.ms in writing, then one number per shop if they allow automation · B) Twilio toll-free verification per shop; VoIP.ms stays on the demo only · C) Hold shop-client texts until after the first paying site
- Recommendation: A, and do not scale past the demo until they reply. B if they refuse automation.
- Answer:

### D-007 Which demo site sends the VoIP.ms booking texts? (cards WEB-043, WEB-044)
- Asked: 2026-11-24 by lead (unattended)
- Context: Northline and Stillwater are display demos with no real booking behind them. The only real booking is /demo-shop (Cal.com + `demo_bookings`), so the texts were wired there, with the business name "Bookfront Demo Shop". Without VOIPMS_* keys the demo shop keeps texting through Twilio, as before.
- Options: A) Keep /demo-shop (built) · B) Make a real booking behind Northline Barbers (a bigger build) so the text says "Northline Barbers"
- Recommendation: A for launch; B only if the call script needs the barbershop story.
- Answer: 2026-11-24, owner: "demo-shop is already connected to twilio and it's up and running and why even change that … we can also make another section for different kinds of appointments. It could be 30 minutes each appointment, and then those can be connected with VoIP.ms." → Keep the existing 15-min call booking on Twilio. Add a second appointment type on the same /demo-shop page (30-minute appointments) whose texts go through VoIP.ms (run 11).

### D-006 Stripe prices for the new AI tile ($2,000 + $450/mo)? (card WEB-039)
- Asked: 2026-11-23 by lead
- Context: The AI tile now always bills AI + booking add-on ($2,000 setup, $450/mo). Checkout builds prices from lib/pricing.ts; I did not touch live Stripe. If live checkout needs matching price IDs, they must be created before deploy.
- Options: A) Check docs/18 and create any missing live prices before deploying · B) Hold the deploy
- Recommendation: A.
- Answer: 2026-11-24, owner via Telegram: "I am good with the custom AI receptionist pricing and the Stripe update. Let's go ahead and make the changes on Stripe as well." → $2,000 + $450/mo confirmed; HQ creates the live Stripe prices with the owner once WEB-049/050 are done. (Earlier: ON HOLD 2026-11-23, owner): "put that on hold don't make the changes for now and even hold the changes for agent AI receptionist. Let me confirm with my spouse… We will keep on making edits to the website." → No Stripe changes and no further AI receptionist price edits (AIReceptionistView, LeadsView) until the owner confirms pricing. Owner will have Claude make the Stripe changes once pricing is final.

### D-001 Is our AI receptionist price ($400/mo) and site setup ($500) defensible against cheap rivals? (cards WEB-035, WEB-037)
- Asked: 2026-11-23 by market-researcher
- Context: Rosie about US$49/mo, Goodcall from US$79/mo, SalonAI site $24.99/mo + $79 setup. Sources are third-party USD blogs, unverified in CAD. Our edge is done-for-you, local, and phone-plus-site bundle.
- Options: A) Keep prices, sell on done-for-you and no marketplace fees · B) Add a cheaper AI tier or trial · C) Add a low-cost site-only entry
- Recommendation: A for launch, with a 7-day AI demo trial (B) if shops hesitate. Revisit after the first 5 sales.
- Answer:


## Decided

### D-011 On the next Retell publish, should the sales line say it is closed outside office hours and still book? (card WEB-064)
- Asked: 2026-11-25 by lead (unattended)
- Context: Retell has no hours switch. (855) 772-2650 can keep answering, or the next publish (with the WEB-054 prices) can add one line: outside a window, "We're closed, I can still book you a 15-minute call." A reject would hang up with no message. Full note: docs/research/2026-11-25-retell-business-hours.md. Shop "hours you choose" is a later build, not this decision.
- Options: A) Leave the sales line always on · B) Add the closed-but-still-books line on the next publish (weekdays 9–17 Alberta time, America/Regina) · C) Add that line for a different window (reply with the hours)
- Recommendation: A until you care. B if you want to hear it on your own agent this week. Do not hang up on after-hours callers.
- Answer: B — always on, but outside hours say we are closed and still book (owner via Telegram, 2026-11-25).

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

