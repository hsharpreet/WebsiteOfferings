# Run 9 (Antigravity): /pricing polish before go-live

## Context (HQ's clean brief of the owner's dictated message, 2026-11-24 night)
The owner loves the new colours. The /pricing comparison table needs these changes before it goes live:

1. **Columns are too thin.** Each plan column should be about **2–2.5× wider**. The owner says the same table on the **/leads "Pricing table" tab looks clear, with good box widths**; match that look on /pricing. It must also look good on a phone and in a tall, narrow window (around 9:21). If three wide columns don't fit beside the order box, move the order box below the table on narrower screens, or let the columns scroll sideways with snap. Pick the cleanest option and keep everything readable.
2. **CHRISTMAS in one place only.** Remove every "with CHRISTMAS" from each column and from the intro under "Clear prices, no surprises". Instead, add **one highlighted line at the top** of the table, e.g. "Use code **CHRISTMAS**: 60% off setup and monthly fees when you pay 12 months up front", in the **same green** as the discounted prices. Keep the struck-through regular prices and the green discounted amounts as they are.
3. **Selecting a column:** tapping or clicking a plan column marks it selected and shows a small bar **at the top of that column** with two links: **"What's included"** (opens the details for that plan) and **"See the demos"** (links to the right demo on /demos). Selecting another column moves the bar there. Keyboard-accessible; subtle motion, respecting reduced motion.
4. **"Custom AI Receptionist only"** (order box button) stays. Add a short hint under it: "For businesses that already have a website."
5. Every text change in **English, French and Spanish**.

## Checks (all must pass)
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Screenshot /pricing in light and dark at 1280 px, 768 px and 380 px into `docs/test-reports/2026-11-25-pricing/`.
Don't deploy; no Stripe. Append a `## Result` to this file.

## Done means
The columns are clearly wider and readable at every size; "CHRISTMAS" appears once on /pricing (the green highlight line), with the discounted amounts still green; the select bar works; checks and the build pass.

## Result

### What changed (files)
- `components/portal/PricingTable.tsx` — Added one green top promo line (`CHRISTMAS` once), removed per-column `"with CHRISTMAS"` lines while keeping struck-through regular and green discounted prices, added click/tap + keyboard-accessible column selection (`aria-pressed`) with a top action bar (`What's included` inline details panel + `See the demos` link to `/demos#website`, `/demos#booking`, `/demos#ai`) using subtle `motion/react` transitions gated by `useReducedMotion()`, and added the `"For businesses that already have a website."` hint beneath `"Custom AI Receptionist only"`.
- `components/portal/DemosView.tsx` — Added `#ai`, `#website`, and `#booking` section anchors so `"See the demos"` links jump directly to the matching demo group.
- `app/globals.css` — Widened the `/pricing` Flow container (`1360 px`, `1580 px` at `>=1640 px`) and moved the order box below the table as a balanced horizontal strip below `1640 px`, expanding each plan column from ~192 px to **375 px** at 1280 px (~2× wider, matching `/leads`); clean stacked full-width cards at 768 px (horizontal label/value rows) and 380 px / 9:21; styled `.pt-promo` in the exact `--deal` green, `.pt-bar`, `.pt-details`, `.pt-order-hint`, `scroll-margin-top` on `.demo-cat`, and `prefers-reduced-motion: reduce` overrides.
- `lib/i18n/pricing-table.ts` & `lib/i18n/pages.ts` — Updated all copy in **English, French, and Spanish** (promo highlight line, per-plan included details, select bar labels, AI-only hint, and removed repeated `CHRISTMAS` mentions from `/pricing` intro, columns, packs note, extras, guarantee, years, and small print).
- `lib/i18n/pricing-table.test.ts` — Updated and added unit tests verifying the single `CHRISTMAS` occurrence across EN/FR/ES, plan details, bar labels, and AI-only hint.
- `docs/test-reports/2026-11-25-pricing/` — Saved 7 light/dark screenshots (`1280 px`, `768 px`, `380 px`, plus `pricing-light-1280-ai-details.png` showing the expanded details drawer).
- `docs/BOARD.md` & `docs/STATUS.md` — Updated `WEB-049` in Review and current status.

### How it was checked
- `npm run lint` — 0 errors (1 pre-existing `<img>` warning in `components/site/CarScrollScene.tsx`).
- `npm run typecheck` (`next typegen && tsc --noEmit`) — clean.
- `npm test` (`vitest run`) — 26 test files, **279/279 passed**.
- `npm run build` (`next build`, Next.js 16.4.6 Turbopack) — **green**, 45/45 static pages generated.
- Headless Chrome verification against production build at `1280×960`, `768×1024`, and `380×886` (9:21) in light and dark modes:
  - **0 px horizontal overflow** at all three widths; column widths `375 px` (1280 px), `661 px` (768 px), `319 px` (380 px).
  - Verified `CHRISTMAS` count = **1** inside `<main>` in EN, FR, and ES, and promo green matches discounted price green (`rgb(22, 101, 52)` light / `rgb(134, 239, 172)` dark).
  - Verified clicking/keyboard-selecting columns moves the top bar, toggles `"What's included"` details, and links `"See the demos"` to `/demos#website`, `/demos#booking`, and `/demos#ai`.

### What's left
- Owner visual review of the screenshots in `docs/test-reports/2026-11-25-pricing/`.
- No deploy and no Stripe changes were made (per brief).
