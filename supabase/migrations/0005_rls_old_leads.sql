-- 0005: turn on row-level security for the two old lead tables from 0002 (leads, call_log).
-- Supabase's security advisor flagged them (rls_disabled_in_public, 2026-11-14): with RLS off,
-- anyone holding the public anon key could read and change them. Both were empty and unused
-- (the call list lives in call_list since 0004). RLS on with no policies = service role only.
alter table leads enable row level security;
alter table call_log enable row level security;
