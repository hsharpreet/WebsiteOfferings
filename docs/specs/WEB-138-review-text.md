# WEB-138 After-visit review text

- From: owner via Telegram, 2026-12-08 18:56 UTC (D-028 = A).
> We would like to build a template message that we can send out to the customer. If we know their name we will write it, otherwise we'll say: Hope your appointment was good. Here is a link to review the business and don't forget to leave us a review and let us know if you have any suggestions or something like that. We don't need the messages to be pretty large or informatic, it's just that the link to Google Business matters.

## What
- New text kind `review` in `lib/booking/texts.ts` (EN + FR; ES low priority), 1 GSM-7 segment where possible:
  - With name: "Bookfront for <Shop>: Hi <Name>, hope your visit went well! A quick Google review helps a lot: <link> Reply STOP to opt out."
  - Without name: "Bookfront for <Shop>: Hope your visit went well! A quick Google review helps a lot: <link> Reply STOP to opt out."
  - Suggestions/replies: the shop's phone or the manage link, only if it fits in the segment budget.
- Per-shop `googleReviewUrl` in site settings (validated https URL; Google "write a review" link). No link → no review text.
- Sent once, ~2 hours after the appointment ends, only to clients who opted in to texts, not for cancelled bookings; same quiet hours as reminders.
- `/messaging` replay: replace the "planned, not sent yet" sample with the real template output.

## Steps
- [x] 1. Template + tests (name / no name, EN/FR, length, STOP line).
- [x] 2. `googleReviewUrl` in the site type + validation + tests (set via `intake.json`; no admin edit form exists yet, so no form field).
- [x] 3. Scheduler hook in the reminders run (once per booking, after end time, opted-in, not cancelled) + tests.
- [x] 4. Replay on /messaging uses the real template; remove "planned" label. Checks: tsc, lint, vitest, build.

## Depends on
- WEB-089 step 4 (bookings saved in the database) before anything is actually sent in production.
