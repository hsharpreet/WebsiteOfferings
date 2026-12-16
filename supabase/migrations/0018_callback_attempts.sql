-- 0018_callback_attempts.sql
-- WEB-132 call-back demo. DRAFT: do not apply to the live database until the owner says yes.
-- One row per inbound call we acted on, so a resent webhook cannot place a second call.
-- Bookfront's own line, not a shop tenant, so no tenant_id.
-- RLS on, NO policies: only the service-role key (app/api/retell/events) can read or write.
-- Rows are kept 7 days; lib/callback/store.ts deletes older ones when a new row is written.

create table if not exists callback_attempts (
  inbound_call_id text primary key,
  to_e164 text not null check (to_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  from_e164 text not null check (from_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  decided_at timestamptz not null default now(),
  outbound_call_id text,
  outcome text not null check (outcome in ('placed', 'skipped', 'error'))
);

alter table callback_attempts enable row level security;

revoke all on table callback_attempts from public;
revoke all on table callback_attempts from anon;
revoke all on table callback_attempts from authenticated;
grant select, insert, update, delete on table callback_attempts to service_role;
