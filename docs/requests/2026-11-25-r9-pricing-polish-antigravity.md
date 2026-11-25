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
