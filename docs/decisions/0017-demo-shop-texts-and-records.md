# 0017. Demo shop with real texts, our own records, Nov 14 prices (2026-11-14)

**Decision (Harry).** The demo shop is Bookfront's own: `/demo-shop` books a real free 15-minute call
with Harry. Cal.com stays the calendar of record (its public API gives the open times and takes,
moves and cancels the booking, no key). Texts go in Bookfront's name from (855) 772-2650, only with
a ticked consent box: a confirmation, reminders 7, 3 and 1 day before, a confirm request in the 3-day
text (and the 1-day text if still unanswered). The link `/d/<token>` confirms, moves or cancels; a
cancellation stops reminders. Visitors can send themselves up to three reminder previews.

**Records.** Supabase tables `signups`, `onboarding_details`, `demo_bookings`, `sms_log`
(migration 0003), RLS on with no policies. New service-role call sites: the Stripe webhook,
`/api/onboarding`, `/api/demo-shop/*`, `/api/cron/reminders` (server crontab, every 5 minutes).

**Prices and terms.** Managed .ca domain $4.99/mo, in the 60% code; it is registered in the
customer's name, transfer free after 12 months, $50 before. Extra minutes pack $129. AI free month
100 minutes. AI setup not refundable once work starts. Onboarding is one tile per team member and
is emailed and saved. `/support` added. `aiLineLive` on.

**Open.** Twilio's approved use is account notifications at 10 texts a month: raise the volume
before ads. Lawyer: domain term. Demo shop and `/support` are English only.
