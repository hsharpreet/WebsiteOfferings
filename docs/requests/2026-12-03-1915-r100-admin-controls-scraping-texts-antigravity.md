# r100 Admin controls: daily business scraping switch only in /admin, plus an info-texts on/off switch
- From: owner via Telegram, 2026-12-03 19:07 UTC (Tg 1225)
- Card: WEB-119 (owner request)

## Owner's words
"When I try to send the SMS, it says the SMS is not switched on yet. When I click on the admin portal, where I would assume you're going to put all the switches and controls, it still shows me a 404 error on the Bookfront test website. I was wondering whether we should be moving the business scraping to the admin portal, like the switch to enable and disable scraping every day, because we don't need to give access to whoever is making the calls. once that is done, deploy live, release now."

## What to build
1. **Remove** the "Daily new businesses: On / Pause" switch (`components/leads/DailyPauseSwitch.tsx`) from `/leads`. Callers must not be able to change it. `/leads` may keep a read-only line ("Daily new businesses: On") or nothing — pick the cleaner one.
2. `/admin` gets a clear **"Controls"** section at the top with:
   a. **Daily new businesses** On/Pause (same `app_settings` row `leads_daily_paused`, `lib/leads/daily-pause.ts`; reuse `app/api/admin/daily` if it already does this). The API that flips it must require the **admin** cookie, not the leads cookie. Remove/lock the leads-cookie route that flips it.
   b. **"Text them the info" texts** On/Off: new `app_settings` row (e.g. `leads_text_info_on`), default **Off**. Sending works only when the env flag `LEADS_TEXT_INFO_ENABLED=1` **and** this switch is On. If the env flag is off, the admin switch shows "Locked off on the server" and can't be turned on. On `/leads`, the "not switched on yet" message should say "Texts are off. The owner can turn them on in the Admin portal."
   Admin-cookie only for both. Log who/when (actor "admin portal") like the existing pause.
3. EN/FR/ES for every new string.
4. No migration if `app_settings` already exists (migration 0009). If one is truly needed, stop and say so in the Result instead.

## Rules
- No deploy, no real texts. Don't change pricing, coupons, Stripe, or the leads search.

## Checks
- `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` green. Tests: leads cookie cannot flip either switch; admin cookie can; texts blocked unless env flag AND switch on.
- Screenshots 380 + 1280 px of `/admin` Controls and `/leads` header into `docs/test-reports/2026-12-03-r100/` (mocked data).
- Update `docs/STATUS.md`, WEB-119 to Review in `docs/BOARD.md`, `## Result` here.
