-- 0016_lead_emails.sql (WEB-146)
-- One row per info email sent from /leads: who, what they were interested in, when, and how it went.
-- Additive. RLS on, NO policies: only server routes with the service-role key can read or write.
-- The lead_emails_on switch needs no seed row: a missing row means On.

create table if not exists lead_emails (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references call_list (id) on delete cascade,
  email text not null,
  interests text[] not null,
  sent_at timestamptz not null default now(),
  result text not null check (result in ('sending', 'sent', 'failed'))
);

create index if not exists lead_emails_email_sent_at on lead_emails (email, sent_at desc);

alter table lead_emails enable row level security;
revoke all on lead_emails from anon, authenticated;
