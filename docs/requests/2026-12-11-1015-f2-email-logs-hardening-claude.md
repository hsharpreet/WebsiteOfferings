# F2 · Security fixes M3 + M4 + L2 + L4 + L5 from the 11 Dec review
- From: HQ, 2026-12-11. Review: `docs/reviews/2026-12-11-security-booking-email.md`.

## Steps
- [ ] 1. M3: before a lead email sends, refuse if that email address appears on any lead marked do-not-call (via `lead_emails` rows), and the `confirm` override must not bypass it. L2: daily cap of 100 lead emails, and block a double click (same lead + address within 60 s). Tests.
- [ ] 2. M4: never log raw database / Resend / Twilio error bodies; log status + code, or pass through `scrubText` (`lib/observability/scrub.ts`). L4: rate-limit GET `/api/m/[token]` like POST. L5: the reminder run loads only bookings dated from 2 days ago onward. Tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

- [ ] 3. Housekeeping from F1: the rate-cap counts stored as `cap_` rows in `app_settings` must not grow forever: delete rows older than 2 days when the reminders run (or on write). Test.

## Rules
- No deploy, no migration applied. Stop and write Result if near the $2 cap.
