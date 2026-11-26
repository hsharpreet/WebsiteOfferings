-- 0012: one row per Cal.com booking event we have texted about (run 45). event_key = "<booked|rescheduled|cancelled>:<booking uid>",
-- so a duplicate webhook delivery can never send a second text. Service-role only (RLS on, no policies).
create table if not exists calcom_text_events (
  event_key text primary key,
  booking_uid text not null,
  trigger_event text not null,
  status text not null default 'pending',  -- pending | sent | no_phone | opted_out
  created_at timestamptz not null default now()
);
alter table calcom_text_events enable row level security;
