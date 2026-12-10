# B1 · WEB-089 step 4a: bookings table migration (SQL only, not applied)
- From: owner via Telegram 2026-12-10 (Tg 1892): "Let's go ahead and apply all of the points 1 to 4" — point 4 = the bookings database step, so booking texts (888) and the review text can really send. Spec: `docs/specs/WEB-089-inhouse-booking.md` step 4. Small job (owner pacing: $2 cap, one job per hour).
- Context: `lib/booking/save.ts` defines `BookingRecord` and `BookingRepo` (shop by `slug`, `staffId`/`serviceId` strings from the JSON site config, `token`, `key`, status booked/confirmed/cancelled, `remindersSent`). The old `appointments` table in `0001_init.sql` uses tenant/staff uuids and does not fit the JSON-site model. 0013 is the reserved number.

## Steps
- [x] 1. Write `supabase/migrations/0013_inhouse_booking.sql`: table `bookings` matching `BookingRecord` (slug text, staff_id text, service_id text, date, start/end as `tstzrange` or start_min/end_min + date with a generated `during` range in UTC, buffer included, client name/phone (E.164)/email, text-consent flag + consent time, token unique, idempotency `key` unique per slug, status check, reminders_sent text[], created/updated/confirmed/cancelled timestamps). Double booking impossible: `exclude using gist (slug with =, staff_id with =, during with &&) where (status <> 'cancelled')` (needs `btree_gist`). RLS on, no anon/authenticated policies (server uses the service role only). Indexes for token, (slug, date), phone. Idempotent (`if not exists`).
- [x] 2. Add `tests/unit/migration-0013.test.ts` that reads the SQL and asserts: RLS enabled, exclusion constraint present, unique token, no policy granting anon. Write `docs/runbooks/apply-0013.md`: exact apply command for HQ (`psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f ...`), a pre-check query, a rollback (`drop table bookings` only if empty), and the two-insert double-booking check SQL. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. Tick; `## Result`.

## Rules
- Do NOT apply the migration or connect to any database. No deploy. Only the migration, the test, the runbook and this file. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-10 (run 125). Not applied, no database connection, no deploy.

**Changed**
- `supabase/migrations/0013_inhouse_booking.sql`: new `bookings` table.
- `tests/unit/migration-0013.test.ts`: 5 text checks on the SQL.
- `docs/runbooks/apply-0013.md`: pre-check, apply, RLS check, double-booking check, rollback.
- This file, plus `docs/STATUS.md` and `docs/BOARD.md`.

**Checked:** `npx tsc --noEmit` and `npm run lint` clean; `npx vitest run` 1141 passed. The SQL itself has **not** run on a real Postgres; runbook steps 3 and 4 are that test.

**Choices made**
- Shops are keyed by `slug`, with no `tenant_id` (as requested). This differs from CLAUDE.md rule 2 and the step 4 text in the spec, which extends `appointments`. RLS has no policies, so only the server can read the table.
- Added a `timezone` column (default `America/Edmonton`) so `during` can be generated in UTC.
- Browser roles also have their table grants revoked.
- Done in the main session without subagents, to stay under the $2 cap (no separate qa-tester or security review).

**Left**
- HQ applies it with the runbook.
- Build `lib/booking/repo-supabase.ts` and wire it in. Until then booking texts and the review text still cannot send from real bookings.
- Security review of the table and repository before the switch is turned on.
