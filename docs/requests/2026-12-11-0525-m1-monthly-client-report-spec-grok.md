# M1 · WEB-147 monthly results report for client shops: write the spec (docs only)
- From: owner Tg 1939 (2026-12-10): "if I land a customer and they are using our services for a month, we can let them know: how many SMSs were sent, how many times the website was visited from unique IP addresses, how many bookings they received, if AI receptionist how many minutes were used, how many bookings it confirmed and brought in business for them."

## Steps
- [ ] 1. Write `docs/specs/WEB-147-monthly-client-report.md`: user story, what each number means and where it comes from in THIS repo (read the code: booking texts in `lib/booking/`, bookings table from `supabase/migrations/0013_inhouse_booking.sql`, lead/info texts, Retell call data in `lib/ai-concurrency/` and `app/api/retell/`), what is missing (e.g. a privacy-friendly per-shop unique-visitor counter: no raw IPs stored, hash with a daily salt), the report format (email on the 1st, EN/FR), privacy notes, and 6–8 small build steps under `## Steps` as checkboxes. Keep it plain and short.
- [ ] 2. Add a one-line pointer to the spec on card WEB-147 in `docs/BOARD.md`. Tick; `## Result`.

## Rules
- Docs only: do not change any code, tests or config. No deploy.
