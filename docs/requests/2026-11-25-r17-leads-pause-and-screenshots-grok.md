# Run 17 (Grok): pause switch on the leads dashboard, refresh /messaging screenshot, find other stale pages

- From: owner via Telegram, 2026-11-25 14:18 UTC. HQ's clean restatement below. Goes to the TEST site, then live.

## Owner's words (for the record)
> Could we add a pause button on the leads dashboard for us to pause the script that adds 30 businesses everyday? It's just that we haven't started calling yet, it's piling up, and we are wasting API resources.
> #7 Good point. Yes, please refresh it and also look at any other pages that require any refresh and let me know.

(#7 was: the `/messaging` page, which Twilio reviews for SMS approval, shows an old checkout screenshot.)

## What HQ understood
### A. Pause switch for the daily leads job
The server crontab calls `POST /api/cron/leads` on weekdays at 14:30 UTC (`app/api/cron/leads/route.ts`), which adds `LEADS_DAILY` (30) businesses and spends Google Places + Claude API calls. HQ has commented out that cron line for now; once this ships, HQ turns the cron back on and the switch controls it.
1. Add an additive migration `supabase/migrations/0009_app_settings.sql`: a tiny key/value table `app_settings (key text primary key, value jsonb not null, updated_at timestamptz default now(), updated_by text)`, RLS on, no policies (service role only, like `ai_lines`). Seed `leads_daily_paused = false`. Document it in `docs/04-data-model.md`.
2. `/api/cron/leads`: if paused, return `{ paused: true, added: 0 }` with status 200 **before** any Google or Claude call. `?refresh=N` obeys the pause too.
3. On `/leads` (`components/leads/LeadsView.tsx`, same login/guard as the page already uses), a clear switch at the top: **"Daily new businesses: On / Paused"**, with a line "Adds 30 businesses each weekday at 7:30 AM Alberta time" (read the number from `LEADS_DAILY`, default 30) and, when paused, "Paused on <date> by <who>". A small authenticated API route to read/flip it (reuse the leads page's existing auth; reject unauthenticated calls). If the DB table is missing, the switch shows "unavailable" and the cron route behaves as **not** paused (so nothing breaks before the migration).
4. Tests: paused → no `findLeads` call; not paused → unchanged; API rejects without auth.

### B. /messaging screenshot
5. `app/messaging/page.tsx` shows `public/twilio/sms-opt-in-unticked.png`, an old checkout. Make a new screenshot of **where the SMS opt-in box is today** (find it: `/demo-shop` booking forms and/or `/request` or `/onboarding`; grep for the opt-in copy). Unticked box, readable at full width, light theme, 1280 px, cropped to the form. Save it over the same filename (Twilio already has the URL) and also as `sms-opt-in-unticked-2026-11-25.png`. Check every sentence on `/messaging` still matches the live flow (which page, which step, wording of the box); fix the text in EN/FR/ES if it doesn't. **Do not change the opt-in box wording or its unticked default.**

### C. Other pages that need a refresh
6. Go through every public page (list them from `app/`) and every image in `public/` that shows the site itself (screenshots, mock-ups). List anything that shows an old checkout, old prices, the 5-year lock-in, "24/7", the Premium AI checkbox, or the old light palette. **Fix screenshots and copy that are plainly out of date** in this run (EN/FR/ES). Anything that needs a product decision: list it in the Result, don't change it.

## Hard rules
- Every customer-facing text in **English, French and Spanish**.
- `lib/pricing.ts` is the only source of prices. Don't touch live Stripe, don't deploy, don't run the migration (HQ runs it).
- Small steps: write `## Steps` in `docs/specs/WEB-066-leads-pause-and-refresh.md`, tick as you go, card WEB-066 in Review on `docs/BOARD.md` at the end.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Screenshots in `docs/test-reports/2026-11-25-leads-pause/`: `/leads` with the switch On and Paused, and the new `/messaging` image.

## Done means
- [ ] Migration 0009 (additive), cron route skips all API calls when paused, switch on /leads with auth, tests.
- [ ] New opt-in screenshot at the same URL; /messaging text matches today's flow.
- [ ] A table in the Result: page or image → what was stale → fixed / needs owner.
- [ ] lint, typecheck, tests, build pass. `## Result` appended.
