# Leads: "Text them the info" button (only after they say yes on the call), sent from our VoIP.ms number
- From: owner via Telegram, 2026-12-02 00:17 UTC (msg 1045), after HQ advised against cold texts (msg 1042)
- Agent: frontend-dev + backend-dev (small)

## Owner's words
"Yes, let's build the text them the info button, which would send a text message. ... we would be sending it from voip.ms rather than Twilio because that's the number we're going to call them from. And it's a great idea to ask them before we send out the text message. Let's prepare the message which would include almost all the selling high points."

## Do
1. On each lead card, in the "After the call" box: a checkbox "They said yes to a text" (EN/FR/ES) and a button "Text them the info", disabled until the box is ticked and the lead has a phone number. One send per lead per 24 h; show "Sent ✓ <time>" after.
2. Server: new `POST /api/leads/text-info` (same leads password auth as `/api/leads`). Sends with the existing VoIP.ms sender in `lib/sms.ts` (`VOIPMS_*` env). Records on the lead: `consent_text_at`, `consent_note` ("verbal yes on call by <caller>"), `info_text_sent_at`, and appends to notes. If VoIP.ms env is missing or texts are switched off, return a clear "Texting is not switched on yet" and send nothing. Respect the existing texts on/off switch: add a separate flag `LEADS_TEXT_INFO_ENABLED` (default off) so this one path can be turned on without turning on the other texts. Migration only if new columns are needed (additive, nullable).
3. If VoIP.ms says the number cannot receive SMS (landline), show "This number can't get texts. Try email." and don't mark it sent.
4. **The message** — max 3 SMS segments (~450 chars, plain GSM characters, no emoji). Use numbers from `lib/pricing.ts` only, never hard-code. Selling points, in this order: who we are (Harry at Bookfront, Calgary/Canadian); website with online booking so customers book 24/7; AI receptionist that answers calls when they're busy (optional); Christmas deal: 60% off, website from $<launch monthly>/mo when the year is paid up front + one-time setup $<launch setup>; live in days, cancel anytime with a prorated refund (check /terms wording); link to a demo (`/demos`) or a short link from `lib/short-links.ts`; reply STOP to opt out (required). Draft EN, FR and ES versions; the caller picks the language with the lead's language or a small selector. Put the 3 drafts in `## Result` for HQ to review.
5. Tests: consent required, 24 h limit, flag off → no send, landline error, message length ≤ 3 segments in all 3 languages, prices come from `lib/pricing.ts`. Lint, typecheck, full tests.

## Rules
No real texts sent during the run (mock the VoIP.ms call). No deploy. No secrets in git. Add `## Result`.
