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


## Result
### Files changed
- `components/portal/PricingTable.tsx` — added `compact` mode (used on `/pricing`; default full mode stays unchanged for `/leads` and `/pricing/details`): keeps exact setup/monthly price stacks (`CHRISTMAS50` / `CHRISTMAS60`), displays 4 key included items per plan tile, and folds the rest of that tile's rows behind an accessible toggle button (`aria-expanded` / `aria-controls`) that opens inside the same tile.
- `components/portal/PricingView.tsx` — switched `/pricing` to `<PricingTable compact />`, replaced the long optional-extras / year-by-year / FAQ sections with one short line + link to `/pricing/details`, and kept `#custom-requests`, carrier note, legal links, and `app/pricing/page.tsx` JSON-LD untouched.
- `components/portal/PricingDetailsView.tsx` & `app/pricing/details/page.tsx` — new `/pricing/details` page using `PortalShell` header/footer, unique metadata/canonical, back links to `/pricing` (top and bottom), flat-price add-on packs (`+100 for $5`, `+100 for $29`), all 12 optional extras, how pricing is calculated (7-day cancellation + year-by-year), full unfolded plan comparison table, included/not-included, and FAQ.
- `lib/i18n/pricing-table.ts` & `lib/i18n/pages.ts` — added EN, FR, and ES strings for the tile toggle (`See everything included` / `Hide full details`), `/pricing` teaser + link (`Add-on packs and how pricing works`), and `/pricing/details` heading, lead, back link, and pack labels.
- `lib/seo.ts` — added `"/pricing/details"` to `PUBLIC_PATHS` (so it is included in `sitemap.xml`) with its own unique title, description, and canonical (`https://bookfront.ca/pricing/details`).
- `app/globals.css` — added mobile-first styles for `.pt-key-list`, `.pt-more-toggle`, `.pt-more-panel`, `.pt-details-banner`, and `.pt-details-back-wrap` (with `prefers-reduced-motion` support).
- `tests/unit/pricing-simplify.test.ts` & `lib/i18n/pricing-table.test.ts` — added 10 unit tests covering EN/FR/ES compact tiles, toggle `aria-expanded` and in-tile unfolding, full non-compact mode, `/pricing` link to `/pricing/details`, and `/pricing/details` content & back links; updated extras source assertions to check `PricingDetailsView.tsx`.
- `docs/test-reports/2026-12-03-r99/` — 8 before/after headless Chrome screenshots at 380 px and 1280 px (`before-pricing-*.png`, `after-pricing-closed-*.png`, `after-pricing-open-*.png`, `after-pricing-details-*.png`).
- `docs/STATUS.md` & `docs/BOARD.md` — logged Run 99 and moved `WEB-118` to Review.

### Checks
- `npm run lint`: 0 errors, 0 warnings.
- `npx tsc --noEmit`: clean.
- `npm test`: **914 passed (89 files)** (+10 tests; `lib/seo.test.ts` verified `/pricing/details` route file, metadata, canonical, sitemap, and `/pricing` JSON-LD).
- `npm run build`: green (82 static pages including `/pricing` and `/pricing/details` + Proxy).
- Headless Chrome verification at 380 px and 1280 px (EN, FR, ES):
  - **0 px horizontal overflow** on `/pricing` (closed & open) and `/pricing/details` across EN, FR, and ES; **0 console/page errors**.
  - Tile heights at 1280 px: `1,041 px` → `808–813 px` (`−22%`); at 380 px: `1,031–1,110 px` → `828–857 px` (`−20% to −23%`).
  - Full `/pricing` page height: `4,935 px` → `2,551 px` at 1280 px (`−48%`); `9,499 px` → `5,242 px` at 380 px (`−45%`).
  - Verified `/pricing` JSON-LD script intact and `/pricing/details` `<title>` and `<link rel="canonical">` present in production HTML.

### What's left
- Review the before/after screenshots in `docs/test-reports/2026-12-03-r99/` and deploy live when ready (not deployed by this run; no texts sent; prices, coupons, Stripe, and `/leads` untouched).
