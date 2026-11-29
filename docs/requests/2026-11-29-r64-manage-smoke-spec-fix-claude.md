# Run 64 (Claude): make `tests/smoke/manage-page.spec.ts` reliable (test-only change)
- From: HQ browser check of Run 61/62 (2026-11-29), notes in `docs/test-reports/2026-11-29-web089-manage-page/README.md`. The page works (EN/FR view, move, cancel at 380 px); the spec fails 2 of 4.
- Agent: QA

## Cause (found by HQ)
1. The spec clicks right after `waitUntil: "domcontentloaded"`, before React hydrates, so the "Cancel appointment" click does nothing on the dev server.
2. `page.getByRole("button")` also matches the Next dev-tools button ("Open Next.js Dev Tools") outside `<main>`, which skews the tap-target loop and index-based picks.

## Do
1. Wait for hydration before interacting: `waitUntil: "networkidle"`, or better a ready marker (e.g. the component sets `data-ready="true"` on its root after mount — only add this attribute if it's a one-line, behaviour-free change in `components/booking/ManageBooking.tsx`; otherwise use networkidle).
2. Scope every button query to `page.locator("main")`. Use accessible names per language only where the EN strings are asserted.
3. Keep the checks: no sideways scroll, buttons ≥ 44 px, `noindex`, no cookie text, cancel ask (h2) → "Yes, cancel it" → h1 "cancelled", FR not-found card.
4. Note in the spec header that `/api/book` rate-limits repeat bookings (`too_many`), so the spec should seed **one** booking per test and not loop more than needed.
5. `npm run lint`, `npm run typecheck`, `npm test`.

## Hard rules
- **Do not start a dev server** (HQ re-runs the spec). Test file only (plus the optional one-line `data-ready`). No deploy, no texts.
- Update `docs/STATUS.md` and the Result below.

## Result

## Result

- Changed: `tests/smoke/manage-page.spec.ts` only (networkidle waits, `main`-scoped button queries, one seed booking, stops on 429, header note on `too_many`). `data-ready` not added (would need component state). `docs/STATUS.md` updated.
- Checked: lint, typecheck and unit tests green. The Playwright spec was NOT run (no dev server allowed).
- Left: HQ re-runs the spec against a dev server with BOOKING_SAVE_ENABLED=true. Notion sync skipped.

**HQ review (2026-11-29): PASS.** HQ re-ran `BASE_URL=http://localhost:3061 npx playwright test -c playwright.smoke.config.ts manage-page` on a fresh dev server (BOOKING_SAVE_ENABLED=true): **4/4 passed** (phone + desktop). WEB-089 step 5 visual check closed (EN/FR screenshots; ES not-found card).
