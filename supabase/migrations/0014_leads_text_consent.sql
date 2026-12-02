-- 0014_leads_text_consent.sql (WEB-110)
-- Verbal yes on a sales call, then one info text from the VoIP.ms number.
-- Additive and nullable. call_list already has RLS on and no policies (service role only).
-- 0013 stays free for the in-house booking migration (WEB-089 step 4).
-- Apply this before deploying the build that selects these columns.

alter table call_list add column if not exists consent_text_at timestamptz;
alter table call_list add column if not exists consent_note text;
alter table call_list add column if not exists info_text_sent_at timestamptz;
