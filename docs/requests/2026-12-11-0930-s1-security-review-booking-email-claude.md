# S1 · Security review before go-live: booking, STOP replies, lead emails
- From: HQ, 2026-12-11. Jobs B3, J6 and E1 each listed "security review" as left before production. Owner will be asked to make booking texts and lead emails live soon.

## Steps
- [x] 1. Review (read-only) the changes since tag `deploy-live-20261210-1703` for: `app/api/book`, `app/api/m/[token]`, `app/api/cron/reminders`, `app/api/sms/booking`, `app/api/leads/email`, `app/api/hq/settings`, `lib/booking/*` (repo-supabase, sms-store, inbound, reminders, save, manage), `lib/leads/info-email.ts`, `lib/email.ts`, migrations 0013/0015/0016. Check: auth on every route (who can call it), Twilio signature check on the inbound SMS route, token guessability for /m/[token], rate limits, input validation, SQL/RLS (service role only, no anon access), email header injection (to/subject from user input), open relay risk on /api/leads/email, secrets never logged, PII in logs/Sentry.
- [x] 2. Write `docs/reviews/2026-12-11-security-booking-email.md`: findings ranked (high/medium/low), each with file:line, the risk in one plain line, and the smallest fix. Do NOT change code. If any HIGH finding exists, say so in the first line. Tick; `## Result`.

## Rules
- Read-only: no code, config or test changes. No deploy. Stop and write Result if near the $2 cap.

## Result
- Done 2026-12-11. **1 HIGH finding:** the move-booking path can be looped to send unlimited texts to any phone. Fix before booking texts go live.
- 4 medium: a typed name can put a link in the review text; a script can fill a shop's calendar; email unsubscribe is not enforced; customer details can reach server logs. 5 low.
- Lead email is not an open relay. Route auth, Twilio signature, `/m/` token and RLS checks are OK.
- Files: `docs/reviews/2026-12-11-security-booking-email.md` (new), `docs/BOARD.md` (WEB-150 in Backlog), `docs/STATUS.md`, this file. No code, config or test changes. No deploy.
- Checked: code reading only (nothing run against a server); `npm test` 1206 passed, `npm run lint` clean. Typecheck not run (no code changed). Two shell commands were denied by permissions (a `sort` pipeline and a Python script to edit this file); used the search and edit tools instead.
- Done in the main session, no subagents, to stay inside the $2 cap.
- Left: move WEB-150 to Ready to get the fixes built. Not checked: whether the server accepts traffic that skips Cloudflare (finding L1).
