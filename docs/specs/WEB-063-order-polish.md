# WEB-063: `/request` and `/pricing` polish from test-site review (Run 14)

Request: `docs/requests/2026-11-25-r14-order-polish-antigravity.md` · Builds on: `docs/specs/WEB-053-shorter-checkout.md` (Run 10) and `docs/specs/WEB-049-pricing-page.md` (Run 9b).

## Goal
Apply the owner's test-site feedback across `/request`, `/pricing`, `/onboarding`, site-wide copy (EN/FR/ES), and home videos before deploying to the test site.

## Scope
- **A. Domain (`.ca`) add-on**:
  - Change wording on `/request` Step 1 and `/pricing` to `.ca domain: from $5/mo` with grey line `"We check the name is free and confirm the price with you before we register it."` (EN/FR/ES).
  - Remove CHRISTMAS discount from `.ca domain`: remove `($2/mo with code)` on `/pricing`, set `discounted: false` on the `domain` line in `computeQuote` (`lib/pricing.ts`), remove `EXTRAS.managedDomainLaunch`, keep Stripe checkout and tests aligned, and align `/onboarding` domain copy with the same availability + price confirmation line.
- **B. Custom AI Receptionist tile and add-ons**:
  - Remove the `"Premium AI model"` checkbox from `"Add to your order"` and ensure `/request` never sends `ai_premium` to `/api/checkout` (keep backend env/price reading harmless).
  - Replace it with a short non-clickable note under the AI add-on / AI tile: `"Our Custom AI Receptionist books, moves and cancels appointments and texts confirmations. Need it to do more? Ask about a custom agent: Contact us."` (EN/FR/ES).
  - Re-word tile 3 so it clearly reads as a phone booking + text system.
  - Remove `"24/7"`, `"day and night"`, `"evenings and weekends"` wording across EN/FR/ES site copy (keep demo shops' own business hours unchanged); use `"on the hours you choose"` instead.
- **C. `"Special instructions or requests"`**:
  - Rename `"Need something else?"` to `"Special instructions or requests"` (FR/ES equivalents), placeholder `"Instructions or comments for us"`, keeping `"Or contact us"` on all three tiles.
- **D. Step-change skeleton (step panel only)**:
  - On arrival at `/request` and on every step change (Next / Back), show a grey shimmer skeleton in the shape of the active step panel for ~1.2 s (static skeleton for 0.4 s under `prefers-reduced-motion`).
  - Only the step panel is skeletonized; header, backdrop, progress bar, and the right-hand `"Your plan"` box stay rendered. Does not block browser Back or lose drafts. Not shown on Step 3 → Stripe redirect.
- **E. `"Your plan"` sidebar on Step 1**:
  - Move `"Code CHRISTMAS applied −$..."` above the first divider in normal font size; make the `"Today"` total bigger and placed between two divider lines (matching Step 3).
  - Order the CHRISTMAS checkbox (`"Pay for the year with CHRISTMAS"`) before the Year 1 amount and Year 2 line together (no checkbox in between), with `"30% off"` in green (`.deal-now`).
- **F. Home videos**:
  - Copy `media/home-videos/renders/{ai-call,demo-sites}.{mp4,jpg}` into `public/videos/` and verify playback, aspect ratio, and poster fit in both themes.

## Steps
- [x] 1. Inspect codebase and write `docs/specs/WEB-063-order-polish.md`
- [x] 2. Update `lib/pricing.ts`, `lib/checkout.ts` (if needed), and `lib/i18n/legal.ts` so `.ca domain` is `discounted: false` (no CHRISTMAS discount)
- [x] 3. Update EN/FR/ES copy across `lib/i18n/intake.ts`, `lib/i18n/pages.ts`, `lib/i18n/pricing-table.ts`, `lib/i18n/onboarding.ts`, `lib/i18n/support.ts`, `app/ai-receptionist/page.tsx`, `components/demo-shop/DemoShopView.tsx`, and `lib/leads/*` (domain wording, tile 3, custom-agent note, special instructions, remove all 24/7 / day-and-night / evenings-and-weekends copy)
- [x] 4. Update `components/intake/IntakeForm.tsx` and `app/globals.css`: remove Premium AI checkbox + strip `ai_premium`, add non-clickable custom-agent note, redesign Step 1 `"Your plan"` sidebar (hierarchy, dividers, order, green 30% off), and add 1.2 s / 0.4 s step-panel-only skeleton loader
- [x] 5. Update `components/portal/PricingView.tsx` (`.ca domain` from `$5/mo`, no CHRISTMAS bracket) and copy approved dark home videos into `public/videos/`
- [x] 6. Update unit tests (`lib/pricing.test.ts`, `lib/checkout.test.ts`, `lib/intake-tiles.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/i18n/prices-copy.test.ts`) and run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
- [x] 7. Verify in headless Chrome (1280 px & 380 px, light & dark, EN/FR/ES), verify home videos play, capture screenshots in `docs/test-reports/2026-11-25-order-polish/`, and run grep proof for 24/7 / day-and-night removal
- [x] 8. Tick all steps, add `WEB-063` to `docs/BOARD.md` (Review), update `docs/STATUS.md`, and append `## Result` to `docs/requests/2026-11-25-r14-order-polish-antigravity.md`
