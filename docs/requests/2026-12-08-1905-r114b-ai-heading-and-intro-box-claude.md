# r114b Two misses from r114 (HQ review on the test site, 1366×768)
- From: HQ review 2026-12-08 19:05 UTC of r114 (`docs/requests/2026-12-08-1810-r114-site-polish-before-release-claude.md`). Owner asked for smaller headings on every page except home.

## Steps
- [ ] 1. `/ai-receptionist` hero heading "Humans need rest. Agents don't." is still the big home-size display type (5 lines filling the laptop screen). Use the same inner-page size as the other pages (`--ah-t-page`), so heading + first lines of text fit above the fold at 1366×768 next to the sample call. Phone too.
- [ ] 2. `/about` (and any other page using `PageIntro`): a dark rounded panel still sits behind the intro, starting inside the text column and ending at ~1175 px, so it looks like a misaligned box. Remove the panel background/border/radius from the intro (plain text on the page background), left edge aligned with the header logo like `/messaging`. Same for the `/demos` intro (on phone the panel shows too).
- [ ] 3. Update `tests/unit/r114-polish.test.ts` for both. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- Only these fixes. EN/FR text unchanged. No deploy.
