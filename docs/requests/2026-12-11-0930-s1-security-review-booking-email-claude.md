# S1 · Security review before go-live: booking, STOP replies, lead emails
- From: HQ, 2026-12-11. Jobs B3, J6 and E1 each listed "security review" as left before production. Owner will be asked to make booking texts and lead emails live soon.

## Steps
- [ ] 1. Review (read-only) the changes since tag `deploy-live-20261210-1703` for: `app/api/book`, `app/api/m/[token]`, `app/api/cron/reminders`, `app/api/sms/booking`, `app/api/leads/email`, `app/api/hq/settings`, `lib/booking/*` (repo-supabase, sms-store, inbound, reminders, save, manage), `lib/leads/info-email.ts`, `lib/email.ts`, migrations 0013/0015/0016. Check: auth on every route (who can call it), Twilio signature check on the inbound SMS route, token guessability for /m/[token], rate limits, input validation, SQL/RLS (service role only, no anon access), email header injection (to/subject from user input), open relay risk on /api/leads/email, secrets never logged, PII in logs/Sentry.
- [ ] 2. Write `docs/reviews/2026-12-11-security-booking-email.md`: findings ranked (high/medium/low), each with file:line, the risk in one plain line, and the smallest fix. Do NOT change code. If any HIGH finding exists, say so in the first line. Tick; `## Result`.

## Rules
- Read-only: no code, config or test changes. No deploy. Stop and write Result if near the $2 cap.
