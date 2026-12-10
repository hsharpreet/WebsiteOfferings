# 0030 · Booking routes use the service-role key (2026-12-10, WEB-089 step 4c)

- `bookings` (0013) has RLS on with no policies, so only the server can reach it.
- New call sites, all through `lib/booking/get-repo.ts`: `/api/book`, `/api/m/[token]`, `/m/[token]`,
  `/book/[slug]` (busy start/end only) and `/api/cron/reminders`.
- Manage routes look rows up by the unguessable token; the booking page never receives client details.
- Database is used only when `BOOKING_SAVE_ENABLED=true` and the Supabase env is set; production without both answers 503.
