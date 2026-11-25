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
- [x] Migration 0009 (additive), cron route skips all API calls when paused, switch on /leads with auth, tests.
- [x] New opt-in screenshot at the same URL; /messaging text matches today's flow.
- [x] A table in the Result: page or image → what was stale → fixed / needs owner.
- [x] lint, typecheck, tests, build pass. `## Result` appended.

## Result

WEB-066 is in Review. Not deployed. Migration 0009 was not applied. Live Stripe was not touched.

### Pause switch
`app_settings` is a service-role key/value table (RLS on, no policies), seeded with `leads_daily_paused` = false. `POST /api/cron/leads` checks it after the bearer secret and, when paused, returns `{ paused: true, added: 0 }` before `findLeads` or `refreshLeads`. `?refresh=N` obeys the same pause. A missing table, or no database configured, is treated as not paused, so the job still runs until HQ applies the migration. An unexpected database error on that read returns 500 and does not call Google or Claude.

`/leads` shows “Daily new businesses: On / Paused” at the top, with “Adds 30 businesses each weekday at 7:30 AM Alberta time” (the number is `LEADS_DAILY`, default 30, clamped 1–50). When paused it also shows “Paused on (date) by leads dashboard” (Alberta date). The login is one shared password, so there is no person name to store. `GET` and `POST /api/leads/daily` use that same cookie and reject a call with no cookie. If the table is missing the switch says “unavailable”. The manual “Find businesses” button is not paused.

The sentence says 7:30 AM because that is what you asked, and it is right in winter: 14:30 UTC is 7:30 AM MST. During daylight time the same cron is 8:30 AM. The words on the page were left as you wrote them.

### Screenshot and /messaging
The SMS box is on `/request` step 2 (Contact), under the mobile number. The new image is that step, light theme, checkbox empty, “Step 2 of 3”, “Review & pay”, today’s total ($550 today, $50/mo). It was taken at a 1280 px viewport and cropped to the form card (the live column, not a 1280-wide picture). Saved over `public/twilio/sms-opt-in-unticked.png` and as `public/twilio/sms-opt-in-unticked-2026-11-25.png`. `BOOKFRONT_SMS_OPT_IN` and the unticked default were not changed. `/messaging` stays English (carrier page). It now says step 2, names the four fields, and says the 30-minute sample on `/demo-shop` uses the 403 number, not this toll-free number.

### Stale pages and images

| Page or image | What was stale | Fixed / needs owner |
|---|---|---|
| `/messaging` | Described an older place for the opt-in box | Fixed. Now step 2 (Contact), empty by default, and the 30-minute sample uses the 403 number |
| `public/twilio/sms-opt-in-unticked.png` | Old dark checkout, Step 1 of 5 | Fixed. Light theme, Step 2 of 3, unticked box, current prices. Dated copy saved beside it |
| Public pages in EN, FR, ES (`/`, `/about`, `/ai-receptionist`, `/clients`, `/demo-shop`, `/demos`, `/messaging`, `/offer`, `/onboarding`, `/pricing`, `/privacy`, `/refund`, `/request`, `/request/success`, `/services`, `/support`, `/terms`, `/what-you-get`) | Looked for an old checkout, old prices, a 5-year lock, “24/7”, a Premium AI checkbox, and the old light palette | No customer sentence was plainly wrong. “No lock-in” and “Premium AI” as a custom quote are current. No live “24/7”, 5-year lock, “Step 1 of 5”, “first screen”, $299, or $99/mo |
| `docs/22-call-cheat-sheet.md` | Sales line still says the AI “takes messages, 24/7” | Needs owner. Internal script, not a page. Left as written |
| `docs/19-twilio-toll-free-resubmission.md` | Quoted box still says “when my site or AI line goes live” | Needs owner. The live box says “when my site goes live”. The box was not edited |
| `lib/i18n/intake.ts` `addPremium` strings (EN/FR/ES) | Left over after the Premium AI checkbox was removed | Needs owner. Not shown. A test already asserts the form does not render them |
| `public/bookfront-intro.mp4` | Orphan file, not used by any page (`docs/13`) | Needs owner. Not deleted |
| Privacy, French and Spanish (`lib/i18n/legal.ts`) | English privacy mentions demo-shop call texts on the toll-free number. The French and Spanish paragraphs do not | Needs owner. Legal wording, left as written |
| `public/videos/ai-call.jpg` + `.mp4`, `demo-sites.jpg` + `.mp4` | Home videos from run 14 (Palette B). Posters showed no prices and no “24/7” | Left as they are. Not re-watched frame by frame this run |

### How it was checked
`npm run lint`: 0 errors, 5 pre-existing warnings (`CarScrollScene.tsx` img, unused args in two concurrency tests). `npm run typecheck`: clean. `npm test`: 335/335. `npm run build`: green, 49 routes (new one is `/api/leads/daily`).

Browser, on the local dev server: `/request` step 2 in the light theme, checkbox empty, form cropped for the Twilio file. `/leads` On and Paused shots are in `docs/test-reports/2026-11-25-leads-pause/` (`leads-switch-on.png`, `leads-switch-paused.png`, full width at 1280, paused at 380, plus `messaging-1280.png` and a copy of the opt-in image). Those On/Paused shots are the real switch against a stubbed `/api/leads` and `/api/leads/daily`, because this machine says the call list is off and 0009 was not run. The route tests cover the real handlers. A click on Pause showed “Paused on November 25, 2026 by leads dashboard”, then Turn on put it back to On. Horizontal overflow was 0 at 380 px and 1280 px on `/request` and `/leads`. A second pass of the public pages in French and Spanish found none of the stale phrases.

### Files
`supabase/migrations/0009_app_settings.sql`, `lib/leads/daily-pause.ts`, `app/api/leads/daily/route.ts`, `app/api/cron/leads/route.ts`, `components/leads/LeadsView.tsx`, `app/globals.css`, `app/messaging/page.tsx`, `lib/sms-templates.ts` (comment only), `lib/db.ts`, `next.config.ts` (comment only), `docs/04-data-model.md`, `docs/20-leads.md`, `docs/specs/WEB-066-leads-pause-and-refresh.md`, `docs/BOARD.md`, `docs/STATUS.md`, `tests/unit/leads-daily-pause.test.ts`, `tests/unit/cron-leads-route.test.ts`, `tests/unit/leads-daily-route.test.ts`, `public/twilio/sms-opt-in-unticked.png`, `public/twilio/sms-opt-in-unticked-2026-11-25.png`, `docs/test-reports/2026-11-25-leads-pause/`.

### Left for HQ
Run `0009_app_settings.sql` before turning the weekday cron back on. Until that table exists, the switch says “unavailable” and the cron is not paused. Then turn the cron line back on. The switch is what stops the daily add. Not deployed. Notion was not updated (sign-in failed). Hostinger was not used (sign-in failed).
