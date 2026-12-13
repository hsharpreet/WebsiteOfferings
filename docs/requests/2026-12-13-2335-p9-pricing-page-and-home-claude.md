# P9 · /pricing shows 50%-off prices only (no 60%) · homepage price moves up, Still Water and Year-2/Google line removed
- From: owner, 13 Dec 2026. Word for word: docs/requests/2026-12-13-2330-owner-notes-pricing-order-home-demos.md. Do after P8 (read its Result).
- Rules: no competitor names/logos/links. EN + FR together. Promo-dependent text must switch back to regular prices automatically after the promo ends (existing christmasPromoVisible).

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.

## Steps
- [ ] 0. Leftovers from HQ check of P8 on test (390 px): (a) Step 1 intro still says "Regular prices are shown below — apply CHRISTMAS50 … or CHRISTMAS60 … on the Pay step": change to say CHRISTMAS50 is already applied and the yearly CHRISTMAS60 option is below. (b) The "CHRISTMAS50 applied" box is amber/orange: owner wants applied codes GREEN (box border/tint + text), CHRISTMAS60 button can stay neutral. (c) Remove the "Year 2: $x/mo when you renew the year (30% off)" line from the order tiles (owner: not needed; keep it in Terms/pricing details only). EN + FR. Tests.
- [ ] 1. /pricing: every product card shows the CHRISTMAS50 price as the main price (regular struck through, "with CHRISTMAS50" label, green), setup and monthly. Remove the 60% rows/mentions from /pricing entirely (keep 60% only on the order page button and in Terms/offer terms). Website + Booking card: show the build (Website $X + Booking $Y − 10% bundle = total). Tests.
- [ ] 2. Homepage: move the "from $20/mo" line up, directly above the Build Your Website button next to the running demo. Lower down, the Custom Website and Custom Website + Booking prices show regular struck through → CHRISTMAS50 price, with the code shown right there. Remove the Google icon + "Year 2: 30% off" line from the homepage (keep the renewal rule on /pricing details and Terms). Remove the Stillwater Massage Studio demo section from the homepage (keep the route/files). Tests, tsc, lint, vitest, build. Tick; `## Result`. No deploy.
