-- 0006_short_links_voipms.sql
-- WEB-044 short links (bookfront.ca/b/<code>), WEB-043 VoIP.ms text opt-outs and provider log,
-- WEB-042 click-to-call attempts. RLS on, NO policies: only server routes with the service-role
-- key can read or write (listed in docs/04-data-model.md).

create table if not exists short_links (
  code text primary key check (code ~ '^[a-z0-9]{4,12}$'),
  url text not null,
  expires_at timestamptz not null,
  clicks integer not null default 0,
  last_clicked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists short_links_expires_idx on short_links (expires_at);

-- The short link a booking's texts use.
alter table demo_bookings add column if not exists short_code text;

-- Which sender handled a text ('twilio' or 'voipms'); the provider's message id stays in twilio_sid.
alter table sms_log add column if not exists provider text not null default 'twilio';

-- People who replied STOP to the VoIP.ms number. Never texted again until they reply START.
create table if not exists sms_optouts (
  phone text primary key,            -- E.164
  created_at timestamptz not null default now()
);

-- One row per press of the Call button on /leads.
create table if not exists call_attempts (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references call_list(id) on delete set null,
  phone text not null,
  created_at timestamptz not null default now()
);
create index if not exists call_attempts_lead_idx on call_attempts (lead_id, created_at desc);

alter table short_links enable row level security;
alter table sms_optouts enable row level security;
alter table call_attempts enable row level security;
