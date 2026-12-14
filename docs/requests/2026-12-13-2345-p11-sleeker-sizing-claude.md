# P11 · Sleeker sizing on laptop/desktop (it feels like "large phone size")
- From: owner, 13 Dec 2026: "It looks awesome, but it still feels like it's large phone size, even in the regular places. I want you to take the best design decisions, whatever people use. Let's make sure we don't have extra-large phone sizing." Also asked about A/A text-size buttons: HQ decision = no widget (browsers already zoom; WCAG 1.4.4 is met by rem-based type that scales with browser zoom/settings). Do after P10.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [ ] 0. Leftover from P10: the Home mobile bar line (lib/i18n/pages.ts home.mobileBarSub) still names CHRISTMAS60. Owner: do not show 60% next to 50% outside the order page. Change it to the CHRISTMAS50 line only (EN/FR/ES) and update pricing-table.test.ts.
- [ ] 1. Audit the type scale and spacing tokens (app/styles/after-hours/*, globals). On ≥1024 px use a normal desktop scale: body 16–17 px, h1 ~40–48 px, section padding and card padding reduced, max content width ~1120–1200 px, tiles in a grid instead of stacked. Phone sizes stay as they are. Use rem so browser zoom works. No horizontal overflow 320–1920 px.
- [ ] 2. Apply to /, /pricing, /request, /demos, /what-you-get. tsc, lint, vitest, build. Tick; `## Result` with before/after notes. No deploy.
