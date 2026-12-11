# J5 · WEB-138 step 3: send the after-visit review text
- From: owner Tg 1923 (2026-12-10): "post appointment, will it send the SMS automatically?" Spec `docs/specs/WEB-138-review-text.md` (D-028 = A). Template exists (J1, `buildBookingText("review", …)`), per-shop `googleReviewUrl` exists (J2), real bookings in Supabase (B1–B3, `getBookingRepo()`).

## Steps
- [x] 1. In the reminders run (`lib/booking/reminders.ts` + `app/api/cron/reminders`): send the `review` text once per booking, about 2 hours after the appointment ends (start + duration), only if: SMS consent given, status not cancelled, the shop has a `googleReviewUrl`, inside the same quiet hours as reminders (if quiet hours apply, wait for the next allowed time, give up after 24 h). Record it in `reminders_sent` (add `"review"` to the allowed kinds; if the DB column/check needs a change, write `supabase/migrations/0015_review_sent.sql` and say so in Result — do NOT apply it).
- [x] 2. Tests (fake clock + fake sender): sent once at end+2h, never for cancelled, never without consent or link, not twice. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy, no database connection. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-10. The reminders run now also sends the after-visit review text. No deploy, no database connection.

**Changed**
- `lib/booking/reminders.ts`: `pickDueReviews` plus a send loop. Once per booking, from end + 2 h, only with SMS consent, not opted out, not cancelled, and a shop `googleReviewUrl`. Marked before sending, so a failed send is not retried.
- `lib/booking/save.ts`: `"review"` added to the reminder kinds.
- `lib/booking/reminders.test.ts`: 6 new tests (fake clock and sender).
- `app/api/cron/reminders`: no change needed; it already calls this run.
- Docs: board, status, spec, `docs/DECISIONS.md` (D-029).

**No migration.** `reminders_sent` is `text[]` with no check constraint (0013), so `0015` was not written.

**Choice made:** booking reminders have no quiet hours today, so the review text got its own: 9 a.m. to 9 p.m. shop time, dropped if more than 24 h late. Asked as D-029.

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1171 passed), `npm run build`. Not run against a real database or Twilio. No separate qa-tester pass (small change, $2 cap).

**Left:** nothing sends in production until booking saving and booking texts are switched on (WEB-089 4d). STOP opt-outs are still held in memory only (4e), so do 4e before turning texts on.
