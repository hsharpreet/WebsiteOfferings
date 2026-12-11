# J6 · WEB-089 step 4e: keep booking-text STOP/START in the database
- From: HQ, 2026-12-11. Needed before booking texts go live on bookfront.ca (owner will say "bookings live"). Spec `docs/specs/WEB-089-inhouse-booking.md` step 4e.

## Steps
- [x] 1. Store STOP/START (and pending replies, if the inbound handler needs them) in Supabase instead of memory. Write `supabase/migrations/0015_booking_sms_optouts.sql` (RLS on, no policies, service role only; the opt-out key = shop line + client phone) and a migration unit test like `tests/unit/migration-0013.test.ts`. Do NOT apply it; add `docs/runbooks/apply-0015.md` (pre-check, apply, RLS check, rollback) in the style of `apply-0013.md`.
- [x] 2. Use it from `lib/booking/inbound.ts` and every booking-text sender (confirmation, reminders, review): an opted-out number gets nothing. Open `/api/sms/booking` in production only when the DB store is available. Tests; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

- [x] 3. D-029 answered B (owner Tg 1937): change the review-text send window from 9 a.m.–9 p.m. to 8 a.m.–8 p.m. shop time; update its tests.

## Rules
- No deploy, no database connection. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-10 (run 132). No deploy, no database connection, 0015 not applied.

**Changed**
- New: `supabase/migrations/0015_booking_sms_optouts.sql` (`booking_sms_optouts`, `booking_sms_pending`), `docs/runbooks/apply-0015.md`, `lib/booking/sms-store.ts`, tests `lib/booking/sms-store.test.ts` and `tests/unit/migration-0015.test.ts`, ADR 0031.
- Edited: `lib/booking/{texts,inbound,reminders}.ts`, `lib/db.ts` (`dbUpsert`), `app/api/{book,m/[token],cron/reminders,sms/booking}/route.ts`, `reminders.test.ts`, `tests/unit/booking-wiring.test.ts`, `docs/04-data-model.md`, WEB-089 spec, board, status.

**Choices made**
- STOP on the shared booking number blocks every line; STOP on a shop's own number blocks that number only.
- If the opt-out check fails (for example 0015 not applied), no text is sent. The booking still saves.
- `/api/sms/booking` answers 503 on a database error, so the failure shows in Twilio's log.
- In production the route also needs `BOOKING_TEXTS_ENABLED=1` and `BOOKING_SAVE_ENABLED=true`.
- Built in the main session, without subagents or a qa-tester pass, to stay under the $2 cap.

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1185 pass), `npm run build`. Database calls are mocked; the SQL has not run on any Postgres.

**Left**
1. HQ applies 0015 (`docs/runbooks/apply-0015.md`) before `BOOKING_TEXTS_ENABLED=1`.
2. Security review (public endpoint, new tables).
3. Live test with Twilio: STOP, START, C. Shop-owned numbers need their webhook pointed at this route to record STOP here; the route checks one signed URL (`BOOKING_SMS_INBOUND_URL`).
