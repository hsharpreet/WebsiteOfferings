# Run 77 (Grok): research — price for a "Booking only" plan (research only)
- From: owner on Telegram 2026-11-30 (msg 713): a shop that already has a website could use just our booking page (bookfront.ca/book/<shop>, linked or embedded), but we have no price for that. HQ asked the owner whether to add a "Booking only" plan (lean yes) and started this research so the decision has numbers. Owner rule: research ends in ONE recommendation.
- Agent: market-researcher

## Read first
- Live https://bookfront.ca/pricing (current plans, CHRISTMAS rules, what booking includes), `lib/pricing.ts`, `docs/22-call-cheat-sheet.md`, `docs/DECISIONS.md` D-016/D-018/D-019 (booking pricing history), `docs/research/` booking-engine notes.

## Find (links + date read; "not found" rather than guess)
1. Canadian prices (CAD where possible) for booking-only tools small salons/barbers use: Booksy, Square Appointments, Fresha, Vagaro, GlossGenius, Setmore, Calendly, Acuity — free tier, paid tiers, per-staff fees, SMS reminder costs, transaction fees.
2. What our booking includes that matters for price: setup done for them, text reminders (500 texts? check), EN/FR/ES, embed on their site, manage link, no marketplace commission.
3. Our cost per shop per month (Twilio texts per booking ~US$0.015–0.017 each, hosting share) so the price keeps margin.

## Output
`docs/research/2026-11-30-booking-only-pricing.md`: TL;DR, comparison table, then ONE recommended setup + monthly price (and the CHRISTMAS price under the same rules), what's included (texts cap, staff), and how it sits next to "Website + Booking" so it doesn't cannibalise it. No site changes.

## Hard rules
- Research only. No sign-ups, no code, no price changes. Update `docs/STATUS.md` and the Result below.

## Result
