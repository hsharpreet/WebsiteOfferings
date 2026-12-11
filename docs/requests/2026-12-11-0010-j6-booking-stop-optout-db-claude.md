# J6 · WEB-089 step 4e: keep booking-text STOP/START in the database
- From: HQ, 2026-12-11. Needed before booking texts go live on bookfront.ca (owner will say "bookings live"). Spec `docs/specs/WEB-089-inhouse-booking.md` step 4e.

## Steps
- [ ] 1. Store STOP/START (and pending replies, if the inbound handler needs them) in Supabase instead of memory. Write `supabase/migrations/0015_booking_sms_optouts.sql` (RLS on, no policies, service role only; the opt-out key = shop line + client phone) and a migration unit test like `tests/unit/migration-0013.test.ts`. Do NOT apply it; add `docs/runbooks/apply-0015.md` (pre-check, apply, RLS check, rollback) in the style of `apply-0013.md`.
- [ ] 2. Use it from `lib/booking/inbound.ts` and every booking-text sender (confirmation, reminders, review): an opted-out number gets nothing. Open `/api/sms/booking` in production only when the DB store is available. Tests; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

- [ ] 3. D-029 answered B (owner Tg 1937): change the review-text send window from 9 a.m.–9 p.m. to 8 a.m.–8 p.m. shop time; update its tests.

## Rules
- No deploy, no database connection. Stop and write Result if near the $2 cap.
