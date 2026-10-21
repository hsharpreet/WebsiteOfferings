-- 0002_leads.sql
-- Lead-generation and call-tracker tables.
-- These are Harry's internal tools; no RLS needed (service-role only).
-- Apply after 0001_init.sql.

-- ── Scraped business leads ─────────────────────────────────────────────────

create table leads (
  id uuid primary key default gen_random_uuid(),

  -- Business info (scraped from Google Places)
  business_name text not null,
  category text not null,                   -- 'barbershop','salon','dental','nail','auto','other'
  address text not null,
  city text not null,
  province text not null default 'AB',
  phone text,
  website_url text,
  google_place_id text unique,              -- prevents duplicate scrapes of the same place
  google_rating numeric(2,1),
  google_review_count int,

  -- AI website analysis (Claude Haiku)
  website_score smallint check (website_score between 1 and 10),
    -- 1–4 = ideal prospects (poor/no site)
    -- 5–7 = mediocre, might benefit
    -- 8–10 = already good, low priority
  website_summary text,                     -- 1-line summary of the site
  website_has_booking boolean,
  website_mobile_ready boolean,
  website_design_age text check (website_design_age in ('modern','dated','ancient','none','unknown')),
  website_ai_reasoning text,
  scored_at timestamptz,

  -- Call-tracker state
  call_status text not null default 'not_called'
    check (call_status in (
      'not_called',
      'called_no_answer',
      'left_voicemail',
      'called_not_interested',
      'called_follow_up',
      'demo_booked',
      'signed_up',
      'do_not_call'
    )),
  assigned_to text,                         -- 'harry', 'spouse name', etc.
  last_called_at timestamptz,
  next_follow_up_at timestamptz,
  notes text,

  scraped_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on leads (city, category);
create index on leads (call_status);
create index on leads (website_score);
create index on leads (next_follow_up_at) where next_follow_up_at is not null;

-- Auto-update updated_at
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger leads_updated_at
  before update on leads
  for each row execute function set_updated_at();

-- ── Call log (every call attempt recorded) ────────────────────────────────

create table call_log (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,

  called_by text not null,                  -- 'harry', 'spouse name'
  outcome text not null check (outcome in (
    'no_answer', 'voicemail', 'not_interested',
    'follow_up', 'demo_booked', 'signed_up'
  )),
  notes text,
  called_at timestamptz not null default now()
);

create index on call_log (lead_id);
create index on call_log (called_at desc);

-- ── No RLS on these tables: admin/service-role only access ───────────────
-- When the admin portal is built (WEB-009), add auth checks at the API layer.
-- These tables never touch the public-facing site.
