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


## Result

- **What changed (files):**
  - `lib/pricing.ts`: removed `PRICING.priorityLaunch` and set `discounted: false` on the `"priority"` quote line in `computeQuote`, so Priority build is a flat `$249` everywhere (never discounted by `CHRISTMAS` in quotes or Stripe checkout line items).
  - `components/portal/PricingTable.tsx`, `components/portal/PricingView.tsx`, `components/leads/LeadsView.tsx`: removed the "Ready to order?" aside and the Run-9 column select bar from `/pricing` so `/pricing` is a clean full-width 3-column comparison table (375 px per column at 1280 px); gave each column a `"Start with this plan"` CTA linking to `/request?plan=basic|booking|ai`; moved add-on packs into the table columns (`+100 for $5` extra texts on Booking & AI, `+100 for $29` extra AI minutes on AI, `✗` otherwise) with one flat-price note and removed the separate packs box; cleaned up Optional extras into scannable single-line rows with grey examples and right-aligned prices (Priority build `$249` flat with no discount/CHRISTMAS; Custom logo `from $49`); exported `CustomRequestsBand` and placed it as its own band **after** Optional extras on `/pricing` (and via `withCustom` on `/leads`); moved `Terms · Refund policy` links to the bottom of `/pricing`.
  - `components/intake/IntakeForm.tsx`: kept the 3 vertical plan tiles on `/request` step 2 and added the Run-9 select bar at the top of the selected tile (`"What's included"` smoothly expands details inline; `"See the demos"` opens `/demos#website`, `/demos#booking`, or `/demos#ai` in a new tab), respecting `prefers-reduced-motion`; updated Step 4 Priority build to render flat `PRICING.priorityFee` (`$249`, never `withCode`) and aligned Priority build + Custom logo (`from $49`) wording with `/pricing`.
  - `lib/i18n/pricing-table.ts`, `lib/i18n/pages.ts`, `lib/i18n/intake.ts`: updated all copy in **EN, FR, and ES** (Canadian spelling, `CHRISTMAS` appears once on `/pricing` in the green promo line, zero `CHRISTMAS` mentions on extras or packs note).
  - `app/globals.css`: widened `/pricing` flow via `:has(.pt)`, removed `.pt-order`/`.pt-bar`/`.pt-two`, styled `.pt-custom-band` and `.portal-extras`, and added `.cfg-bar`, `.cfg-bar-link`, `.cfg-tile-body`, `.cfg-details` styles with `prefers-reduced-motion` support.
  - `lib/pricing.test.ts`, `lib/checkout.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/intake-tiles.test.ts`: added/updated tests for flat `$249` priority build (quote + checkout), packs inside table, single `CHRISTMAS` on `/pricing`, Custom logo `from $49` (EN/FR/ES), Custom requests band placement, Terms/Refund bottom links, and `/request` step 2 select bar copy.
  - `docs/BOARD.md`, `docs/STATUS.md`: updated cards `WEB-049`, `WEB-050`, `WEB-051` and current status.

- **How it was checked:**
  - `npm run lint`: 0 errors (1 pre-existing `<img>` warning in `components/site/CarScrollScene.tsx`).
  - `npm run typecheck`: clean (`next typegen && tsc --noEmit`).
  - `npm test`: 26/26 files, **280/280 tests passed**.
  - `npm run build`: green (45/45 routes).
  - Headless Chrome verification against production `next start`:
    - `/pricing` in EN, FR, ES: `CHRISTMAS` count in `<main>` = **1**, no `.pt-order` or `.pt-bar`, 3 columns at 375 px (1280 px) / 661 px (768 px) / 319 px (380 px), 0 px horizontal overflow, packs in table, Priority `$249` flat, Custom logo `from $49`, Custom requests band below Optional extras, Terms & Refund links at bottom.
    - `/request` step 2 & step 4: preselected tile shows select bar at top, clicking `"What's included"` expands inline details and switching tiles moves the bar cleanly, `"See the demos"` links to `/demos#website|booking|ai`, 0 px horizontal overflow at 1280 / 768 / 380 px, and Step 4 with `CHRISTMAS` applied displays `+$249` flat (never `$99.60`) and `from $49` logo copy.
  - 13 screenshots saved in `docs/test-reports/2026-11-25-pricing/`:
    - `pricing-{light,dark}-{1280,768,380}.png`
    - `request-step2-{light,dark}-{1280,768,380}.png`
    - `request-step2-light-1280-details.png`

- **What's left:**
  - Owner visual review of the 13 screenshots in `docs/test-reports/2026-11-25-pricing/`.
  - Not deployed; no Stripe changes made.
