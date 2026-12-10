# J4 · Inner-page intro text a touch lighter
- From: HQ review of r115a (owner wants sleek like truagenticai.com, body 18px). Inner-page intro/lead text is now ~22px at 1440.

## Steps
- [x] 1. In the r115a inner-page rules (`app/styles/after-hours/pages.css`), set intro/lead text to ~19–20px desktop (17px phone) and card body to 16–17px; keep home, /pricing, /request untouched.
- [x] 2. Update the r115a/r114 polish tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- CSS only. No deploy.

## Result
**Changed**
- `app/styles/after-hours/pages.css`: intro/lead text 17px phone to about 19.3px at 1440 (was about 22.5px; the root size is 18px). Card text 16.5px (was about 19px). Section leads use the intro size.
- `tests/unit/r114-polish.test.ts`: expects the new sizes.

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1165 passed), `npm run build` all pass. Home, /pricing and /request are left alone by selector scope; not checked in a browser.

**Left:** look at /services, /about and /support at 1440 and 390 px, then deploy.
