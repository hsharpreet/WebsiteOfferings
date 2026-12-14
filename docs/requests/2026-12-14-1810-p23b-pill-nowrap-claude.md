# P23b · Hero pill still wraps to 2 lines (nowrap is overridden)
- HQ browser check on test 14 Dec 18:10 UTC: `.ah-from-pill` computed `white-space: normal` (not nowrap) → 2 lines at 320 px and at 1920 px (height 54–55 px). Same cause as P7b offer bar: a more specific `.ah p` / `.ah-from` rule wins.
## Steps
- [x] 1. Make it win: e.g. `.ah p.ah-from-pill, .ah .ah-from.ah-from-pill { white-space: nowrap; text-wrap: nowrap; max-width: none; }` (check which rule sets white-space/text-wrap on `.ah p`/`.ah-from` and beat its specificity). Add a test that reads the CSS and asserts the selector. tsc, lint, vitest, build. Tick; `## Result`. No deploy.
## How to work
- Files: Read / Grep / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Result
- `app/styles/after-hours/home.css`: new `.ah p.ah-from-pill, .ah .ah-from.ah-from-pill { white-space: nowrap; text-wrap: nowrap; max-width: none; }` (0,2,1 beats `.ah p` 0,1,1 in base.css/pages.css). Test added in `tests/unit/r114-polish.test.ts`.
- Checked: tsc, lint (0 errors), vitest 1,344 passed, build OK. Not deployed, not browser-verified.
- Left: HQ re-checks computed `white-space` at 320 and 1920 px after deploy.
