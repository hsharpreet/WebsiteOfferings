# WEB-089 step 6b · Per-shop booking settings: the /admin screen
- From: owner Tg 2273/2277 (15 Dec), agreed order. Follows step 6a (docs/requests/2026-12-16-0000-web089-step6a-shop-settings-api-claude.md, read its Result): model `lib/booking/settings.ts`, routes `/api/admin/booking/[shop]/settings` (GET/PUT, owner cookie), migration 0017 NOT applied (PUT returns 503 `storage_not_set_up` until it is).

## Steps
- [ ] 1. `/admin/booking/[shop]` page (owner-password cookie, same as other /admin pages; link it from /admin): sections Staff, Hours (per weekday, per staff or shop-wide), Closed dates, Services (name EN, name FR optional, length, buffer, price in dollars → cents, which staff), Slot grid, Accent colour (picker + hex), Shop phone. Loads with GET, saves with PUT, shows field errors from the 400 response next to the right field, and shows a clear banner "Saving isn't switched on yet (database step pending)" on 503 `storage_not_set_up`. Phone-friendly (owner checks it on a phone): one column under 640 px, big tap targets, no sideways scroll at 320 px. EN/FR labels like the rest of /admin.
- [ ] 2. A "Preview booking page" link opening `/book/<shop>` in a new tab. Unit/component tests for: dollars→cents, error mapping, 503 banner. tsc, lint, vitest, build. Tick; tick step 6 in docs/specs/WEB-089-inhouse-booking.md as "6b built; owner looks on a phone after deploy; 0017 waits for owner OK". `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.
