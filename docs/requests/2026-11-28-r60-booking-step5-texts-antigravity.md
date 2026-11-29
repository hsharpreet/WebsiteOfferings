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
Completed 2026-11-28 (Run 60, Antigravity) — WEB-089 step 5 built over the step-2b in-memory repository with a fake SMS sender (no live texts, no Twilio calls, no deploy; live 855 webhook untouched).

### What changed
- `lib/time/local.ts`: added DST-safe `localToUtc(date, minutes, timeZone)`.
- `lib/booking/save.ts`: added `BookingStatus`, `BookingReminderKind`, lifecycle fields (`status`, `remindersSent`, `confirmedAt`, `cancelledAt`, `updatedAt`), manage/lookup/update methods on `BookingRepo` + `createMemoryRepo()` (cancelled slots ignored in `busyFor` and conflict checks; self-exclusion on reschedule), and shared dev helper `getDevBookingRepo()` / `resetDevBookingRepo()`.
- `lib/booking/texts.ts`: builders for `confirmation`, `change`, `cancel`, `reminder_24h` and `reminder_2h` in EN/FR/ES (each starts `Bookfront for <Shop>:`, includes `bookfront.ca/m/<token>`, ends with STOP opt-out, EN matches `docs/19b` / `BOOKING_SMS_SAMPLES`, all ≤2 GSM-7 segments); accurate GSM-7/UCS-2 `smsSegments()` calculator; `BookingSmsSender` interface with `createFakeSmsSender()` and `createTwilioBookingSender()` (hard-disabled while `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED !== "1"`, never reads `TWILIO_FROM_NUMBER`); `BookingSmsStore` + `createMemorySmsStore()` for global STOP opt-outs and pending 1/2 confirm choices; consent + opt-out gated `sendBookingText()`.
- `lib/booking/manage.ts`, `lib/i18n/manage.ts`, `components/booking/ManageBooking.tsx`, `app/m/[token]/page.tsx`, `app/api/m/[token]/route.ts`: `/m/<token>` manage page (view, move re-checked with `resolveSlot`, cancel, EN/FR/ES, mobile-first 380 px layout, read-only GET, flag-gated POST + non-prod guard until step 4).
- `lib/embed-path.ts` & `lib/seo.ts`: excluded `/m/*` from cookie banner, GA and Meta Pixel (`isEmbedPath`) and added `"/m/"` to `PRIVATE_DISALLOW`.
- `lib/booking/inbound.ts` & `app/api/sms/booking/route.ts`: flag-gated Twilio inbound webhook for the shared booking number (HMAC signature check, STOP/START/HELP per `sms-consent.ts`, global STOP opt-out across all shops, `"C"` confirms next appointment, 2+ shops → `"reply 1 / 2"` flow with 2 h TTL).
- `lib/booking/reminders.ts` & `app/api/cron/reminders/route.ts`: pure `dueBookingReminder()` and `pickDueReminders()` for 24 h / 2 h reminders (lead-time & outage catch-up safe, DST-safe) plus `runBookingReminders()`; cron wiring stays off behind `bookingTextsEnabled() && bookingSaveEnabled()` and non-production.
- `app/api/book/route.ts`: switched to shared `getDevBookingRepo()` and wired `sendBookingText()` confirmation hook via the disabled Twilio booking sender.
- `.env.example`: documented `BOOKING_TEXTS_ENABLED` and `BOOKING_SMS_INBOUND_URL`.
- Tests: `lib/booking/texts.test.ts`, `lib/booking/inbound.test.ts`, `lib/booking/reminders.test.ts`, `lib/booking/manage.test.ts` (+28 tests).
- Docs updated: `docs/specs/WEB-089-inhouse-booking.md` (step 5 ticked), `docs/BOARD.md`, `docs/STATUS.md`.

### How it was checked
- `npm test` (Vitest): **60 files, 620 tests passed** (+28 new tests covering all 5 message types × EN/FR/ES, `docs/19b` sample parity, GSM-7/UCS-2 segment counts, DST `localToUtc`, disabled Twilio sender, consent & global STOP opt-out, STOP/START/HELP/C/1-2 replies, `/m/<token>` view/move with `resolveSlot`/cancel + API + no-banner/GA/pixel guards, and 24 h/2 h reminder scheduling with fake clock & fake sender).
- `npm run lint`: 0 errors, 0 warnings.
- `npm run typecheck` (`next typegen && tsc --noEmit`): clean.
- `npm run build`: green (69 routes, including `/m/[token]`, `/api/m/[token]`, `/api/sms/booking`).

### What's left
- Step 4 **[OWNER]**: apply migration `0013_inhouse_booking.sql` and wire `lib/booking/repo-supabase.ts` (plus persistent tables for `sms_optouts` / pending confirm choices) before turning `BOOKING_SAVE_ENABLED=true` in production.
- Buy & verify the second Twilio toll-free number (`docs/19b-twilio-booking-number.md`), set `BOOKING_SMS_NUMBER` in `lib/booking/sms-consent.ts`, configure its inbound webhook to `https://bookfront.ca/api/sms/booking`, and set `BOOKING_TEXTS_ENABLED=1` only when ready for live texts.
- Visual check of `/m/<token>` in a real browser at 380 px (not started in this unattended run).

**HQ review (2026-11-28): PASS.** Re-ran: 620/620 tests, typecheck clean, lint 0. Sender is hard-off unless BOOKING_SMS_NUMBER is set AND BOOKING_TEXTS_ENABLED=1; 855 untouched. Next: /m/<token> visual check at 380 px on TEST, then step 4 (owner: DB migration).
