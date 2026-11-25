-- 0009_app_settings.sql
-- WEB-066: a tiny key/value store for switches that are not environment variables.
-- RLS on, NO policies: only server routes with the service-role key can read or write
-- (listed in docs/04-data-model.md). Additive. Does not change existing tables.
--
-- leads_daily_paused = false means the weekday call-list job still runs.
-- The cron treats a missing table as not paused, so the app can ship before this migration.

create table if not exists app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now(),
  updated_by text
);

alter table app_settings enable row level security;

insert into app_settings (key, value)
values ('leads_daily_paused', 'false'::jsonb)
on conflict (key) do nothing;
