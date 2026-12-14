# P20 · Pricing page: "See everything included" → a small underlined "Details" link
- From: owner (Telegram 14 Dec 17:33 UTC), word for word: "for the pricing tab. Can we switch where it says see everything included to something like details and act it like a hyperlink so I click on it and the same thing opens as it's doing already there, but I just don't want it to be bold and wide and a drop down. It can just be like details and an underlined link."

## Steps
- [x] 1. On /pricing, replace each wide bold "See everything included" toggle with a small inline text link "Details" (normal weight, underlined, amber/link colour; "Hide details" when open), no chevron/box/full-width button. Clicking opens the same list in place as now. Keep it a <button> (or <details>/<summary> styled as a link) with aria-expanded, focus ring kept. This underline is intended (exception to the no-underline home rule). EN "Details"/"Hide details", FR "Détails"/"Masquer les détails" (+ES). Update tests; tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
- Changed: `components/portal/PricingTable.tsx` (chevron removed, plain text button, still aria-expanded), `app/globals.css` + `app/styles/after-hours/pricing.css` (small, normal weight, underlined, amber link; focus ring kept), `lib/i18n/pricing-table.ts` (EN "Details"/"Hide details", FR "Détails"/"Masquer les détails", ES "Detalles"/"Ocultar detalles").
- Checked: tsc clean, lint 0 errors, vitest 1339 pass (existing test reads the copy, so it follows the new text), build OK. Not eyeballed in a browser; no deploy.
- Left: owner to look at /pricing at 380 px.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.
