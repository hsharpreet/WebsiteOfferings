# H1 · Home page: show the texts replay too (two layouts to compare)
- From: owner Tg 1937 + 1939 (2026-12-10). Owner likes the home demo animation and wants the texts replay (`TextsReplay`, as on /messaging) on the home page too. Owner picked two layouts to compare side by side on two demo addresses. Keep the demo "up".

## Steps
- [ ] 1. Add a home layout setting read on the server: `HOME_TEXTS_LAYOUT` = `off` (default, today's home page) · `below` (option A: the demo stays where it is; right under it a "What your clients get" strip, EN + FR (ES may mirror EN), that plays the texts replay when scrolled into view) · `side` (option C: demo and texts side by side at ≥1024 px, stacked demo-then-texts on phones). Reuse the existing replay component, no copies; respect reduced motion. Heading/intro copy in both EN and FR, short, plain.
- [ ] 2. Tests for the three values (unknown → off) and the layout markup; check both layouts at 1440 and 390 px with Playwright screenshots into `docs/review/h1/`. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- Default must leave today's home page exactly as it is. No deploy (HQ deploys to the demo addresses). Stop and write Result if near the $2 cap.
