# r99 Simpler /pricing: 3–5 key points per plan tile + "See everything included", add-on packs move to /pricing/details
- From: owner via Telegram, 2026-12-03 04:30 UTC (Tg 1203)
- Card: WEB-118 (HQ approved, owner request)

## Owner's words
"On the pricing tab, I got feedback that the comparison tables are too clumsy or have too much information, so we want to simplify it. We are going to put the main comparison features or the things included in that tile or pack on the top, which could be between three and six, maybe three and five, and then we can have a small arrow or a collapsible field. That's how I imagine it, but feel free to make the adjustment as you think is more appropriate. That window would open and give the rest of the detail that we have in the same tile. The same thing goes for the table underneath, which talks about additional packs and their pricing and how it's calculated. It can very well be moved into a sub-page of /pricing/details, something like this, or it could be a collapsible field in its own. I wouldn't put it as a collapsible field, but a link for more details can lead it to a separate page, I guess."

## What to build
1. Each plan tile on `/pricing`: price block stays as is (incl. CHRISTMAS50/60 lines), then the **3–5 most important included items** visible, then a small toggle "See everything included ▾" (`<details>`/button with aria-expanded) that opens the rest of that tile's current list **inside the same tile**. Nothing removed, only folded. Pick the top items by what a shop owner decides on (site, booking, AI receptionist minutes, texts, setup/monthly).
2. Comparison table / add-on packs / "how it's calculated" section: move to a new page **`/pricing/details`**. On `/pricing` leave one short line + link "Add-on packs and how pricing works →". `/pricing/details` gets the same header/footer, its own title/description/canonical, is added to `sitemap.xml`, and links back to `/pricing`.
3. Keep JSON-LD prices on `/pricing` correct (from `lib/pricing.ts`). No price or wording changes beyond moving/folding.
4. **EN, FR and ES together** for every new string (toggle label, link, details page heading).
5. Mobile first: check 380 px and 1280 px, no horizontal overflow; tiles must be clearly shorter than today.

## Rules
- Don't change prices, coupons, Stripe, `/leads`, or anything outside pricing pages + sitemap + i18n + tests.
- No deploy, no texts.

## Checks
- `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build` all green.
- Screenshots before/after at 380 and 1280 px (tile closed + one tile open + /pricing/details) into `docs/test-reports/2026-12-03-r99/`.
- Update `docs/STATUS.md`, put WEB-118 in Review on `docs/BOARD.md`, add `## Result` here (files, checks, what's left).
