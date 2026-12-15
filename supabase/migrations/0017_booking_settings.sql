-- 0017_booking_settings.sql (WEB-089 step 6a). NOT APPLIED.
-- One row per shop: hours, staff, services, closed dates, grid, accent and phone as JSON.
-- Shape: ShopSettings in lib/booking/settings.ts. A new table only; no live table changes.

create table if not exists booking_settings (
  slug text primary key,
  settings jsonb not null,
  updated_at timestamptz not null default now(),
  constraint booking_settings_object_check check (jsonb_typeof(settings) = 'object')
);

-- Server only (service role). RLS on with no policies, and no table grants for browser roles.
alter table booking_settings enable row level security;
revoke all on table booking_settings from anon, authenticated;
