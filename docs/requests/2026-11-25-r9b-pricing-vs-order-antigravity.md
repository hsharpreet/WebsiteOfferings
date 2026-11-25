# Run 9b (Antigravity): split /pricing (compare) from /request step 2 (choose). Runs after run 9.

## Context (HQ's clean brief of the owner's message, 2026-11-25 02:35 UTC)
The owner sees the **same thing on /pricing and on /request step 2**, so his feedback didn't land where intended. The new split:
- **/pricing = a comparison table only.** Wide plan columns (as run 9 makes them), for reading and comparing.
- **/request step 2 = choosing.** Keep the vertical plan tiles there (he likes them). The **select bar from run 9 ("What's included" / "See the demos" appearing at the top of the selected tile) belongs on /request step 2**, not /pricing.
This overrides run 9 where they differ.

## /pricing changes
1. **Remove the "Ready to order?" box** (the fourth column, right of "Pick your plan"). The table then uses the full width, with wider columns. Each plan column gets its own **"Start with this plan"** button linking to `/request?plan=<plan>`, preselected. Move the **Terms · Refund policy** links to the bottom of the page.
2. **Add-on packs go inside the table** as rows of the plan columns: texts "+100 for $5" (✗ for Business Website), AI minutes "+100 for $29" (✗, ✗, ✓ AI). Remove the separate "Add-on packs" box. Keep one small note: "Packs are flat prices; the CHRISTMAS discount doesn't apply."
3. **"Custom requests"** stays, but as its own band **after the table and the extras**, not glued under the packs: "Need something else? Premium AI voice, custom agents, animations, a hero video… Tell us and we'll quote it", with Contact us and 403-713-1007.
4. **Optional extras:** clean up and make them easy to read: one short line each, the price on the right, an example in grey. In particular:
   - **Priority build: $249**, no CHRISTMAS mention, no discount shown ("we'll build it first, live in about 2 business days").
   - **Custom logo: "from $49"** ("a logo designed for your business; more rounds of changes may cost more").
   - Keep the others that exist today, each with a one-line example.
5. "CHRISTMAS" still appears **only once on /pricing**, in the green highlight line (run 9). No CHRISTMAS on extras.

## /request step 2 changes
6. Keep the vertical plan tiles. Add the run-9 **select bar** here: when a tile is selected, a small bar at its top shows "What's included" (expands the details) and "See the demos" (opens the matching demo). Smooth and subtle, respecting reduced motion.
7. Priority build and logo on /request use the same wording and prices as /pricing (`lib/pricing.ts` is the source; check that priority $249 isn't discounted by CHRISTMAS in the quote, and that the logo shows "from $49").

## Rules and checks
Every text change in **EN, FR and ES**. `npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Screenshots of /pricing and /request step 2 in light and dark at 1280, 768 and 380 px into `docs/test-reports/2026-11-25-pricing/`. Don't deploy; no Stripe. Append a `## Result`.

## Done means
/pricing has no order box and wide columns, packs inside the table, a clean extras list, custom requests as a separate band; /request step 2 has the tiles with the select bar; priority $249 is flat everywhere; logo "from $49"; checks and build pass.
