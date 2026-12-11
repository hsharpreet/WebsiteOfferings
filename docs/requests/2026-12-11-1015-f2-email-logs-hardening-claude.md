# F2 · Security fixes M3 + M4 + L2 + L4 + L5 from the 11 Dec review
- From: HQ, 2026-12-11. Review: `docs/reviews/2026-12-11-security-booking-email.md`.

## Steps
- [x] 1. M3: before a lead email sends, refuse if that email address appears on any lead marked do-not-call (via `lead_emails` rows), and the `confirm` override must not bypass it. L2: daily cap of 100 lead emails, and block a double click (same lead + address within 60 s). Tests.
- [x] 2. M4: never log raw database / Resend / Twilio error bodies; log status + code, or pass through `scrubText` (`lib/observability/scrub.ts`). L4: rate-limit GET `/api/m/[token]` like POST. L5: the reminder run loads only bookings dated from 2 days ago onward. Tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

- [x] 3. Housekeeping from F1: the rate-cap counts stored as `cap_` rows in `app_settings` must not grow forever: delete rows older than 2 days when the reminders run (or on write). Test.

## Rules
- No deploy, no migration applied. Stop and write Result if near the $2 cap.

## Result (2026-12-11, Claude, card WEB-152)

**Changed**
- M3: `/api/leads/email` refuses an address that was ever emailed for a lead now marked do-not-call; `confirm` does not bypass it.
- L2: 100 emails per rolling 24 h; same lead + address blocked for 60 s, including two clicks at once. New messages in `components/leads/LeadEmail.tsx`.
- M4: `lib/db.ts` errors now show status + code only (raw reply is hidden from logs). `lib/email.ts`, `lib/sms.ts`, `lib/booking/texts.ts` no longer log Resend, Twilio or VoIP.ms message bodies.
- L4: GET `/api/m/[token]` allows 20 views per hour per IP, counted apart from moves.
- L5: `listActive(fromDate)` in `lib/booking/{save,repo-supabase,reminders}.ts`; the reminder run loads from 2 days ago.
- Step 3: `pruneCapRows` (`lib/booking/sms-cap.ts`), run by `/api/cron/reminders`, deletes limit counts older than 2 days.
- Tests: `tests/unit/lead-email.test.ts` (new cases), `tests/unit/security-f2.test.ts` (new).

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1237 pass), `npm run build`. All with mocks: no real database, email or text. Not seen in a browser.

**Choices and limits**
- Done in the main session, no subagents, to stay inside the $2 cap. No separate qa-tester or security re-check.
- M3 only knows addresses already in `lead_emails`. Someone who replies STOP must still be marked "Do not call again" by hand.
- Two different leads sent at the same moment could go slightly over the 100 cap.
- Old limit counts are only deleted while the reminders cron is running.

**Left:** M2 and L1 (WEB-151). No deploy, no migration.
