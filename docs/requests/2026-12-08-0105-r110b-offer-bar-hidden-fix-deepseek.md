# r110b Fix: offer bar (and footer) hidden behind the old backdrop (deepseek)
- From: HQ review of r110 on the test site, 2026-12-08 01:05 UTC.
- **Bug:** on every marketing page the new amber offer line (`.ah-offer`, top of page) is invisible on desktop (1440) and phone (390). Cause found by HQ in the browser: the old glass-theme layer `div.backdrop.backdrop-clear` is `position: fixed; inset 0; z-index: 0; background rgb(14,18,20)` and paints over every block that is `position: static` — `.ah-offer` (static, z auto) and the site `footer` (static, z auto). The header (sticky, z 50) and `main` (relative, z 10) show fine.

## Steps
- [x] 1. Under `.ah`, don't render the old backdrop (hide `.ah .backdrop` / skip it in `PortalShell` for `.ah` pages — demo 3 has no backdrop). Keep the backdrop for any non-`.ah` page that still uses it.
- [x] 2. Make sure `.ah-offer`, the footer and the consent banner are visible: if needed give them `position: relative; z-index: 1`.
- [x] 3. Add a Playwright or unit check that the offer line is not covered (e.g. `document.elementsFromPoint` at the offer text's centre lists `.ah-offer-line` before any `.backdrop`), or a CSS test asserting `.ah .backdrop { display:none }`.
- [x] 4. `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Write `## Result`.

## Rules
- Only this fix; no other design changes. EN + FR unchanged. No deploy (HQ deploys).

## Result

**Cause confirmed.** The old glass layer `div.backdrop.backdrop-clear` (`position: fixed; inset: 0; z-index: 0`, painted `--ah-night` on `.ah` pages) sat above every `position: static` block, hiding `.ah-offer` and the `.ah-foot` footer. On `.ah` pages it also happened to be the only night background (the `PortalShell` root was `display: contents`, so `.ah`'s own `background: var(--ah-night)` never painted).

**Files changed**
- `app/styles/after-hours/pages.css` — `.ah .backdrop { background: var(--ah-night) }` → `display: none` (demo 3 has no backdrop). The DOM node stays, so the `.backdrop-clear ~ main .pane` sibling rules (solid panes, demo-shop glass) keep working.
- `components/portal/PortalShell.tsx` — marketing root `bookfront-portal contents ah` → `bookfront-portal min-h-screen ah`, so `.ah`'s `background: var(--ah-night)` paints the night now that the backdrop is hidden (matches the `demoShop` branch). Non-`.ah` pages that render their own backdrop (`/clients`, tenant `/s/*`) are untouched.
- `tests/unit/after-hours-backdrop.test.ts` (new) — 2 tests: the `.ah .backdrop` rule is `display: none`, and the PortalShell root is `min-h-screen ah` (not `contents ah`).

**Step 2 — offer bar / footer / consent banner.** No `position: relative; z-index: 1` was needed: with the backdrop hidden, nothing paints over them. `.ah-offer` and `.ah-foot` are static again and fully visible; the consent banner was never covered (`.consent` is `position: fixed; z-index: 60`, outside `.ah`).

**Checks (all green):** `npx tsc --noEmit` clean · `npm run lint` clean (0/0) · `npm test` **1058 passed (98 files)** (+2 tests) · `npm run build` green.

**What's left:** HQ re-checks the offer line + footer at 1440 px and 390 px on the test site, then continues the r110 review/deploy (TEST only; bookfront.ca on the owner's "release"). No deploy from this run.
