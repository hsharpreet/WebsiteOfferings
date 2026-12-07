# r111 Bookfront switches controllable from HQ (Settings → Bookfront) (antigravity)
- From: owner via terminal, 2026-12-07 ~17:40 UTC: "Let's move the admin panel for Bookfront to hq.truagenticai.com. We can call it 'Settings,' and underneath Settings it could be a sub-setting for Bookfront. We can have both switches to turn on text messages, and another setting to turn on web scraping for businesses every day."
- Both switches already exist here: the text-info switch (`lib/leads/text-info-switch.ts`, `app/api/admin/text-info/route.ts`, `/admin`, server lock `LEADS_TEXT_INFO_ENABLED`) and the weekday call-list switch (`lib/leads/daily-pause.ts`, `/leads`). This job adds a small, locked-down API so the HQ dashboard can read and flip them. The HQ page itself is HQDashboard request d14.

## Build
1. `GET /api/hq/settings` → `{ textInfo: {on, locked, updatedAt, updatedBy}, leadsDaily: {on, count, updatedAt, updatedBy} }`.
2. `POST /api/hq/settings` with `{ textInfo?: boolean, leadsDaily?: boolean, leadsCount?: 1–50 }`. Same rules as the existing switches: the server lock still wins for texts (if locked, refuse and say so); `updated_by = "HQ dashboard"`.
3. Auth: `Authorization: Bearer <HQ_SETTINGS_SECRET>` (new env var; missing = endpoint returns 404). Constant-time compare, no secret in logs, rate-limited, `Cache-Control: no-store`. Add the name to `.env.example` only.
4. Keep `/admin` and `/leads` switches working as they are (both places show the same state). Removing them is a later card after the owner has used HQ.
5. Tests for: no/wrong secret, locked texts, count bounds, both switches round-trip.

## Steps
- [x] 1. API + auth. - [x] 2. Tests. - [x] 3. Checks: lint, typecheck, unit tests, build. Write `## Result`.

## Rules
- No live deploy (HQ deploys test first, live only after the owner's "release"). Admin-only text, so English is enough (no FR/ES needed for an API).
- No paid services. Never print or commit a secret.

## Result
Built and verified (2026-12-07, unattended, Claude). No deploy, no secrets committed.

**Files changed**
- `app/api/hq/settings/route.ts` (new) — `GET/POST /api/hq/settings`. Auth is `Authorization: Bearer <HQ_SETTINGS_SECRET>` (constant-time, 404 when the env var is unset, per-IP rate limit 60/min, `Cache-Control: no-store` + `X-Robots-Tag: noindex, nofollow` on every response). GET returns `{ textInfo: {on, locked, updatedAt, updatedBy}, leadsDaily: {on, count, updatedAt, updatedBy} }`. POST accepts `{ textInfo?, leadsDaily?, leadsCount? }` (leadsCount integer 1–50); validates everything up front (no partial writes), refuses any `textInfo` change with `409 locked_off_on_server` when `LEADS_TEXT_INFO_ENABLED != "1"`, writes `updated_by = "HQ dashboard"`, then returns the fresh settings.
- `lib/hq/auth.ts` (new) — `hqSettingsEnabled()`, `isHqSecretValid()` (timing-safe), `HQ_ACTOR = "HQ dashboard"`, `HQ_RESPONSE_HEADERS`.
- `lib/leads/daily-pause.ts` — added `leads_daily_count` support: `LEADS_DAILY_COUNT_KEY`, `LEADS_DAILY_COUNT_MIN/MAX`, `clampLeadsCount()`, `readLeadsDailyCount()`, `setLeadsDailyCount()` (stored in the existing `app_settings` table; no migration needed). Existing pause functions untouched.
- `app/api/cron/leads/route.ts` — the weekday run now uses the stored count (`readLeadsDailyCount()`) instead of the env-only `leadsDailyCount()`; still falls back to `LEADS_DAILY` (default 30).
- `.env.example` — added `HQ_SETTINGS_SECRET=` (name only, no value).
- `proxy.ts` + `next.config.ts` — `/api/hq` and `/api/hq/:path*` get no-store/noindex (defence in depth).
- `/admin` and `/leads` switches are untouched; both still read the same `app_settings` rows (removing them is a later card).

**Tests added**
- `tests/unit/hq-settings-route.test.ts` — no secret (404), wrong/missing/non-Bearer secret (401), GET shape + no secret leak, `textInfo.locked` + 409 when locked, both-switch round-trip with the `HQ dashboard` actor, `leadsCount` bounds (0/51/-1/100/1.5/"25" → 400 `bad_count`), valid `leadsCount` round-trip, non-boolean `textInfo`/`leadsDaily` → 400.
- `tests/unit/leads-daily-pause.test.ts` — clamp, read/fallback, unavailable, write actor, insert.
- `tests/unit/cron-leads-route.test.ts` — mock updated for `readLeadsDailyCount`.

**How it was checked**
`npm run lint` 0/0 · `npx tsc --noEmit` clean · `npm test` **1056 passed (97 files)** · `npm run build` green.

**What's left**
HQ sets `HQ_SETTINGS_SECRET` (long random string) on the test site, deploys to TEST, calls `GET/POST /api/hq/settings` from the HQ dashboard, then the owner uses it. Live only after the owner says "release". Removing the `/admin` and `/leads` switches is a later card (after the owner has used HQ).

