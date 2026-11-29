# WEB-089 step 5: manage page `/m/<token>` visual check (Run 61)

**Status: NOT DONE as a browser check. No screenshots exist.** Starting the dev server
(`BOOKING_SAVE_ENABLED=true next dev`) was denied by the unattended session's permission
system, so nothing was rendered in a browser. Nothing here claims a visual pass.

## What was done (code reading only)
- Read `ManageBooking.tsx`, the page and the chip classes against the 380 px rules.
- Fixed two tap targets under 44 px (`components/booking/ManageBooking.tsx`):
  EN/FR/ES switch buttons `min-h-8` -> `min-h-11 min-w-11`; the move-flow "Back" button `min-h-10` -> `min-h-11`.
- Added `tests/smoke/manage-page.spec.ts` (380 px): books via `/api/book` on a dev server, then checks
  no sideways scroll, every button >= 44 px, `noindex`, no cookie text, the cancel confirm and cancelled state,
  and the FR not-found card. It skips itself if the server answers 503 (flag off or production build). **Not run.**
- Gates: lint 0, typecheck clean, 620 tests pass, `npm run build` green.

## Still to do (needs a dev server)
1. `BOOKING_SAVE_ENABLED=true npm run dev`, then `BASE_URL=http://localhost:3000 npm run smoke -- manage-page`.
2. Screenshots at 380x800 (and 1280 once) in EN/FR/ES: view, move (pick slot, confirm), cancel confirm and cancelled, bad token.
3. Eyeball FR/ES long strings (the "Confirm move ..." button text wraps by design) and GA/pixel absence in the network tab.
