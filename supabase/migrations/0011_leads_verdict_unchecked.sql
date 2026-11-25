-- 0011: allow the site verdict 'unchecked' on call_list (WEB-073 added it in lib/leads/analyse.ts).
-- 0004 made the check inline on the column, so Postgres named it call_list_site_verdict_check.
-- Idempotent: safe to run twice.
alter table call_list drop constraint if exists call_list_site_verdict_check;
alter table call_list drop constraint if exists call_list_site_verdict_allowed;
alter table call_list add constraint call_list_site_verdict_allowed
  check (site_verdict in ('none','social_only','broken','unchecked','outdated','basic','modern'));
