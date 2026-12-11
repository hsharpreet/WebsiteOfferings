**1 HIGH finding: anyone can make our booking number text any phone, over and over. Fix H1 before booking texts go live.**

# Security review: booking, STOP replies, lead emails (2026-12-11)

Scope: changes since tag `deploy-live-20261210-1703`, plus the files they call. Read-only code review: nothing was run against a server, and no code was changed.

## High

### H1. Unlimited texts to any phone number
- Where: `app/api/m/[token]/route.ts:29`, `lib/booking/manage.ts:227`, `app/api/book/route.ts:44` and `:51`
- Risk: someone books with a stranger's number, gets the manage token back, then moves the booking back and forth; every move sends a text (harassment, Twilio bill, number suspension, CASL complaint).
- Detail: the phone is never verified and the consent box is whatever the request says. The only brake on moves is 20 per hour per IP address, in memory. There is no limit per booking or per phone.
- Smallest fix: in the move path, limit by token and by phone (for example `allowRequest("move:" + token, 3, 24h)`), and add a daily cap per destination number around the booking sender. A stored count on the booking row is better because it survives a restart.

## Medium

### M1. A stranger's text can end up inside our review text
- Where: `lib/booking/save.ts:147`, `lib/booking/reminders.ts:217`, `lib/booking/texts.ts:106`
- Risk: the first word of the typed name is texted to the typed number, so `evil.example/win` becomes a link sent from Bookfront (only for shops with a Google review link).
- Smallest fix: only use the first name if it matches letters, apostrophes and hyphens (`/^[\p{L}'’-]{1,30}$/u`); otherwise leave it out.

### M2. A script can fill a shop's calendar
- Where: `app/api/book/route.ts:17-34`
- Risk: with made-up phone numbers and a few IP addresses, every open slot can be booked; the demo shops are bookable too (`lib/site/get-site.ts:46`).
- Smallest fix: add a per-shop hourly cap and allow saving only for shops that have booking turned on. Add Cloudflare Turnstile if abuse appears.

### M3. "Unsubscribe and we won't email again" is not enforced
- Where: `lib/leads/info-email.ts:41`, `app/api/leads/email/route.ts:79-90`
- Risk: the only block is the lead's "Do not call" status; the same address under another business, or with `confirm: true` after a STOP reply, gets emailed again (CASL).
- Smallest fix: before sending, refuse if any `lead_emails` row for that address belongs to a lead marked `do_not_call`, and tell callers to set that status when someone replies STOP. A separate suppression list is the fuller fix.

### M4. Customer details can land in server logs
- Where: `lib/db.ts:16` (error keeps the whole database reply), logged at `app/api/book/route.ts:57`; also `lib/email.ts:54` and `lib/booking/texts.ts:366`
- Risk: a failed save can print name, phone, email and manage token ("Failing row contains ..."); Resend and Twilio errors can print the address or number. Sentry is scrubbed, the container logs are not.
- Smallest fix: log only the status and error code, or pass the message through the existing `scrubText` (`lib/observability/scrub.ts:26`).

## Low

| # | Where | Risk | Smallest fix |
|---|---|---|---|
| L1 | `lib/rate-limit.ts:15`, `:25` | All limits reset when 5,000 keys pile up or the app restarts; if the server can be reached without Cloudflare, the IP header can be faked (not checked here). | Drop oldest keys instead of `clear()`; allow only Cloudflare to reach the server. |
| L2 | `app/api/leads/email/route.ts:62`, `:84-99` | Someone with the leads password can send about 14,000 emails a day to any address; two clicks at once can also send twice. | Add a daily cap (for example 100). |
| L3 | `app/api/book/route.ts:28`, `app/api/m/[token]/route.ts:48` | A body of `null` causes a 500 error. | Treat a non-object body as 400. |
| L4 | `app/api/m/[token]/route.ts:19` | Viewing a booking has no rate limit and does one database read per bookable day. | Add the same `allowRequest` to GET. |
| L5 | `lib/booking/repo-supabase.ts:197`, `lib/booking/reminders.ts:165-172` | The reminder run reads every booking ever made, one opt-out check each, so it will slow down and could stop reminders. | Only load bookings dated from two days ago onward. |

## Checked and OK

| Check | Result |
|---|---|
| `/api/book`, `/api/m/[token]` | Public by design, off unless `BOOKING_SAVE_ENABLED=true`. Server re-checks service, staff and slot. Replies never include phone or email. |
| `/api/sms/booking` | Twilio signature required on every request, constant-time compare, URL taken from env (not from request headers). Reply XML is escaped. |
| `/api/cron/reminders` | Bearer `CRON_SECRET`, constant-time; off without it. |
| `/api/leads/email` | Needs the leads password cookie (HttpOnly, Secure, SameSite=Lax). **Not an open relay**: one recipient, fixed wording, sender from env. |
| `/api/hq/settings` | Bearer secret, constant-time, rate limited, inputs type-checked; 404 without the secret. |
| Email header injection | None found: the address regex refuses spaces, line breaks and lists; the business name has whitespace collapsed; Resend takes JSON. |
| `/m/` token | 16 hex characters from a random UUID (about 60 random bits): not guessable. No analytics on the page; Sentry removes the token from URLs. |
| Database | Query values are encoded or format-checked. Migrations 0013, 0015, 0016 turn RLS on with no policies and revoke `anon` and `authenticated`: service role only. |
| STOP handling | Stored in the database; if the opt-out check fails, nothing is sent. |
| Secrets | None found in log statements. |

## Before go-live
- Booking texts: fix H1, ideally M1 too.
- Lead emails: the switch is **On by default** (`lib/leads/lead-email-switch.ts:26`), so they can send as soon as the code and migration 0016 are live. Until M3 is fixed, mark anyone who replies STOP as "Do not call again".
