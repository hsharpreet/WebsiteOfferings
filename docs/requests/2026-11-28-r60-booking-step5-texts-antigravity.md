# Run 60 (Antigravity): WEB-089 step 5, booking texts, reminders and the manage link (fake sender, no live texts)
- From: HQ queue, 2026-11-28. Owner direction: in-house booking (WEB-089) is approved; low/medium cards on a set direction may proceed (owner, Telegram 405). Step 4 (database) waits on the owner, so this step uses the step-2b in-memory repository.
- Agent: Phones & AI dev

## Read first
- `docs/specs/WEB-089-inhouse-booking.md`: step 5, and the "Replies on a shared number" note (STOP covers all shops; "C" confirms the phone's next appointment; asks "reply 1 / 2" when the phone has bookings at two shops).
- `lib/booking/save.ts`, `lib/booking/sms-consent.ts` (wording, version, STOP/HELP/START replies, `BOOKING_SMS_NUMBER` empty), `lib/sms.ts`, `lib/demo-shop/*` (existing reminder patterns), `app/api/cron/reminders`, `app/d/[token]` (manage-link pattern), `docs/19b-twilio-booking-number.md` (sample texts the Twilio filing promises; **the texts must match them**).

## Do
1. `lib/booking/texts.ts`: build texts for confirmation, change, cancel, 24 h and 2 h reminders. Each starts `Bookfront for <Shop>:`, is in the customer's language (EN/FR/ES), includes the manage link, and ends with "Reply STOP to opt out". Keep under 2 SMS segments where possible (test it). Send only if `smsConsent` was given.
2. A sender interface with a **fake sender** for tests and a Twilio sender that is **disabled** while `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED` isn't `1` (default off, and `.env.example` updated). No real text can go out from this run.
3. **Manage page `/m/<token>`:** view, move (re-check with `resolveSlot`) and cancel, in EN/FR/ES, with no cookie banner, GA or pixel (like `/book/*`). Use the in-memory repository behind the same interface.
4. **Inbound replies** (a route handler, flag-gated): STOP/START/HELP per `sms-consent.ts`; "C" confirms the next appointment; two shops → the "reply 1 / 2" flow. STOP records an opt-out for all Bookfront shop texts.
5. **Reminder scheduling:** a pure function that picks which bookings get the 24 h / 2 h reminder at a given time. The cron wiring stays off behind the flag.
6. Tests (fake sender, fake clock): every message type in 3 languages, consent required, STOP/START/HELP/C/1-2, the manage page move/cancel, the segment count. Lint, `tsc`, tests, build. Tick step 5 in the spec; STATUS Next step.

## Hard rules
- **No live texts, no Twilio calls, no deploy.** Don't touch the 855 number's settings or any Twilio console. EN/FR/ES together. Never print secrets.
- Texts must match the samples promised in `docs/19b` (Twilio reviewers compare them).

## Result
