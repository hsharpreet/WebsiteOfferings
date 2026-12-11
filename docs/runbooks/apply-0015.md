# Apply migration 0015 (booking text STOP/START)

For HQ. Run from the repo root in Git Bash with `SUPABASE_DB_URL` set. Never paste the URL into a file or chat.
Apply it **before** setting `BOOKING_TEXTS_ENABLED=1`. Without these tables no booking text is sent and `/api/sms/booking` answers 503.

## 1. Pre-check

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -c "select to_regclass('public.booking_sms_optouts') as optouts, to_regclass('public.booking_sms_pending') as pending;"
```

Expected: both empty (null). If either has a name, **stop**: the migration skips an existing table, even one with a different shape.

## 2. Apply

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 --single-transaction -f supabase/migrations/0015_booking_sms_optouts.sql
```

## 3. Check RLS

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
select relname, relrowsecurity as rls_on from pg_class
 where oid in ('public.booking_sms_optouts'::regclass, 'public.booking_sms_pending'::regclass);
select count(*) as policies from pg_policies
 where schemaname = 'public' and tablename in ('booking_sms_optouts', 'booking_sms_pending');
select t, has_table_privilege('anon', t, 'select') as anon_can_read,
       has_table_privilege('authenticated', t, 'select') as user_can_read
  from unnest(array['public.booking_sms_optouts', 'public.booking_sms_pending']) as t;
SQL
```

Expected: `rls_on = t` twice, `policies = 0`, every `can_read = f`.

## 4. Rollback (only if no one has opted out)

Dropping a table with rows would let people who replied STOP be texted again.
Set `BOOKING_TEXTS_ENABLED=0` first.

```bash
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 <<'SQL'
begin;
lock table booking_sms_optouts in access exclusive mode;
do $$
begin
  if exists (select 1 from booking_sms_optouts) then
    raise exception 'booking_sms_optouts has rows: not dropping';
  end if;
end $$;
drop table booking_sms_optouts;
drop table booking_sms_pending;
commit;
SQL
```
