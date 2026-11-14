-- 0003_signups_and_demo_shop.sql
-- Records we keep ourselves: paid sign-ups, the build details a customer sends after paying,
-- and bookings made in the Bookfront demo shop with their text log.
-- Every table has RLS on and NO policies: only server routes with the service-role key can read
-- or write them. Nothing here is reachable with the public anon key.
-- Independent of 0001/0002 (the tenant schema), which are applied with WEB-010.

create extension if not exists pgcrypto;

-- One row per paid Stripe checkout (written by the Stripe webhook).
create table if not exists signups (
  id uuid primary key default gen_random_uuid(),
  stripe_session text not null unique,
  mode text not null check (mode in ('live','test')),
  business_name text not null default '',
  email text not null default '',
  record jsonb not null,
  created_at timestamptz not null default now()
);

-- The team, hours and services a customer sends from /onboarding.
create table if not exists onboarding_details (
  id uuid primary key default gen_random_uuid(),
  stripe_session text,
  business_name text not null,
  email text not null,
  details jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists onboarding_details_email_idx on onboarding_details (lower(email));

-- A call booked in the demo shop. `token` is the secret in the manage link we text.
create table if not exists demo_bookings (
  id uuid primary key default gen_random_uuid(),
  token text not null unique default encode(gen_random_bytes(10), 'hex'),
  name text not null,
  phone text not null,                       -- E.164, Canada/US only
  email text not null,
  sms_consent boolean not null default false,
  sms_consent_at timestamptz,
  starts_at timestamptz not null,
  status text not null default 'booked' check (status in ('booked','confirmed','cancelled')),
  cal_uid text,                              -- the matching Cal.com booking, when one was made
  reminders_sent text[] not null default '{}',
  previews_sent int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists demo_bookings_due_idx on demo_bookings (starts_at) where status <> 'cancelled';
create index if not exists demo_bookings_phone_idx on demo_bookings (phone, created_at);

-- Every text we send or try to send, so cost and delivery can be checked.
create table if not exists sms_log (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references demo_bookings(id) on delete set null,
  kind text not null,
  to_phone text not null,
  body text not null,
  twilio_sid text,
  ok boolean not null,
  error text,
  created_at timestamptz not null default now()
);
create index if not exists sms_log_created_idx on sms_log (created_at);

alter table signups enable row level security;
alter table onboarding_details enable row level security;
alter table demo_bookings enable row level security;
alter table sms_log enable row level security;
