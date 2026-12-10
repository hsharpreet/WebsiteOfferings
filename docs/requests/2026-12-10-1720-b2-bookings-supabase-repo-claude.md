# B2 · WEB-089 step 4b: Supabase booking repository
- From: owner Tg 1892 (point 4). Run after B1. Spec step 4.

## Steps
- [x] 1. `lib/booking/repo-supabase.ts`: implement `BookingRepo` (from `lib/booking/save.ts`) on the B1 `bookings` table with the server Supabase client (service role, server only). Map the exclusion-constraint error (Postgres 23P01) and the unique key to `{ ok:false, reason:"conflict" }` / duplicate. `busyFor` reads the shop's non-cancelled rows for that date, buffer included.
- [x] 2. Unit tests with a mocked Supabase client (row mapping, conflict mapping, cancelled ignored, markRemindersSent). `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. Tick; `## Result`.

## Rules
- No route changes (that is B3), no database connection, no deploy. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-10 (run 128, Claude).

**Changed**
- `lib/booking/repo-supabase.ts` (new): `createSupabaseRepo({ timezoneFor })`, built on the existing `lib/db.ts` service-role client. No new dependency.
- `lib/booking/repo-supabase.test.ts` (new): mocked client tests.
- `lib/booking/save.ts`: `InsertResult` has an optional `duplicate`, passed through by `saveBooking`.

**Choices made**
- Overlap (23P01) or a taken idempotency key: if a booking with that key exists, return it as a duplicate (a double tap must not see "slot taken"); otherwise `conflict`.
- Other database errors are thrown, so an outage never reads as "slot taken".
- `timezoneFor(slug)` is required, because the table's overlap range depends on the shop's zone.
- Done in the main session without subagents or a separate qa-tester pass, to stay under the $2 cap.

**Checked:** `npx tsc --noEmit` and `npm run lint` clean; `npx vitest run` 1160 passed. Never run against a real database.

**Left**
- Apply migration 0013 (`docs/runbooks/apply-0013.md`).
- B3: routes use this repo and handle a thrown database error. Add them to the service-role call-site lists (`lib/db.ts` comment, `docs/04-data-model.md`).
- Real-Postgres test: two inserts at once, one wins.
- `markRemindersSent` reads then writes, so two reminder runs at the same moment could both send. Keep one cron run at a time.
