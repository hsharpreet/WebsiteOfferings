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
- [ ] 1. API + auth. - [ ] 2. Tests. - [ ] 3. Checks: lint, typecheck, unit tests, build. Write `## Result`.

## Rules
- No live deploy (HQ deploys test first, live only after the owner's "release"). Admin-only text, so English is enough (no FR/ES needed for an API).
- No paid services. Never print or commit a secret.
