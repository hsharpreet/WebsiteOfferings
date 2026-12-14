# P14 · Promo box polish (HQ browser check of P13 at 1280 px, dark theme)
- From: HQ, 14 Dec 2026 08:15 UTC. P13 fixed the overflow; two small things left.

## How to work
- Files: Read / Grep / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [x] 1. The code input is too narrow: "CHRISTMAS50" shows as "CHRISTMAS5…". Make the input show the full code at 1280 and 390 px (e.g. put Apply under the input on the summary card, or use a slightly smaller monospace font with letter-spacing 0). The "✓ CHRISTMAS50 applied …" line renders dark green on the dark card (hard to read): use the light green (#86efac or the site's success-light token) on dark, dark green on light; check AA contrast. tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
- **Changed (`app/globals.css` only):** `.cfg-code-row` is now a one-column grid, so the input is full width of the summary card and Apply sits under it (full width, 44 px). The input should show the whole code at 390 and 1280 px.
- **Contrast:** the applied line was dark green on the dark card because the dark rules only followed `prefers-color-scheme`, not the manual `[data-theme="dark"]`. Dark rules now cover both. `#86efac` on dark (about 10:1), `#14532d` on light (about 9:1). Both pass AA.
- **Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1,319 passed), `npm run build` all green.
- **Left:** not browser-checked (unattended); HQ to eyeball /request at 390 and 1280 px in dark. Not deployed. Notion sync skipped: unattended run, tools limited to the four listed commands.
