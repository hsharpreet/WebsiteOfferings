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


## Result

### What changed
- **Removed daily scraping switch from `/leads` and locked leads-cookie writes:**
  - `components/leads/LeadsView.tsx`: removed `<DailyPauseSwitch />` so `/leads` starts cleanly with the call-list header and callers cannot change scraping.
  - `components/leads/DailyPauseSwitch.tsx`: removed unused file (replaced by admin-only `AdminControls`).
  - `app/api/leads/daily/route.ts`: locked `POST` to return `403 { error: "admin_only" }` for `bf_leads` (and `401` unauthenticated), removing `setLeadsDailyPause` so a leads cookie can never flip the switch; `GET` remains read-only behind `bf_leads`.
- **Added `/admin` "Controls" section + info-texts On/Off switch (reusing existing `app_settings` from migration `0009` — no new DB migration needed):**
  - `lib/leads/text-info-switch.ts`: reads/writes `app_settings` key `leads_text_info_on` (default **Off** when row or table is missing; actor `"admin portal"`), computing `active = envEnabled && available && enabled`.
  - `app/api/admin/text-info/route.ts`: `bf_admin`-only `GET`/`POST` route (`404` when `ADMIN_PASSWORD` unset, `401` without `bf_admin` or with `bf_leads`, `409 locked_off_on_server` when `LEADS_TEXT_INFO_ENABLED !== "1"`, `Cache-Control: no-store`, `X-Robots-Tag: noindex, nofollow`), logging `"admin portal"` + timestamp.
  - `app/api/leads/text-info/route.ts`: now requires `LEADS_TEXT_INFO_ENABLED=1`, `VOIPMS_*` keys, **and** `readLeadsTextInfoSwitch().active === true` before reading `call_list` or sending any SMS.
  - `components/admin/AdminControls.tsx` & `components/admin/AdminView.tsx` & `app/globals.css`: new **"Controls"** section at the top of `/admin` containing both **Daily new businesses** (On/Pause via `/api/admin/daily`) and **"Text them the info" texts** (On/Off via `/api/admin/text-info`, showing `"Locked off on the server"` and disabling the button when the env flag is off), with audit timestamps (`by admin portal`) and 0 px overflow at 380 px & 1280 px.
  - `lib/i18n/admin-controls.ts`, `lib/i18n/leads-list.ts`, `lib/leads/text-info.ts`, `.env.example`: EN/FR/ES strings for every new control label/status/log and updated `/leads` off message (`"Texts are off. The owner can turn them on in the Admin portal."`).
- **Tests:**
  - Added `tests/unit/leads-text-info-switch.test.ts` and `tests/unit/admin-controls.test.ts`.
  - Updated `tests/unit/leads-daily-route.test.ts`, `tests/unit/admin-route.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/admin-page.test.ts`, `tests/unit/leads-call-lists.test.ts`, and `tests/unit/proxy.test.ts`.
- **Docs & screenshots:**
  - `docs/test-reports/2026-12-03-r100/` (`admin-controls-1280.png`, `admin-controls-380.png`, `admin-controls-locked-1280.png`, `admin-controls-locked-380.png`, `leads-header-1280.png`, `leads-header-380.png`).
  - Updated `docs/STATUS.md` and moved `WEB-119` to Review in `docs/BOARD.md`.

### How it was checked
- `npm run lint`: 0 errors, 0 warnings.
- `npx tsc --noEmit`: clean.
- `npm test`: **927 passed across 91 files** (+13 tests verifying: `bf_leads` cannot flip `/api/leads/daily`, `/api/admin/daily`, or `/api/admin/text-info`; `bf_admin` flips both with actor `"admin portal"`; `POST /api/leads/text-info` blocks unless both `LEADS_TEXT_INFO_ENABLED=1` and `leads_text_info_on` are on; `/admin` shows `"Locked off on the server"` and blocks `POST` with `409` when env flag is off; `/leads` renders no daily switch and shows EN/FR/ES admin-portal off message).
- `npm run build`: green (83 static pages + Proxy).
- Headless Chrome screenshots at 380 px and 1280 px (`docs/test-reports/2026-12-03-r100/`): mocked data, 0 px horizontal overflow, 0 console/page errors, visually inspected.

### What's left
- **No DB migration needed** (reuses existing `app_settings` table from migration `0009`).
- **Not deployed, no real texts sent.** Before/during HQ deploy:
  1. Set `ADMIN_PASSWORD` (≥ 12 chars, different from `LEADS_PASSWORD`) on the server — that is why `/admin` returned 404 on the test site.
  2. Set `LEADS_TEXT_INFO_ENABLED=1` (with `VOIPMS_*` keys) on the server when ready to unlock the `/admin` info-texts switch; the switch defaults to **Off** until the owner turns it On in `/admin`.
  3. Deploy live per owner's go-ahead.
