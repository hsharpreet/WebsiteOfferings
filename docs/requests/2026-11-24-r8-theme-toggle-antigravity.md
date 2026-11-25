# Run 8 (Antigravity): WEB-052 light/dark theme (palettes C + B) and the CHRISTMAS bonus-minutes fix

## Context (HQ's clean brief)
The owner and his wife picked two palettes from `docs/research/2026-11-24-palette-options.md`:
- **Light mode = option C** (warm paper + brass).
- **Dark mode = option B** (Townhome stone).
They want a **light/dark switch at the top of the site** (in the header, next to Language). Use the exact hex values and the 18 px type scale from that file.

## Do
1. Put both palettes in CSS variables in `app/globals.css` (`:root` / `[data-theme="light"]` and `[data-theme="dark"]`), mapped onto the existing variables (`--night`, `--ice`, `--chrome`, `--accent-fill`, etc.), so components don't need rewriting. Replace hard-coded colours where they break a theme.
2. Default: follow the visitor's device setting (`prefers-color-scheme`). The switch overrides it and is remembered (localStorage). Avoid a flash of the wrong theme on load (set `data-theme` before paint). Accessible label in **EN/FR/ES**.
3. Body text 18 px (root), per the palette file's scale. Check that nothing overflows at 380 px.
4. Demo sites under `/s/*` and the demo-shop keep their own themes. Only the Bookfront site chrome changes.
5. **Bonus minutes fix (owner, 2026-11-24):** the Custom AI Receptionist includes **200 minutes a month**; **with the CHRISTMAS code, +100 bonus minutes every month**. Today `lib/pricing.ts` gives 300 to everyone. Make the quote, order summary, /pricing table, emails and tests match (EN/FR/ES).
6. **Rule: every customer-facing text change is made in English, French and Spanish.**

## Checks (all must pass)
`pnpm lint`, `pnpm typecheck`, `pnpm test`, **`pnpm build`**. If a browser is available, screenshot `/`, `/pricing` and `/request` step 2 in both themes at 1280 px and 380 px into `docs/test-reports/2026-11-24-theme/`.
Don't deploy; no Stripe. Append a `## Result` to this file: files changed, checks run, anything left.

## Done means
The switch works on every Bookfront page in both themes, text contrast matches the palette file, the build passes, and the 200 + 100-with-CHRISTMAS rule is the same everywhere.

## Result

### Files changed / added
- **Theme tokens, 18 px scale, and demo isolation:**
  - `app/globals.css` — Light (Option C: `#F6F0E6` / `#FFFFFF` / `#14110E` / `#6B1834` / `#D8B678` + 2 px `#14110E` CTA edge / `#9D3459` / `#9F1239`) and Dark (Option B: `#14110E` / `#2A2118` / `#F6F0E6` / `#CBBBA6` / `#C4A265` / `#E8D5B0`) mapped onto existing CSS tokens; `@media (prefers-color-scheme: dark)` fallback; `html { font-size: 112.5%; }` (18 px root) with `html:has(.tenant-site-root) { font-size: 100%; }`; replaced hard-coded colours across Bookfront UI; isolated `/s/*` (`.tenant-site-root`, `.theme-barber`, `.theme-dental`, `.theme-nail`, `.theme-auto`, `.theme-realty`) and `/demo-shop` (`.demo-shop-scope`); tightened desktop header to stay on one row at 1280 px and fixed `.cfg-tag` / `.cfg-tick` spacing on `/request` step 2.
  - `lib/theme.ts` (new), `lib/theme.test.ts` (new) — theme storage key (`bookfront_theme`), resolution against `prefers-color-scheme`, pre-paint `THEME_INIT_SCRIPT`, reactive subscribe/set helpers, and 4 unit tests.
  - `app/layout.tsx` — `suppressHydrationWarning`, pre-paint inline theme script in `<head>`, light/dark `viewport.themeColor`.
  - `components/portal/ThemeSwitch.tsx` (new), `lib/i18n/portal.ts` — accessible light/dark toggle button with EN/FR/ES labels.
  - `components/portal/PortalNav.tsx`, `components/legal/LegalDoc.tsx`, `app/messaging/page.tsx` — mounted `<ThemeSwitch />` next to `<LanguageSwitch />` and replaced hard-coded white borders with theme tokens.
  - `components/portal/PortalShell.tsx`, `components/portal/Stars.tsx`, `components/site/TenantSitePage.tsx`, `components/site/SimpleSitePage.tsx`, `components/demo-shop/DemoShopView.tsx`, `components/demo-shop/ManageView.tsx`, `app/d/[token]/page.tsx` — preserved demo-site and demo-shop themes while Bookfront chrome responds to the toggle.
