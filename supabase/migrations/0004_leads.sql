-- 0004_leads.sql  (table `call_list`; the older, unused `leads` table from 0002 is left alone)
-- Businesses to phone, found by lib/leads/run.ts (Google Places + a look at their website),
-- with the caller's status and notes. Internal only: RLS on and NO policies, so only server
-- routes with the service-role key (behind the /leads password) can read or write.
-- Google's terms allow keeping a place ID; other listing details should be refreshed or
-- removed after 30 days if the lead is not being worked (see docs/20-leads.md).

create table if not exists call_list (
  id uuid primary key default gen_random_uuid(),
  place_id text not null unique,
  name text not null,
  category text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  website text not null default '',
  maps_url text not null default '',
  rating numeric(2,1),
  review_count integer,
  site_verdict text not null default 'none' check (site_verdict in ('none','social_only','broken','outdated','basic','modern')),
  site_summary text not null default '',
  site_platform text not null default '',
  site_year integer,
  site_report jsonb not null default '{}'::jsonb,
  pointers text[] not null default '{}',
  opening_line text not null default '',
  score integer not null default 0,
  status text not null default 'new' check (status in ('new','no_answer','call_back','interested','not_interested','do_not_call','customer')),
  notes text not null default '',
  follow_up date,
  last_called_at timestamptz,
  batch_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists call_list_status_score_idx on call_list (status, score desc);
create index if not exists call_list_batch_idx on call_list (batch_date desc);

alter table call_list enable row level security;
