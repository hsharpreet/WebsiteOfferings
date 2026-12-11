# WEB-147 Monthly results email for a client shop

- From: owner via Telegram, 2026-12-10 (Tg 1939).
> If I land a customer and they are using our services for a month, we can let them know: how many SMSs were sent, how many times the website was visited from unique IP addresses, how many bookings they received, if AI receptionist how many minutes were used, how many bookings it confirmed and brought in business for them.

## User story
A shop owner who has paid for a month gets one plain email on the 1st. It states last month's use of their site, texts, bookings, and (when they have the AI receptionist) phone time. It does not list their clients. They have no login. Stripe already sends receipts.

## What each number is

Month bounds are the previous calendar month in `America/Edmonton`. Counts are for one shop slug. The email never includes a client name, phone, email, message body, call recording, or IP address.

**Texts sent.** Successful booking texts only: `confirmation`, `change`, `cancel`, `reminder_24h`, `reminder_2h` (`BOOKING_TEXT_KINDS` in `lib/booking/texts.ts`) and `review` (`lib/booking/texts.ts`, WEB-138). Sent by `createTwilioBookingSender` in that file. **Not stored today.** That sender returns a Twilio id and does not write a row. `bookings.reminders_sent` (`supabase/migrations/0013_inhouse_booking.sql`) is only the kinds `24h`, `2h`, and `review` marked on the booking. It is not a send count (no confirmation, change, or cancel; a failed send can still be unmarked). Do not count it.

**Not this number.** `sms_log` (`supabase/migrations/0003_signups_and_demo_shop.sql`, provider column in `0006_short_links_voipms.sql`) has no shop slug. It logs demo-shop texts, Cal.com texts (`lib/calcom-text.ts`), signup thanks, and inbound replies, and it stores the phone and the body. Leave it out. Lead info texts (`lib/leads/text-info.ts`, `call_list.info_text_sent_at` in `supabase/migrations/0014_leads_text_consent.sql`) are Bookfront's own sales texts to prospects, one timestamp per lead, from VoIP.ms. They are not a client's usage. Leave them out.

**Visitors.** Nothing in this repo counts visitors per shop. Google Analytics loads only after cookie consent on Bookfront's own hosts (`components/legal/Analytics.tsx`). It is not a per-shop unique-IP count. Build a counter (below). The email line is the sum of daily unique visitors, because the salt changes every day. Say that in the sentence. Do not call it "unique visitors this month".

**Bookings received.** Rows in `bookings` (`0013_inhouse_booking.sql`) with this `slug` and `created_at` inside the month. The table is keyed by `slug`, not `tenant_id`. RLS is on with no policies (service role only). `0013` is written and not applied yet. Count every status. Show cancelled beside the total (`status = 'cancelled'`). Do not read `client_name`, `client_phone`, or `client_email` into the email.

