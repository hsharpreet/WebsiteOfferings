# WEB-066: Pause the daily leads job, refresh the Twilio screenshot, note stale pages

Request: `docs/requests/2026-11-25-r17-leads-pause-and-screenshots-grok.md`

## Goal
1. A switch on `/leads` pauses the weekday job that adds businesses (`POST /api/cron/leads`) before it calls Google or Claude.
2. Replace the old checkout image on `/messaging` with today's unticked SMS box, and make the page say where that box is now.
3. List other public pages and site images that still show an old checkout, old prices, the 5-year lock, "24/7", the Premium AI checkbox, or the old light palette. Fix what is plainly wrong. Leave product decisions for the owner.

## Scope
- Migration `0009`: table `app_settings`, RLS on, no policies (service role only). Seed `leads_daily_paused` = `false`. Not applied in this run.
- Cron returns `{ paused: true, added: 0 }` with status 200 when paused, including `?refresh=N`. A missing table means not paused.
- `/leads` switch, same password cookie as the page. `GET`/`POST /api/leads/daily` reject calls with no cookie. The shared password has no person name, so `updated_by` is `leads dashboard`.
- New opt-in screenshot over `public/twilio/sms-opt-in-unticked.png` and a dated copy. Opt-in wording and the unticked default stay as they are.
- `/messaging` stays English. It is the carrier disclosure (docs/19), not a translated customer page.

## Steps
- [x] 1. Write this spec and set the Next step line
- [x] 2. Add `supabase/migrations/0009_app_settings.sql` and document it in `docs/04-data-model.md`
- [x] 3. Read and write the pause flag (`lib/leads/daily-pause.ts`); skip Google and Claude in `app/api/cron/leads/route.ts` when paused
- [x] 4. Authenticated `app/api/leads/daily/route.ts` and the switch on `components/leads/LeadsView.tsx`
- [x] 5. Tests: paused skips `findLeads`; not paused still runs; the daily route rejects a call with no cookie; a missing table is not paused
- [x] 6. Update `/messaging` so it matches step 2 of `/request`, and save the new unticked light-theme screenshot
- [x] 7. Sweep public pages and `public/` images; fix plain mismatches; list the rest
- [x] 8. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`; screenshots in `docs/test-reports/2026-11-25-leads-pause/`; card to Review
