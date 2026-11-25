-- 0007_demo_appointment_type.sql
-- WEB-061. A demo booking is either the 15-minute call (Twilio) or a 30-minute sample (VoIP.ms).
-- Additive only. Existing rows become call_15 / en via the defaults.
-- RLS is already on for demo_bookings (0003). No new table, no new policy.

alter table demo_bookings add column if not exists appointment_type text not null default 'call_15';
alter table demo_bookings add column if not exists locale text not null default 'en';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'demo_bookings_appointment_type_check') then
    alter table demo_bookings
      add constraint demo_bookings_appointment_type_check
      check (appointment_type in ('call_15', 'appt_30'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'demo_bookings_locale_check') then
    alter table demo_bookings
      add constraint demo_bookings_locale_check
      check (locale in ('en', 'fr', 'es'));
  end if;
end $$;