**AI minutes.** Only when `ai_lines` has a row for this shop (`supabase/migrations/0008_ai_concurrency.sql`, `tenant_id`). Sum `ended_at - started_at` on `ai_live_calls` where `action = 'accept'` and `ended_at` falls in the month. Round each call up to the next whole minute. `accept` is an AI call. `forward` and `hold` are overflow and do not count. `release_ai_call` sets `ended_at` when Retell posts `call_ended` to `app/api/retell/events` (`lib/ai-concurrency/logic.ts` `parseRetellEvent` keeps only the call id; Retell's own duration is dropped). A row with `ended_at` null is not counted. The 3-hour window in `0008` only stops a stuck call from filling the live cap. It does not close the row, so a missed `call_ended` is missing minutes until a sweep closes it. Do not put `from_number` in the email. Included allowance in `lib/pricing.ts` is 200 minutes (`AI_RECEPTIONIST.includedMinutes`), or 300 with CHRISTMAS. `tenants.plan` is still `trial` / `founding` / `standard` / `cancelled` and does not say which allowance applies. The email states minutes used and does not say "of 200" or ask for money.

**Bookings the AI made.** Not countable yet. `lib/booking/inbound.ts` sets `status = 'confirmed'` when the client replies `C` by text. That is the client, not the AI. `confirmed_at` is the same fact. The AI does not write `bookings` (WEB-091, still Backlog). Until a booking row records that the phone agent created it, the email says this line is not counted yet. Do not guess from `confirmed`.

## What is missing
1. A per-shop text log: `slug`, `kind`, `ok`, `created_at`. No phone, no body. RLS on, no policies, service role only. Count `ok = true`.
2. A visitor counter. On a shop host only (`<slug>.bookfront.ca` or a hostname in `domains`, see `lib/site/host.ts`). Skip `bookfront.ca`, reserved subdomains, `/api`, and files. Read `cf-connecting-ip`. If that header is absent, skip. Hash `HMAC-SHA256(daily salt, ip + slug)` and store `slug`, Edmonton date, and the hash. Unique on those three. Never store the raw IP, and never log it. Salt is random, one value per Edmonton date, server-side only. The same person on two days counts twice. The email says so in one clause.
3. A close-out for `ai_live_calls` still open after 3 hours, setting `ended_at` to `started_at + 3 hours`, so a missed webhook still has a capped duration.
4. A later column on `bookings` for who created the row (`site` or `ai`). This card does not add it. That waits on WEB-091. The email copy for the gap is part of this card.
5. A shop email. `tenants` has no email column. Use `email` on the published site content (`lib/site/types.ts`) when it is present. No address: do not send; log the slug only.

## Report format
One plain-text email per live shop, sent by `sendEmail` in `lib/email.ts` (Resend). The CASL footer is already added there. BCC `hello@bookfront.ca`. Reply-to `hello@bookfront.ca`.

When: a cron route, same secret pattern as `app/api/cron/reminders`, at 09:00 America/Edmonton on the 1st, for the month that just ended. Flag `MONTHLY_REPORT_ENABLED` must be `1` or the route sends nothing. One row per shop per month so a second run does not send twice.

Language: an English template and a French template. Send English. Send French only when that shop already has a saved language of `fr`. No such field exists today, so the first build sends English and keeps the French strings tested. No Spanish (WEB-135).

English shape:

```
Subject: Your Bookfront numbers for November

Northline Cuts — 1–30 November 2026

Texts we sent for you: 42
Site visitors: 310 (someone who returns on another day is counted again that day)
Bookings: 28 (3 cancelled)
AI receptionist: 86 minutes
Bookings made by phone: not counted yet

These are totals only. We do not include client names or phone numbers.
```

French shape (same figures):

```
Subject: Vos chiffres Bookfront pour novembre

Northline Cuts — 1–30 novembre 2026

Textos envoyés pour vous : 42
Visites du site : 310 (une personne qui revient un autre jour est comptée de nouveau ce jour-là)
Rendez-vous : 28 (3 annulés)
Réceptionniste IA : 86 minutes
Rendez-vous pris par téléphone : pas encore comptés

Ce sont des totaux seulement. Aucun nom ni numéro de client.
```

Omit the AI lines when the shop has no `ai_lines` row. A counter that started mid-month: the email names the first date it actually covered.

## Privacy
Minimal personal data (project rule 8). Aggregates only. No raw IP. The daily salt means a hash cannot be linked across days. Hashes are not in the email. Text log has no phone and no body. `sms_log` and `ai_live_calls.from_number` stay out of this job's select list. New tables: RLS on, no policies, service role only, same as `bookings`.

## Out of scope
Bills, pack charges, and "of 500 texts". A customer login. Spanish. Counting lead-list texts. Building the AI booking writer (WEB-091). Applying migrations. Turning the flag on.

## Steps
- [ ] 1. Text log table (RLS, no policies) plus a write on each successful booking-text send. No phone, no body. Unit test with the fake sender.
- [ ] 2. Pure function: month window in `America/Edmonton`, booking counts from fixture rows, cancelled split. No client fields in the result.
- [ ] 3. Pure function: AI minutes from `accept` rows with both timestamps, rounded up; open rows excluded; `forward` and `hold` excluded. Note the 3-hour close-out as a separate SQL change, not applied in the same step.
- [ ] 4. Visitor hash helper (daily salt, no raw IP in the stored row) and a count that sums distinct hashes per day. Test that the same IP on two dates is two visits, and that a missing `cf-connecting-ip` adds nothing.
- [ ] 5. English and French email bodies from a totals object. AI lines omitted when there is no AI. Phone-bookings line says not counted yet. No names.
- [ ] 6. Cron route, flag default off, one send per shop per month, skips a shop with no site email, BCC hello. Tests use a fake mailer. No live Resend call.
- [ ] 7. Record a shop-page hit behind the flag (shop host only). Flag off: no write.
- [ ] 8. Docs: runbook for the cron time, the flag, and which migration the owner applies. Do not apply it in this card.

## Depends on
WEB-089 step 4d before booking counts are real (migration `0013` applied). Text and visitor numbers start the day those writes ship. The phone-bookings number stays "not counted yet" until WEB-091.
