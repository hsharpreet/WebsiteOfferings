# B3 · WEB-089 step 4c: use the real repository in production
- From: owner Tg 1892 (point 4). Run after B2 and after HQ has applied 0013.

## Steps
- [ ] 1. One `getBookingRepo()` that returns the Supabase repo when `BOOKING_SAVE_ENABLED === "true"` and Supabase env is set, else the dev in-memory repo. Use it in `/api/book`, `/api/m/[token]`, `/api/cron/reminders`, and the `/book/<shop>` busy-time read. Remove the "production → 503" guards ONLY where the real repo is in use (still 503 when the flag is off). SMS store: keep sent texts idempotent (do not resend the same kind for the same booking) using `reminders_sent`/a sent-log the repo provides.
- [ ] 2. Tests: flag off → 503 as today; flag on + repo → saves and sends confirmation via the (fake) sender; reminders run uses the repo in production. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- Do not change `BOOKING_TEXTS_ENABLED` logic or the 855 number. No deploy. Stop and write Result if near the $2 cap.
