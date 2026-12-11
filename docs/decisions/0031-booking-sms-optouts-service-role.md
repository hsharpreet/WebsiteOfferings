# 0031: Booking-text opt-outs in Postgres, service role only
Date: 2026-12-10 · Status: accepted (request J6, WEB-089 step 4e)
Tables `booking_sms_optouts` (key: sending line + client phone) and `booking_sms_pending`; RLS on, no policies.
Service role only, through `lib/booking/sms-store.ts`: `app/api/sms/booking`, `app/api/book`, `app/api/m/[token]`, `app/api/cron/reminders`.
STOP on the shared number blocks every line; STOP on a shop's own number blocks that number only.
If the opt-out check fails, nothing is sent.
