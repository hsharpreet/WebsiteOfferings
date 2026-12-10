# J5 · WEB-138 step 3: send the after-visit review text
- From: owner Tg 1923 (2026-12-10): "post appointment, will it send the SMS automatically?" Spec `docs/specs/WEB-138-review-text.md` (D-028 = A). Template exists (J1, `buildBookingText("review", …)`), per-shop `googleReviewUrl` exists (J2), real bookings in Supabase (B1–B3, `getBookingRepo()`).

## Steps
- [ ] 1. In the reminders run (`lib/booking/reminders.ts` + `app/api/cron/reminders`): send the `review` text once per booking, about 2 hours after the appointment ends (start + duration), only if: SMS consent given, status not cancelled, the shop has a `googleReviewUrl`, inside the same quiet hours as reminders (if quiet hours apply, wait for the next allowed time, give up after 24 h). Record it in `reminders_sent` (add `"review"` to the allowed kinds; if the DB column/check needs a change, write `supabase/migrations/0015_review_sent.sql` and say so in Result — do NOT apply it).
- [ ] 2. Tests (fake clock + fake sender): sent once at end+2h, never for cancelled, never without consent or link, not twice. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy, no database connection. Stop and write Result if near the $2 cap.
