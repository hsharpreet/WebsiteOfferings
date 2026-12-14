# P11 · Sleeker sizing on laptop/desktop (it feels like "large phone size")
- From: owner, 13 Dec 2026: "It looks awesome, but it still feels like it's large phone size, even in the regular places. I want you to take the best design decisions, whatever people use. Let's make sure we don't have extra-large phone sizing." Also asked about A/A text-size buttons: HQ decision = no widget (browsers already zoom; WCAG 1.4.4 is met by rem-based type that scales with browser zoom/settings). Do after P10.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [ ] 0. Leftover from P10: the Home mobile bar line (lib/i18n/pages.ts home.mobileBarSub) still names CHRISTMAS60. Owner: do not show 60% next to 50% outside the order page. Change it to the CHRISTMAS50 line only (EN/FR/ES) and update pricing-table.test.ts.
- [ ] 1. Audit the type scale and spacing tokens (app/styles/after-hours/*, globals). On ≥1024 px use a normal desktop scale: body 16–17 px, h1 ~40–48 px, section padding and card padding reduced, max content width ~1120–1200 px, tiles in a grid instead of stacked. Phone sizes stay as they are. Use rem so browser zoom works. No horizontal overflow 320–1920 px.
- [ ] 2. Apply to /, /pricing, /request, /demos, /what-you-get. tsc, lint, vitest, build. Tick; `## Result` with before/after notes. No deploy.

## Result
- [x] 0. `lib/i18n/pages.ts` home.mobileBarSub (EN/FR/ES) names CHRISTMAS50 only; `pricing-table.test.ts` now asserts CHRISTMAS60 is absent.
- [x] 1–2. Desktop scale (>=1024 px only, phones untouched), all rem:
  - `app/styles/after-hours/pages.css`: new `--ah-max` (1560 to 1160 px), gutter 32–64 px, body 17 px (was 19), lead ~19.5 px, h1 ~41–47 px (was up to 144 px), h2 ~32–38 px (was up to 81 px), h3 24 px, page title 34–40 px, section padding 56 px, grid gap 24 px, band 64 px, paragraph 66ch.
  - `base.css`, `pages.css`, `pricing.css`, `home.css`, `ai.css`: hard-coded 1560 px widths now use `var(--ah-max, 1560px)`.
  - `home.css`: hero h1 desktop clamp is 2.3–2.75rem (was up to 6.5rem). `pricing.css`: /pricing page/sub headings at desktop.
  - `tests/unit/r114-polish.test.ts` updated for the `--ah-max` variable.
- Checked: tsc, lint, vitest (1,309 pass), build all green. NOT checked in a browser (no tool for it here): please eyeball 1366 and 1920 px, and 320 px for overflow.
- Not done: tile-grid conversion of stacked sections (existing 12-col grids already apply at 960 px+); per-page tuning after the eyeball. No text-size widget (HQ decision).
