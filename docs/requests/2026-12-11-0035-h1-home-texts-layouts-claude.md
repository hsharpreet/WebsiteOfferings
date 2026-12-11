# H1 · Home page: show the texts replay too (two layouts to compare)
- From: owner Tg 1937 + 1939 (2026-12-10). Owner likes the home demo animation and wants the texts replay (`TextsReplay`, as on /messaging) on the home page too. Owner picked two layouts to compare side by side on two demo addresses. Keep the demo "up".

## Steps
- [x] 1. Add a home layout setting read on the server: `HOME_TEXTS_LAYOUT` = `off` (default, today's home page) · `below` (option A: the demo stays where it is; right under it a "What your clients get" strip, EN + FR (ES may mirror EN), that plays the texts replay when scrolled into view) · `side` (option C: demo and texts side by side at ≥1024 px, stacked demo-then-texts on phones). Reuse the existing replay component, no copies; respect reduced motion. Heading/intro copy in both EN and FR, short, plain.
- [x] 2. Tests for the three values (unknown → off) and the layout markup; check both layouts at 1440 and 390 px with Playwright screenshots into `docs/review/h1/`. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- Default must leave today's home page exactly as it is. No deploy (HQ deploys to the demo addresses). Stop and write Result if near the $2 cap.

## Result
Done 2026-12-10 (card WEB-148). Not deployed.

**For HQ:** set `HOME_TEXTS_LAYOUT=below` on one demo address and `HOME_TEXTS_LAYOUT=side` on the other, as a run-time env var. Same build for both; restart, no rebuild. Unset or any other value = today's page.

**Changed**
- `lib/site/home-layout.ts` (new): reads the setting; unknown = off.
- `proxy.ts`: shows `app/home-layout/below` or `app/home-layout/side` (both new, static) at `/`; those paths 404 if opened directly.
- `components/portal/HomeView.tsx`, `components/after-hours/TextsReplay.tsx` (optional heading and intro; same component as /messaging).
- `app/styles/after-hours/ai.css`: side-by-side styles. `lib/i18n/pages.ts`: heading and intro, EN + FR (ES mirrors EN). `.env.example`.
- `tests/unit/h1-home-texts.test.ts` (new, 7 tests).

**Checked**
- `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1192 passed), `npm run build`: all pass.
- Screenshots `docs/review/h1/{below,side}-{1440,390}.png`, no sideways scroll. Starting a local server was blocked in this run, so `shoot.mjs` loads the built HTML from disk; the proxy switch is covered by unit tests only. Open each demo address once after deploying.
- Screenshots use reduced motion (all four texts shown). The animation on scroll is the existing component's behaviour and was not watched in a browser here.

**Choices made**
- "The demo" = the shop window with the dog at the top of the page.
- `side`: headline across the top, then demo left and texts right (the headline, demo and texts don't fit in three columns).

**Left**
- Owner picks a layout.
- Delete the unused folder `app/home-layout/[layout]/` (now a 404 stub; deleting was blocked).
- Existing bug, not from this change: the home page throws React hydration error #418 when reduced motion is on (`hydration-check.mjs` shows it with the setting off too).
- No separate qa-tester pass, and no subagents, to stay within the $2 cap.
