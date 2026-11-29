# Run 61 (Claude): WEB-089 step 5 follow-up — visual check of the manage page `/m/<token>` at 380 px (local only)
- From: HQ review of Run 60 (PASS, 2026-11-28): "Visual check of /m/<token> at 380 px not started in the unattended run." Project rule: every screen is tested at 380 px before desktop.
- Agent: Frontend dev + QA

## Read first
- `docs/requests/2026-11-28-r60-booking-step5-texts-antigravity.md` (what was built), `docs/specs/WEB-089-inhouse-booking.md` step 5.
- `app/m/[token]/page.tsx`, `components/booking/ManageBooking.tsx`, `lib/i18n/manage.ts`, `lib/booking/manage.ts`, the dev repo helper `getDevBookingRepo()`.

## Do
1. Run the app **locally** (dev server). Create a booking in the in-memory dev repo (through `/api/book` with the flags the dev path needs, or a small dev-only seed), get its token.
2. Playwright at **380×800** (and 1280 desktop once): screenshot `/m/<token>` in **EN, FR, ES** for: view, the move flow (pick a new slot, confirm), the cancel flow (confirm dialog + cancelled state), an invalid/expired token.
3. Check: no horizontal scroll, tap targets ≥ 44 px, text not cut, FR/ES long strings fit, no cookie banner / GA / pixel on `/m/*`, page `noindex`. Fix any layout issue you find inside `components/booking/ManageBooking.tsx` / `app/m/*` only.
4. Add a Playwright e2e test for `/m/<token>` at 380 px (view + cancel) if the repo's e2e setup allows it without a live database.
5. Screenshots in `docs/test-reports/2026-11-29-web089-manage-page/` with a short README (what was checked, what was fixed).
6. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` all green.

## Hard rules
- **Local only. No deploy, no live texts, no Twilio, no Supabase migrations.** Don't change texts wording (it must match `docs/19b`). EN/FR/ES together. Never print secrets.
- Update `docs/STATUS.md` and the Result below.

## Result
**Partly done, browser check blocked.** Starting a dev server was denied (no approval surface), so no screenshots and the new e2e was not run.
- Changed: `components/booking/ManageBooking.tsx` (language buttons and Back button now >= 44 px tall); new `tests/smoke/manage-page.spec.ts` (380 px: view, tap targets, noindex, cancel, FR not-found; skips without a flag-on dev server).
- Checked: lint 0, typecheck clean, 620 tests, build green. Texts wording untouched.
- Left: run the dev server and the spec, take the EN/FR/ES screenshots. Steps in `docs/test-reports/2026-11-29-web089-manage-page/README.md`.
- Notion sync skipped: nothing was verified in a browser to mirror.

**HQ review (2026-11-29): FAIL, send back (small).** HQ ran the dev server (port 3061, BOOKING_SAVE_ENABLED=true) and `npx playwright test -c playwright.smoke.config.ts manage-page`: 2 passed, 2 failed (phone + desktop "view…then cancel"). Cause: `/api/book` creates the booking but `/m/<token>` shows "We couldn’t find that appointment". `getDevBookingRepo()` keeps the repo in a module variable (`lib/booking/save.ts:305`); Next dev loads route handlers and pages as separate module instances, so each gets its own empty repo. Fix: keep the dev repo (and the dev SMS store if it has the same pattern) on `globalThis` (e.g. `globalThis.__bookfrontDevRepo`), keep `resetDevBookingRepo()` working for unit tests. Don't run a dev server; HQ re-runs the smoke spec and takes the screenshots after.
