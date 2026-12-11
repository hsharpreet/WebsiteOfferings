-- 0015_booking_sms_optouts.sql (WEB-089 step 4e)
-- STOP/START for booking texts, plus the "reply 1 or 2" question waiting for an answer.
-- shop_line is the number the client texted (the shared booking number, or a shop's own).
-- Separate from `sms_optouts` (0006), which belongs to the sign-up number.
-- Additive and safe to run twice. How to apply: docs/runbooks/apply-0015.md

create table if not exists booking_sms_optouts (
  shop_line text not null,                   -- E.164
  client_phone text not null,                -- E.164
  opted_out_at timestamptz not null default now(),
  primary key (shop_line, client_phone),
  constraint booking_sms_optouts_line_check check (shop_line ~ '^\+1[0-9]{10}$'),
  constraint booking_sms_optouts_phone_check check (client_phone ~ '^\+1[0-9]{10}$')
);

create table if not exists booking_sms_pending (
  client_phone text primary key,             -- E.164
  options jsonb not null,                    -- the appointments offered, in reply order
  locale text not null default 'en',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  constraint booking_sms_pending_phone_check check (client_phone ~ '^\+1[0-9]{10}$')
);

-- Server only (service role). RLS on with no policies, and no table grants for browser roles.
alter table booking_sms_optouts enable row level security;
alter table booking_sms_pending enable row level security;
revoke all on table booking_sms_optouts from anon, authenticated;
revoke all on table booking_sms_pending from anon, authenticated;
