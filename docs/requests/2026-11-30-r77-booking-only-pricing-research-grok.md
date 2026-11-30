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

- **Changed (docs only):** `docs/research/2026-11-30-booking-only-pricing.md` (one price), `docs/DECISIONS.md` (D-021 open), `docs/BOARD.md` (WEB-096 in Waiting on You), `docs/STATUS.md`, `docs/research/README.md`. No application file, no price, no Stripe change.
- **Recommendation:** Booking only at $500 setup and $80/mo. CHRISTMAS $200 + $32/mo, $584 today. Year 2 prepaid $56. Same 500 texts and same extra staff as Website + Booking. Stacking a website plus this plan equals the $1,000 + $130 bundle.
- **Checked:** live bookfront.ca/pricing and the eight vendor pricing pages this session (links and dates in the note). Bank of Canada USD/CAD 1.4247 on 2026-11-27. Lint 0, typecheck clean, 740 tests passed. Docs only, so no browser check.
- **Left:** owner answers D-021. Do not publish the plan until WEB-089 step 4 saves a booking. Notion sync skipped (Notion MCP not signed in).

**HQ review (2026-11-30): PASS.** One recommendation ($500 + $80, CHRISTMAS $584 today), 8 vendors read with links and dates, honest that $80 loses a "cheapest app" comparison (Square Free, Booksy/Fresha ~$30–70). D-021 sent to the owner with HQ lean.
