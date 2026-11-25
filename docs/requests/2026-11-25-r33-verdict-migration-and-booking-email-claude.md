# Run 33 (Claude): (a) database must accept the new "unchecked" lead verdict · (b) demo-shop booking confirmation email to the customer

- From: HQ review + owner, 2026-11-25. Small, urgent: blocks the deploy of WEB-073.

## (a) HQ found a bug in WEB-073 (run 26)
`supabase/migrations/0004_leads.sql` has `site_verdict text not null default 'none' check (site_verdict in ('none','social_only','broken','outdated','basic','modern'))`. Run 26 added the verdict `unchecked` and `lib/leads/run.ts` writes `site_verdict: report.verdict`. Any lead whose site couldn't be read would fail to save (insert and re-check).

Do:
1. New migration `supabase/migrations/0011_leads_verdict_unchecked.sql`: drop the old check constraint (find its real name; Postgres default is `call_list_site_verdict_check`, but check how 0004 created the table and handle it safely with `alter table ... drop constraint if exists`) and add one that also allows `'unchecked'`. Idempotent.
2. Test that guards this in future: a unit test that reads the latest migration set and asserts every `SiteVerdict` value from `lib/leads/analyse.ts` is in the allowed list (simple text check is fine).

## (b) Owner's words (for the record)
> Just to confirm: when I book the appointment on the demo shop to myself using another email, first of all, I don't receive any email. If I haven't checked for text messages, then I have no way of getting the information on when my appointment is. One thing is: can we send those emails?

## What HQ understood
When someone books on /demo-shop (the 15-min call and the 30-min appointment), only the owner gets an email. The person who booked gets nothing by email. Send them a confirmation email too, and also on reschedule and cancel.

Do:
1. Customer email after booking, reschedule and cancel: shop name, date and time (Alberta time), appointment type, the manage link (confirm/change/cancel), and a calendar attachment (.ics) for booking/reschedule. Plain and short. Language: the booking locale for the 30-min appointment (EN/FR/ES); English for the 15-min call.
2. Send it after the response (use the `runAfterResponse` helper added in run 25), from the existing Resend sender (`lib/email.ts`), reply-to `hello@bookfront.ca`. A failed email never undoes the booking.
3. Tests: email sent with the right time and link; FR and ES bodies; failure doesn't break booking.

## Hard rules
- No change to texts, opt-in wording, Twilio/VoIP.ms routing. Don't deploy. Never print secrets.
- EN, FR and ES for all customer text.
- Cards: add `WEB-079 Demo-shop booking email to the customer` to Review; note the 0011 fix on WEB-073.

## Done means
- [ ] 0011 migration + guard test.
- [ ] Customer emails for book/reschedule/cancel, EN/FR/ES, with manage link and .ics.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result`.

## Result
- (a) `supabase/migrations/0011_leads_verdict_unchecked.sql`: drops `call_list_site_verdict_check` (the name Postgres gave 0004's inline check) and adds `call_list_site_verdict_allowed` with 'unchecked'. Idempotent. Guard test `lib/leads/verdict-migration.test.ts` checks SiteVerdict vs the latest migration.
- (b) `lib/demo-shop/customer-email.ts` (EN/FR/ES copy, .ics), wired in `lib/demo-shop/service.ts` for book/reschedule/cancel via `runAfterResponse`; `lib/email.ts` gained optional attachments. Reply-to hello@bookfront.ca. Tests: `customer-email.test.ts`, `service.test.ts`.
- Choices: sent regardless of text consent (it is a receipt); cancel email links to /demo-shop (no .ics); the 15-min call is English.
- Checks: lint, typecheck, 385 tests, build all green.
- Left: apply 0011 in Supabase, then deploy. Notion sync skipped (no approval surface for the tools).
