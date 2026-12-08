# r110b Fix: offer bar (and footer) hidden behind the old backdrop (deepseek)
- From: HQ review of r110 on the test site, 2026-12-08 01:05 UTC.
- **Bug:** on every marketing page the new amber offer line (`.ah-offer`, top of page) is invisible on desktop (1440) and phone (390). Cause found by HQ in the browser: the old glass-theme layer `div.backdrop.backdrop-clear` is `position: fixed; inset 0; z-index: 0; background rgb(14,18,20)` and paints over every block that is `position: static` — `.ah-offer` (static, z auto) and the site `footer` (static, z auto). The header (sticky, z 50) and `main` (relative, z 10) show fine.

## Steps
- [ ] 1. Under `.ah`, don't render the old backdrop (hide `.ah .backdrop` / skip it in `PortalShell` for `.ah` pages — demo 3 has no backdrop). Keep the backdrop for any non-`.ah` page that still uses it.
- [ ] 2. Make sure `.ah-offer`, the footer and the consent banner are visible: if needed give them `position: relative; z-index: 1`.
- [ ] 3. Add a Playwright or unit check that the offer line is not covered (e.g. `document.elementsFromPoint` at the offer text's centre lists `.ah-offer-line` before any `.backdrop`), or a CSS test asserting `.ah .backdrop { display:none }`.
- [ ] 4. `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Write `## Result`.

## Rules
- Only this fix; no other design changes. EN + FR unchanged. No deploy (HQ deploys).
