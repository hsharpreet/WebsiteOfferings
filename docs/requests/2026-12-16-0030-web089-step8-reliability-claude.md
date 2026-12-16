# WEB-089 step 8 · Booking reliability: self-test, alert, kill switch
- From: owner Tg 2273/2277 (15 Dec), agreed order (booking engine). Spec: docs/specs/WEB-089-inhouse-booking.md step 8. Steps 6a/6b are built and on the test site; 0013 applied live; 0015 and 0017 NOT applied.

## Steps
- [ ] 1. Booking self-test in `/api/health` (or `/api/health/booking` if health must stay cheap): for the demo shop, compute today's slot grid from the repository and check the settings read path, without writing anything and without sending texts. Report `{ booking: "ok" | "degraded" | "down", reason }`. Never exposes shop data or secrets. Tests.
- [ ] 2. Telegram alert when the booking self-test turns non-ok: reuse the repo's existing alert/notify helper if there is one (grep for Telegram), at most one alert per hour per reason, behind an env flag that is off by default (`BOOKING_ALERTS_ENABLED`). Tests with a fake sender.
- [ ] 3. Kill switch check: confirm there is one setting that turns in-house booking off per shop and globally (falls back to the current provider/Cal.com link, shows a friendly "call us to book" if none). Add it if missing, plus tests. Write `docs/runbooks/booking-restore.md`: how to turn booking off, how to restore appointments from a Supabase backup, and how to check the self-test. tsc, lint, vitest, build. Tick; tick step 8 (minus deploy/owner test) in the spec. `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. No database commands.
