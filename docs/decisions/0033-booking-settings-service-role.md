# 0033 Booking settings: JSON per shop, service role only

Date: 2026-12-15 · WEB-089 step 6a

- One row per shop in `booking_settings` (migration 0017, not applied): shops live in site config, so no foreign keys.
- RLS on with no policies; read and written only on the server, through `lib/booking/settings-store.ts`.
- Call sites: `/api/admin/booking/[shop]/settings` (owner cookie), `/book/<shop>`, `/api/book`, `/m/<token>`, `/api/m/[token]`, `/api/sms/booking`, `/api/cron/reminders`.
- Until 0017 is applied, shops use their site config and saving answers 503.
