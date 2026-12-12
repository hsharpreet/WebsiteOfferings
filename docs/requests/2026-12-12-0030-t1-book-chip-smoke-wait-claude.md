# T1 · Smoke check book-chip: wait until the page is ready before clicking
- From: HQ, 2026-12-11. On bookfront.ca the check clicked "Fresh fade" before the page was interactive, so no times appeared and it timed out (2 fails). A real tap works (checked twice with networkidle).

## Steps
- [x] 1. `tests/smoke/book-chip.spec.ts`: load with `waitUntil: "networkidle"` and wait for the times heading ("Pick a time" / FR) after choosing the service, before clicking a time. No app code changes. `npx tsc --noEmit`, `npm run lint`. Tick; `## Result`. Keep it small (≤ $0.50).

## Result
- Changed `tests/smoke/book-chip.spec.ts` only: `goto` uses `waitUntil: "networkidle"`, and after choosing service/staff it waits for the times heading (EN/FR/ES) before clicking a time.
- Checked: `npx tsc --noEmit` and `npm run lint` clean. Not run against bookfront.ca (unattended, no live run).
- Left: re-run the smoke check on bookfront.ca to confirm.
