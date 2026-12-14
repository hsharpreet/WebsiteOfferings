# P14 · Promo box polish (HQ browser check of P13 at 1280 px, dark theme)
- From: HQ, 14 Dec 2026 08:15 UTC. P13 fixed the overflow; two small things left.

## How to work
- Files: Read / Grep / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [ ] 1. The code input is too narrow: "CHRISTMAS50" shows as "CHRISTMAS5…". Make the input show the full code at 1280 and 390 px (e.g. put Apply under the input on the summary card, or use a slightly smaller monospace font with letter-spacing 0). The "✓ CHRISTMAS50 applied …" line renders dark green on the dark card (hard to read): use the light green (#86efac or the site's success-light token) on dark, dark green on light; check AA contrast. tsc, lint, vitest, build. Tick; `## Result`. No deploy.
