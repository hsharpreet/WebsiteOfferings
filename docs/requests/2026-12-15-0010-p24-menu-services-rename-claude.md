# P24 · Menu: "Plans" → "Services"; submenu "Services" → "Build your website"
- From: owner (terminal, 15 Dec 00:05 UTC), word for word: "On our Bookfront website, I see we have a header that says "Plans." Instead of "Plans," do you think we should call it "Services"? And then where we have the submenu item as "Services," that can be called something like "Build Your Website," ... I would like that rather than saying "Plans," because it's not plans."
- HQ agrees. Labels only, no route changes (/services keeps its URL).

## Steps
- [x] 1. Header (desktop + mobile menu): top item "Plans" → "Services" (FR "Services", ES "Servicios"). Inside its dropdown, the item currently "Services" (→ /services) becomes "Build your website" (FR "Créer votre site", ES "Cree su sitio web"). Other dropdown items unchanged. Header must still fit on one line at 1100–1920 px. Update tests that assert the old labels. tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
- Header top item "Plans" → "Services" (FR "Services", ES "Servicios"); dropdown item "Services" (/services) → "Build your website" (FR "Créer votre site", ES "Cree su sitio web"). Routes unchanged. One component feeds desktop and mobile.
- Files: `lib/i18n/pages.ts` (nav labels EN/FR/ES; ES "Plans" was untranslated, now fixed), `tests/unit/p19-hero-nav.test.ts` (new label test).
- Checked: tsc clean, lint 0 errors (3 old warnings), vitest 1345/1345, build OK.
- Left: not eyeballed in a browser at 1100–1920 px ("Services" is about as short as "Plans", so one-line fit is expected). Not deployed. Notion sync skipped: not run in this unattended session.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.
