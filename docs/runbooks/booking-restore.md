# Booking: check it, turn it off, restore it (WEB-089 step 8)

## Check the self-test
Open `https://<site>/api/health/booking`. It reads only.
- `ok` / `ok`: working. `ok` / `switched_off`: off on purpose.
- `degraded` / `no_slots`: no free time for the demo shop. Check its hours, closed dates and staff.
- `down` (HTTP 503): `no_database`, `settings_read_failed`, `bookings_read_failed`, `timeout` (check Supabase and its env vars); `demo_shop_missing`, `grid_failed` (code or config fault).

Alerts: set `BOOKING_ALERTS_ENABLED=1`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ALERT_CHAT_ID`. The check runs from the reminders cron (every 5 min) and whenever the address is opened. One message an hour per reason. If the whole server is down nothing is sent: only an outside uptime ping covers that.

## Turn in-house booking off
In Coolify, set the variable and restart the app (no code deploy):
- One shop: `BOOKING_INHOUSE_OFF=royal-fades` (several: separate with commas).
- Every shop: `BOOKING_INHOUSE_OFF=all`.

`/book/<shop>` then shows "Call us to book", the shop's phone number and its `bookingUrl` (Cal.com) if it has one. New bookings are refused. Existing manage links can still move or cancel, and reminders still go out. To turn booking back on, empty the variable and restart.

To stop all saving, including moves and cancels, set `BOOKING_SAVE_ENABLED=false`.

## Restore appointments from a Supabase backup
Restoring the whole project in place rolls back **every** table, including orders and leads. Do not do that for a booking problem.
1. Turn booking off (above).
2. In the Table Editor, export the `bookings` table as CSV, so rows newer than the backup are not lost.
3. In Supabase (Database, Backups), take the last good daily backup and load it into a **separate** new or scratch project, never over the live one.
4. From that copy, export the `bookings` rows that are missing or wrong.
5. Import those rows into the live `bookings` table. The double-booking constraint rejects overlaps: settle each one with the shop.
6. Check `/api/health/booking`, turn booking on, and make one test booking.

This restore has not been rehearsed, and the backup options depend on the Supabase plan.
