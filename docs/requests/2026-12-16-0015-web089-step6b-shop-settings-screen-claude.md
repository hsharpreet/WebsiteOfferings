# WEB-089 step 6b · Per-shop booking settings: the /admin screen
- From: owner Tg 2273/2277 (15 Dec), agreed order. Follows step 6a (docs/requests/2026-12-16-0000-web089-step6a-shop-settings-api-claude.md, read its Result): model `lib/booking/settings.ts`, routes `/api/admin/booking/[shop]/settings` (GET/PUT, owner cookie), migration 0017 NOT applied (PUT returns 503 `storage_not_set_up` until it is).

## Steps
- [x] 1. `/admin/booking/[shop]` page (owner-password cookie, same as other /admin pages; link it from /admin): sections Staff, Hours (per weekday, per staff or shop-wide), Closed dates, Services (name EN, name FR optional, length, buffer, price in dollars → cents, which staff), Slot grid, Accent colour (picker + hex), Shop phone. Loads with GET, saves with PUT, shows field errors from the 400 response next to the right field, and shows a clear banner "Saving isn't switched on yet (database step pending)" on 503 `storage_not_set_up`. Phone-friendly (owner checks it on a phone): one column under 640 px, big tap targets, no sideways scroll at 320 px. EN/FR labels like the rest of /admin.
- [x] 2. A "Preview booking page" link opening `/book/<shop>` in a new tab. Unit/component tests for: dollars→cents, error mapping, 503 banner. tsc, lint, vitest, build. Tick; tick step 6 in docs/specs/WEB-089-inhouse-booking.md as "6b built; owner looks on a phone after deploy; 0017 waits for owner OK". `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Result
**Built (2026-12-15), not deployed.**

**Changed**
- New: `app/admin/booking/[shop]/page.tsx`, `components/admin/ShopSettingsForm.tsx`, `components/admin/StorageBanner.tsx`, `lib/admin/booking-form.ts`, `lib/i18n/admin-booking.ts`, `tests/unit/admin-booking-form.test.ts`.
- Edited: `app/admin/page.tsx` and `components/admin/AdminView.tsx` ("Booking settings" shop list), `app/globals.css` (`.shopset` styles).

**Checked:** tsc, lint (0 errors; 3 old warnings in `media/`), vitest 1391/1391, build. A read-only qa-tester pass (Haiku) found two issues, both fixed: unticking "own hours" now asks first, and the form is locked while saving. After those two edits only tsc, lint and the two admin test files were re-run. **Not looked at in a browser**, so 320 px is checked by reading the CSS only.

**Choices made**
- Built in the main session, then one cheap QA agent, because of the $2 run cap.
- Labels are EN/FR (Spanish shows English). Field error messages come from the server in English.
- The 503 banner shows after pressing Save (at the top and next to the button); loading cannot tell that 0017 is missing.
- A closing time of 00:00 means midnight.
- Removing a person or service asks for confirmation and says to check upcoming bookings; it does not look them up.
- Price accepts `45.50`, `45,50` or `$1,200`; anything else is rejected, not cleared.
- One build command was refused by permissions (a shell variable added for the exit code); the plain `npm run build` ran and passed.

**Left:** owner looks on a phone after deploy; owner OK to apply migration 0017 (saving stays off until then); security review of the settings route before deploy.