- **200 + 100-with-CHRISTMAS bonus minutes fix:**
  - `lib/pricing.ts` — `AI_RECEPTIONIST.includedMinutes = 200`, `baseMinutes = 200`, `bonusMinutes = 100`, `christmasMinutes = 300`, `includedCalls = 80`; `computeQuote` sets `aiMinutesMonthly` to `200` without code and `300` with `CHRISTMAS` (with matching line labels).
  - `components/intake/IntakeForm.tsx`, `lib/customer-emails.ts`, `lib/signup-notify.ts`, `app/ai-receptionist/page.tsx`, `components/leads/LeadsView.tsx`, `lib/leads/playbook.ts` — updated order summary, review/pay step, welcome & signup emails, AI page, and call list copy to match 200 min/mo (+100 bonus with `CHRISTMAS`).
  - `lib/i18n/intake.ts`, `lib/i18n/pages.ts`, `lib/i18n/legal.ts` — updated all customer-facing AI minutes & CHRISTMAS offer/terms strings in EN, FR, and ES (`lib/i18n/pricing-table.ts` already matched).
  - `lib/pricing.test.ts`, `lib/customer-emails.test.ts`, `lib/signup-notify.test.ts`, `lib/i18n/prices-copy.test.ts` — updated and added tests covering 200 min without code vs 300 min with `CHRISTMAS` and expired-code fallback.
- **Screenshots & project docs:**
  - `docs/test-reports/2026-11-24-theme/` — 12 PNG screenshots (`/`, `/pricing`, `/request` step 2 × light & dark × 1280 px & 380 px).
  - `docs/DECISIONS.md` (D-009 → Decided), `docs/BOARD.md` (WEB-052 → Review), `docs/STATUS.md`.

### Checks run
(`pnpm` is not installed in this Windows PATH, so the identical `package.json` scripts were run via `npm`.)
- `npm run lint` — 0 errors (1 pre-existing `<img>` warning in `components/site/CarScrollScene.tsx`).
- `npm run typecheck` (`next typegen && tsc --noEmit`) — 0 errors.
- `npm test` (`vitest run`) — 26 test files, **277/277 passed**.
- `npm run build` (`next build`, Next.js 16.4.6 Turbopack) — **passed**, 45 static pages generated.
- **Browser & visual checks** against production `next start` in headless Chrome:
  - All 12 screenshots captured in `docs/test-reports/2026-11-24-theme/` with **0 px horizontal overflow** at both 1280 px and 380 px.
  - Verified exact palette RGBs, 18 px root font size on Bookfront pages (16 px on `/s/northline`), single-row desktop header (`66 px` tall), clean step-2 tile badges, toggle click (`light` → `dark`) persistence in `localStorage` across navigation, and demo-site isolation on `/s/northline` and `/demo-shop`.

### What's left
- Owner visual check of the 12 screenshots in `docs/test-reports/2026-11-24-theme/`.
- Stripe branding update (and live Stripe prices with HQ) — intentionally untouched in this run.
- Deploy to `bookfront.ca` when the owner gives the go-ahead.
