# Run 8 (Antigravity): WEB-052 light/dark theme (palettes C + B) and the CHRISTMAS bonus-minutes fix

## Context (HQ's clean brief)
The owner and his wife picked two palettes from `docs/research/2026-11-24-palette-options.md`:
- **Light mode = option C** (warm paper + brass).
- **Dark mode = option B** (Townhome stone).
They want a **light/dark switch at the top of the site** (in the header, next to Language). Use the exact hex values and the 18 px type scale from that file.

## Do
1. Put both palettes in CSS variables in `app/globals.css` (`:root` / `[data-theme="light"]` and `[data-theme="dark"]`), mapped onto the existing variables (`--night`, `--ice`, `--chrome`, `--accent-fill`, etc.), so components don't need rewriting. Replace hard-coded colours where they break a theme.
2. Default: follow the visitor's device setting (`prefers-color-scheme`). The switch overrides it and is remembered (localStorage). Avoid a flash of the wrong theme on load (set `data-theme` before paint). Accessible label in **EN/FR/ES**.
3. Body text 18 px (root), per the palette file's scale. Check that nothing overflows at 380 px.
4. Demo sites under `/s/*` and the demo-shop keep their own themes. Only the Bookfront site chrome changes.
5. **Bonus minutes fix (owner, 2026-11-24):** the Custom AI Receptionist includes **200 minutes a month**; **with the CHRISTMAS code, +100 bonus minutes every month**. Today `lib/pricing.ts` gives 300 to everyone. Make the quote, order summary, /pricing table, emails and tests match (EN/FR/ES).
6. **Rule: every customer-facing text change is made in English, French and Spanish.**

## Checks (all must pass)
`pnpm lint`, `pnpm typecheck`, `pnpm test`, **`pnpm build`**. If a browser is available, screenshot `/`, `/pricing` and `/request` step 2 in both themes at 1280 px and 380 px into `docs/test-reports/2026-11-24-theme/`.
Don't deploy; no Stripe. Append a `## Result` to this file: files changed, checks run, anything left.

## Done means
The switch works on every Bookfront page in both themes, text contrast matches the palette file, the build passes, and the 200 + 100-with-CHRISTMAS rule is the same everywhere.
