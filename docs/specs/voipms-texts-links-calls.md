# WEB-044 + WEB-043 + WEB-042: short links, VoIP.ms demo texts, click-to-call

Request: docs/requests/2026-11-24-0031-voipms-texts-calls.md · Plan: docs/21-voipms-sms-plan.md · Owner setup: docs/23-voipms-setup.md

## Steps

- [x] 1. Migration `supabase/migrations/0006_short_links_voipms.sql`: `short_links`, `sms_optouts`, `call_attempts` (RLS on, no policies), `demo_bookings.short_code`, `sms_log.provider`
- [x] 2. WEB-044 `lib/short-links.ts` + `app/b/[code]/route.ts` (302, no-store, own host only, rate limited) + tests
- [x] 3. WEB-043 `sendSmsVoipms` / `sendDemoSms` in `lib/sms.ts` (160-char split, Canada/US only) + mocked-fetch tests
- [x] 4. WEB-043 new text wording in `lib/demo-shop/reminders.ts` (starts "Bookfront: <business>.", ends STOP line) + tests
- [x] 5. WEB-043 `lib/demo-shop/service.ts`: short link per booking, opt-out check, provider logged, daily cap kept, link expiry moved on reschedule
- [x] 6. WEB-043 inbound `app/api/sms/voipms/route.ts` + `lib/demo-shop/inbound.ts` (shared secret; STOP/START/HELP/other reply) + tests
- [x] 7. WEB-043 manage page shows business, details, Confirm / Change / Cancel and hello@bookfront.ca (`/d/<token>`, reached by the short link)
- [x] 8. WEB-042 step 1: `/leads` Call button logs a call attempt (`POST /api/leads {action:"call"}`)
- [x] 9. WEB-042 step 2 research: docs/research/2026-11-24-browser-calling.md (not built, by request)
- [x] 10. Owner guide docs/23-voipms-setup.md
- [ ] 11. Live test on the server (owner/HQ; see the Result in the request file)

## Acceptance

- A text is only sent when the visitor ticked the (unticked-by-default) opt-in box, the number is not in `sms_optouts`, and the 300-per-day cap is not reached.
- WEB-061 (ADR 0024) replaces the line below for the demo shop: `call_15` always uses Twilio, `appt_30` always uses VoIP.ms. Keys do not choose the sender.
- Texts go through VoIP.ms when `VOIPMS_*` is set, otherwise through Twilio as before. Bookfront's own account texts (`lib/sms-templates.ts` flows) are untouched and stay on Twilio.
- `bookfront.ca/b/<code>` redirects to the booking page while live, and to /demo-shop after expiry (two days after the booking time).
