# J4 · Inner-page intro text a touch lighter
- From: HQ review of r115a (owner wants sleek like truagenticai.com, body 18px). Inner-page intro/lead text is now ~22px at 1440.

## Steps
- [ ] 1. In the r115a inner-page rules (`app/styles/after-hours/pages.css`), set intro/lead text to ~19–20px desktop (17px phone) and card body to 16–17px; keep home, /pricing, /request untouched.
- [ ] 2. Update the r115a/r114 polish tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- CSS only. No deploy.
