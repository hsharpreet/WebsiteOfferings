-- 0013_inhouse_booking.sql (WEB-089 step 4a)
-- Bookings made on /book/<shop>. Matches BookingRecord in lib/booking/save.ts.
-- Shops, staff and services live in the JSON site config, so they are text ids here, not foreign keys.
-- The old `appointments` table (0001) is left untouched.
-- Additive and safe to run twice. How to apply: docs/runbooks/apply-0013.md

create extension if not exists btree_gist;

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  token text not null,                       -- manage link /m/<token>
  slug text not null,                        -- shop
  service_id text not null,
  staff_id text not null,                    -- a real person; "any" is resolved before saving
  booking_date date not null,                -- shop's local date
  start_min integer not null,                -- minutes after local midnight
  duration_min integer not null,
  buffer_min integer not null default 0,
  timezone text not null default 'America/Edmonton',  -- shop's IANA zone
  -- Busy time in UTC, buffer included. The end is added in UTC so a DST change cannot
  -- shrink or invert the range. Every function used here is immutable.
  during tstzrange not null generated always as (
    tstzrange(
      (booking_date + make_interval(mins => start_min)) at time zone timezone,
      ((((booking_date + make_interval(mins => start_min)) at time zone timezone) at time zone 'UTC')
        + make_interval(mins => duration_min + buffer_min)) at time zone 'UTC',
      '[)'
    )
  ) stored,
  client_name text not null,
  client_phone text not null,                -- E.164, +1XXXXXXXXXX
  client_email text not null default '',
  sms_consent boolean not null default false,
  sms_consent_at timestamptz,
  sms_consent_version text,                  -- which wording the person saw
  sms_consent_locale text,
  idempotency_key text,                      -- a double tap returns the same booking
  status text not null default 'booked',
  reminders_sent text[] not null default '{}',  -- '24h', '2h', later 'review' (WEB-138)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz,

  constraint bookings_token_unique unique (token),
  -- Rows with no key (null) never collide.
  constraint bookings_slug_key_unique unique (slug, idempotency_key),
  constraint bookings_status_check check (status in ('booked', 'confirmed', 'cancelled')),
  constraint bookings_staff_check check (staff_id <> 'any'),
  constraint bookings_time_check check (
    start_min >= 0 and start_min < 1440 and duration_min > 0 and buffer_min >= 0
  ),
  constraint bookings_phone_check check (client_phone ~ '^\+1[0-9]{10}$'),
  constraint bookings_consent_check check (
    not sms_consent or (sms_consent_at is not null and sms_consent_version is not null)
  ),
  -- Double booking is impossible: one person cannot hold two overlapping active bookings.
  constraint bookings_no_overlap exclude using gist (
    slug with =,
    staff_id with =,
    during with &&
  ) where (status <> 'cancelled')
);

-- token lookups use the index behind bookings_token_unique.
create index if not exists bookings_slug_date_idx on bookings (slug, booking_date);
create index if not exists bookings_phone_idx on bookings (client_phone);

-- Server only (service role). RLS on with no policies, and no table grants for browser roles.
alter table bookings enable row level security;
revoke all on table bookings from anon, authenticated;
