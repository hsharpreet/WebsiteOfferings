# P7 · Offer bar: one line on phones (HQ found the cause)
- From: HQ check of bookfront-test at 375 px after P6, 13 Dec 2026. Owner wants the offer bar on ONE line.

## Cause (verified by HQ)
In `app/styles/after-hours/base.css`, `.ah-offer-line a { display: block; … }` (specificity 0,1,1) beats `.ah-offer-desktop { display: none; }` (0,1,0). So on phones BOTH the long desktop text and the short phone text show (4 lines). Same on desktop for `.ah-offer-phone { display:none }` inside the 720px media query.

## How to work
- Files: Read / Grep / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build` (exactly).

## Steps
- [ ] 1. Fix the show/hide rules with matching specificity (e.g. `.ah-offer-line .ah-offer-desktop { display:none }` and `.ah-offer-line .ah-offer-phone { display:block }`, swapped at ≥720px). Remove the duplicate `.ah-offer-phone` rule. Make the phone line `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` so it can never wrap. Add a unit/DOM test if the project has one for OfferBar. Run tsc, lint, vitest, build. Tick; `## Result`. No deploy.
