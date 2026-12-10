# B3 · WEB-089 step 4c: use the real repository in production
- From: owner Tg 1892 (point 4). Run after B2 and after HQ has applied 0013.

## Steps
- [x] 1. One `getBookingRepo()` that returns the Supabase repo when `BOOKING_SAVE_ENABLED === "true"` and Supabase env is set, else the dev in-memory repo. Use it in `/api/book`, `/api/m/[token]`, `/api/cron/reminders`, and the `/book/<shop>` busy-time read. Remove the "production → 503" guards ONLY where the real repo is in use (still 503 when the flag is off). SMS store: keep sent texts idempotent (do not resend the same kind for the same booking) using `reminders_sent`/a sent-log the repo provides.
- [x] 2. Tests: flag off → 503 as today; flag on + repo → saves and sends confirmation via the (fake) sender; reminders run uses the repo in production. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- Do not change `BOOKING_TEXTS_ENABLED` logic or the 855 number. No deploy. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-10 (run 129). No deploy.

**Changed**
- New `lib/booking/get-repo.ts`: `getBookingRepo()`, `bookingRepoAvailable()`, `readShopBusy()`.
- `app/api/book`, `app/api/m/[token]`, `app/api/cron/reminders` use it. 503 when the flag is off, or in production without Supabase env.
- `app/m/[token]/page.tsx` too (not listed, but the link in the confirmation text would be dead without it).
- `app/book/[slug]/page.tsx` reads busy times on each request; `EmbedBooking.tsx` hides them (`mergeBusy` in `availability.ts`).
- No repeat texts: reminders use `reminders_sent`; a double-tap booking sends one confirmation; a "move" to the time already held now sends nothing (`manage.ts`). Cancel was already safe on repeat.
- ADR 0030, `docs/04-data-model.md`, `.env.example`, spec steps; tests in `tests/unit/booking-wiring.test.ts` and `book-route.test.ts`.

**Checked:** `npx vitest run` 1165 passed, `npx tsc --noEmit`, `npm run lint`, `npm run build`.

**Not checked:** nothing ran against a real database or real Twilio, and no browser check. Whether 0013 is applied was not verified. No qa-tester or security-reviewer subagent (kept under the $2 cap).

**Left**
- HQ: confirm 0013 is applied, set `BOOKING_SAVE_ENABLED=true` on TEST, make one booking, then move and cancel it.
- Before turning booking texts on: STOP opt-outs are still held in memory (lost on restart) and `/api/sms/booking` is still 503 in production, so replies such as "C" do nothing (spec step 4e).
- Security review is due (public endpoints now reach the database). `/book/<shop>` makes 14 small queries per view with no rate limit.
- If a slot is taken while someone is on the page, it stays listed until they reload.
