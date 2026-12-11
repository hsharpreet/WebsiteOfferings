# F1 · Security fixes H1 + M1 + L3 (booking texts) from the 11 Dec review
- From: HQ, 2026-12-11. Review: `docs/reviews/2026-12-11-security-booking-email.md`. H1 must be fixed before booking texts go live.

## Steps
- [x] 1. H1: limit texts per booking and per destination number. Moves via `/api/m/[token]`: at most 3 per token per 24 h (429 after, booking unchanged). Around the booking sender: a daily cap per destination phone (e.g. 6 texts/24 h, reminders included) so no single number can be flooded. Prefer a stored count (survives restart) if it fits without a new migration; if a migration is needed, write `0017_*` + runbook, do not apply, and keep an in-memory cap meanwhile. Tests: 4th move refused; 7th text to one number not sent; normal flow (confirm + 2 reminders + review) still sends.
- [x] 2. M1: only use the client's first name in texts if it matches `/^[\p{L}'’-]{1,30}$/u`; otherwise greet without a name. L3: a JSON body that is not an object → 400 on `/api/book` and `/api/m/[token]`. Tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy. Keep text wording unchanged except the no-name greeting. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-11. H1, M1 and L3 fixed. Not deployed.

**Changed**
- `lib/booking/sms-cap.ts` (new): 6 texts per destination number per 24 h, 3 moves per booking per 24 h.
- `lib/booking/manage.ts`, `app/api/m/[token]/route.ts`: the 4th move gets a 429 and the booking is unchanged.
- `app/api/book/route.ts`, `app/api/m/[token]/route.ts`, `app/api/cron/reminders/route.ts`: all booking texts go through the capped sender.
- `lib/booking/texts.ts`: review text uses the first name only if it is a plain name.
- Both public routes: a body that is not an object gets a 400.
- `lib/db.ts`: comment only.
- Tests: `lib/booking/sms-cap.test.ts` (new), `lib/booking/manage.test.ts`, `tests/unit/book-route.test.ts`.

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1227 pass), `npm run build`.

**Choices made**
- No migration: counts are stored in the existing `app_settings` table (0009) under hashed keys, so they survive a restart. If the database fails, the in-memory count still applies.
- A text over the cap is dropped, not sent later. The booking, move or cancel still happens.
- Failed send attempts count toward the cap.
- The manage page shows its existing general error on the 4th move (no new wording).

**Left**
- Not tried against a real database or Twilio. On TEST, check that `cap_` rows appear in `app_settings` after a booking and a move.
- No separate qa-tester or security-reviewer pass (budget).
- M2–M4, L1, L2, L4, L5 are still open (WEB-151).
