# B2 · WEB-089 step 4b: Supabase booking repository
- From: owner Tg 1892 (point 4). Run after B1. Spec step 4.

## Steps
- [ ] 1. `lib/booking/repo-supabase.ts`: implement `BookingRepo` (from `lib/booking/save.ts`) on the B1 `bookings` table with the server Supabase client (service role, server only). Map the exclusion-constraint error (Postgres 23P01) and the unique key to `{ ok:false, reason:"conflict" }` / duplicate. `busyFor` reads the shop's non-cancelled rows for that date, buffer included.
- [ ] 2. Unit tests with a mocked Supabase client (row mapping, conflict mapping, cancelled ignored, markRemindersSent). `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. Tick; `## Result`.

## Rules
- No route changes (that is B3), no database connection, no deploy. Stop and write Result if near the $2 cap.
