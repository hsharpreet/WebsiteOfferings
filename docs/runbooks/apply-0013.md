# Apply migration 0013 (bookings table)

For HQ. Run from the repo root in Git Bash with `SUPABASE_DB_URL` set. Never paste the URL into a file or chat.
Applying it changes nothing for visitors: no code reads the table yet.

## 1. Pre-check

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -c "select to_regclass('public.bookings') as bookings_table;"
```

Expected: empty (null). If it says `bookings`, **stop**: the migration skips an existing table, even one with a different shape.

## 2. Apply

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 --single-transaction -f supabase/migrations/0013_inhouse_booking.sql
```

## 3. Check RLS

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
select relrowsecurity as rls_on from pg_class where oid = 'public.bookings'::regclass;
select count(*) as policies from pg_policies where schemaname = 'public' and tablename = 'bookings';
select has_table_privilege('anon', 'public.bookings', 'select') as anon_can_read,
       has_table_privilege('authenticated', 'public.bookings', 'select') as user_can_read;
SQL
```

Expected: `rls_on = t`, `policies = 0`, both `can_read = f`.

## 4. Double-booking check (two inserts, the second must fail)

No `ON_ERROR_STOP` here, because an error is the pass. Everything is rolled back.

```bash
psql "$SUPABASE_DB_URL" <<'SQL'
begin;
-- 10:00, 45 min + 15 min buffer
insert into bookings (token, slug, service_id, staff_id, booking_date, start_min, duration_min, buffer_min, client_name, client_phone)
values ('check-0013-a', 'check-0013', 'cut', 'sam', '2027-01-15', 600, 45, 15, 'Check One', '+15875550100');
-- 10:45, inside the first booking's buffer: must be refused
insert into bookings (token, slug, service_id, staff_id, booking_date, start_min, duration_min, buffer_min, client_name, client_phone)
values ('check-0013-b', 'check-0013', 'cut', 'sam', '2027-01-15', 645, 45, 15, 'Check Two', '+15875550101');
rollback;
SQL
```

Expected: `INSERT 0 1`, then `ERROR: conflicting key value violates exclusion constraint "bookings_no_overlap"`, then `ROLLBACK`.

## 5. Rollback (only if the table is empty)

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
begin;
lock table bookings in access exclusive mode;
do $$
begin
  if exists (select 1 from bookings) then
    raise exception 'bookings has rows: not dropping';
  end if;
end $$;
drop table bookings;
commit;
SQL
```

`btree_gist` stays: migration 0001 uses it too.

## Notes for the Supabase repository (next step)

- Map `date` to `booking_date`, and `name`/`phone`/`email` to `client_*`. Set `timezone` from the site config. Never write `during`.
- `smsConsent` is `sms_consent` (given), `sms_consent_at`, `sms_consent_version`, `sms_consent_locale`.
- Error `23P01` means the slot is taken (`conflict`). Error `23505` on `bookings_slug_key_unique` means a double tap: return `findByKey`.
- Set `updated_at` on every change; there is no trigger. A reschedule also clears `reminders_sent`.
