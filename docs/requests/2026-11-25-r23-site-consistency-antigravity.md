# Run 23 (Antigravity): verify the whole website for consistency and make it pass every check

- From: owner via Telegram, 2026-11-25 16:21 UTC. Goes to test, then live.

## Owner's words (for the record)
> Could you put antigravity on verifying our website, making it consistent, and making sure that it passes all the tests and everything?

## What HQ understood
A full QA pass of bookfront.ca's code as it is today (live 2026-11-25 plus runs 20 and 22). Find and fix inconsistencies between pages, prices, wording and languages. Prove it with checks and screenshots.

## Do
1. **Prices:** every price, discount, pack, minute count, "calls at once" (now **2**) and delivery time shown on any page (EN/FR/ES) must come from `lib/pricing.ts` and match. List each page and what it shows. Fix any hard-coded or wrong number.
2. **Known items to resolve** (HQ found these):
   - Home page says "Websites from $20/mo" (`HomeView.tsx` uses `PRICING.basicMonthlyLaunch` = the CHRISTMAS price). Make it honest: **"Websites from $20/mo with CHRISTMAS"** with the small line "paid for the year; $50/mo after" (EN/FR/ES), same for the mobile bar. Use the constants.
   - Office hours (Mon–Fri 9 AM–5 PM Alberta time) are what the phone agent now says but are on no public page. Add them to the Contact/Support page (EN/FR/ES).
   - Unused "Premium AI model" strings in `lib/i18n/intake.ts` (`addPremium`, `premiumUp`, …): remove them if nothing uses them (grep first; keep anything referenced).
   - French and Spanish privacy text is missing the paragraph about demo-shop texts that English has (`lib/i18n/legal.ts`): translate it so all three say the same.
3. **Wording:** same names everywhere ("Custom AI Receptionist", "Booking website", plan names as on `/pricing`), no "24/7", no "5 calls", no "5-year", no Premium AI checkbox, "on the hours you choose". Same facts in EN, FR and ES (compare each key).
4. **Links:** crawl every internal link on every public page (EN/FR/ES); no 404s, no links to removed pages; footer and header the same on every page.
5. **Layout:** every public page at 380 px and 1280 px, light and dark: no horizontal overflow, no clipped text, no overlapping elements. Fix what breaks.
6. **Lint warnings:** fix the 5 existing warnings if safe (e.g. `CarScrollScene.tsx` `<img>` → `next/image` or an eslint comment with a reason; unused args in tests).

## Hard rules
- Every customer-facing change in **English, French and Spanish**.
- Don't change prices, Stripe, Retell, the database, or the SMS opt-in box wording / unticked default.
- Don't deploy. Don't touch `media/`.
- Small steps: `## Steps` in `docs/specs/WEB-071-site-consistency.md`, tick as you go; card WEB-071 in Review.

## Checks
`npm run lint` (0 errors, 0 warnings if possible), `npm run typecheck`, `npm test`, **`npm run build`**. Screenshots of every changed page in `docs/test-reports/2026-11-25-consistency/`. A table in the Result: page → language → issue → fixed / needs owner.

## Done means
- [x] All prices on all pages trace to `lib/pricing.ts`; the "$20/mo" line says "with CHRISTMAS".
- [x] Office hours on Contact/Support; FR/ES privacy matches EN; unused Premium strings gone.
- [x] No broken internal links; no overflow at 380/1280 px, light and dark.
- [x] lint, typecheck, tests, build pass. `## Result` with the table.

## Result

### Prices shown per public page (all traced to `lib/pricing.ts`)
- **`/` (Home):** Teaser `$20/mo` (`PRICING.basicMonthlyLaunch`) with CHRISTMAS, `$50/mo` after (`PRICING.basicMonthlyRegular`), `60%` off (`PRICING.launchOffPercent`), `30%` off Year 2 (`RENEWAL.offPercent`), `5 to 10` business days (`PRICING.standardDaysMin`/`Max`), `7`-day refund (`CANCEL.days`), localized end date (`CHRISTMAS_ENDS_MS`). No other prices.
- **`/pricing`:** Full 3-plan comparison table (`PRICING`, `AI_TILE`, `launchPrice`, `PACKS`, `SMS_ALLOWANCE`, `AI_RECEPTIONIST` including `simultaneousCalls = 2`, `CHRISTMAS_PREPAID_MONTHS`, `RENEWAL`, `CANCEL`, `CHRISTMAS_ENDS_MS`) + Optional extras (`PRICING.priorityFee = $249` flat, `EXTRAS.logoDesign = from $49`, `TEAM_MEMBERS = +$50 setup / $20/mo`, `SMS_ALLOWANCE = $5 per 100`, `EXTRAS.managedDomainMonthly = from $5/mo`, `EXTRAS.domainReleaseFee = $50`, `EXTRAS.extraRevision = $25`).
- **`/request`:** Live quote via `computeQuote` (`lib/pricing.ts`), tiles (`PRICING`, `AI_TILE`, `AI_RECEPTIONIST`, `TEAM_MEMBERS`, `SMS_ALLOWANCE`, `EXTRAS`, `CANCEL`, `RENEWAL`, `CHRISTMAS_PREPAID_MONTHS`, `CHRISTMAS_CAP`). No Premium AI checkbox.
- **`/services`:** Delivery time (`5 to 10` business days) and `7`-day refund link only; points to `/pricing` for prices.
- **`/ai-receptionist`:** `200` min/mo (`+100` bonus with CHRISTMAS), `100`-min extra pack size, `10%` website bundle discount, `5 to 10` business days, `7`-day / `100`-min / `100`-text refund; points to `/pricing` for prices.
- **`/what-you-get`:** Allowances (`2` languages, `500` texts + `300`/member, `100`-text blocks, `200`/`300` AI min, `100`-min packs, `10%` bundle off, `12` months, `30%` Year 2, `5 to 10` / `2` business days, `7`-day refund); points to `/pricing` for prices.
- **`/support` & `/request/success`:** Extra change `$25` (`EXTRAS.extraRevision`), `5 to 10` business days, month `13`, `7`-day refund (`CANCEL.days`).
- **`/onboarding`:** Managed `.ca` domain `from $5/mo`, `$50` release fee (`EXTRAS`), `15%` referral (`PRICING`), extra team members `$50` setup + `$20/mo` (`TEAM_MEMBERS`).
- **`/offer`, `/refund`, `/terms`, `/privacy`:** All percentages, caps, delivery days, refund windows, pack prices (`$5/100`, `$29/100`), minutes (`200`/`300`), and domain transfer fee (`$50`) trace to `lib/pricing.ts`.
- **`/demos`, `/about`, `/demo-shop`, `/messaging`:** No plan prices shown (point to `/pricing`).

### Issues found and resolved

| Page / Area | Language | Issue | Status |
|---|---|---|---|
| `/` (Home) | EN, FR, ES | Teaser & mobile bar said "Websites from $20/mo" without disclosing CHRISTMAS prepaid-year condition or `$50/mo` regular price; `teaserNote` passed English date `"31 December 2026"` into FR/ES. | **Fixed** — now "Websites from $20/mo with CHRISTMAS" + "Paid for the year; $50/mo after" (EN/FR/ES) in teaser and mobile bar, with localized end date from `CHRISTMAS_ENDS_MS`. |
| `/about` & `/support` | EN, FR, ES | Alberta office hours (Mon–Fri 9 AM–5 PM) said by the phone agent were missing from public pages. | **Fixed** — added office hours to `/about` Contact card and `/support` intro + Contact card in EN/FR/ES. |
| `/support` | EN, FR, ES | Cancellation card still had old rule ("your plan runs to the end of the month") instead of prorated refund; phone note said "AI assistant" instead of "Custom AI Receptionist". | **Fixed** — aligned cancellation copy with `/terms`, `/refund`, `/pricing`, `/what-you-get`; updated to "Custom AI Receptionist" in EN/FR/ES. |
| `/privacy` | FR, ES | Missing the sentence about `bookfront.ca/demo-shop` call confirmation & reminder texts present in EN; ES "Quién nos ayuda" said "recepcionista con IA" instead of "Recepcionista IA personalizada". | **Fixed** — translated demo-shop texts sentence into FR and ES and aligned ES naming; updated legal date to 25 Nov 2026. |
| `/terms`, `/refund`, `/offer` | EN, FR, ES | Hard-coded `$50` domain transfer fee, `60%`, `30%`, `15%`, `10%`, `12`/`13` months, `1,000` cap, `7` days, `5 to 10` / `2` business days; FR/ES Terms "What the month includes" shortened plan names to "Site web" / "Sitio web". | **Fixed** — wired all numbers to `lib/pricing.ts` and aligned FR/ES plan names. |
| `/request` (`lib/i18n/intake.ts`) | EN, FR, ES | Unused Premium AI strings (`addPremium`, `addPremiumBody`, `premiumUp`, `premiumUpBody`, `premiumBody`, `premiumSub`, `premiumCode`, `premiumPrice`, `tagPremium`, `info.premium`, `planNames.premium`, unused `s4ai` block); FR/ES `includedAi[4]` & `aiDetails[4]` drifted from EN; hard-coded `60%`, `12`, `2`, `1,000`. | **Fixed** — removed all unused Premium strings (kept `lines.premium` required by `QuoteKey`), aligned FR/ES parity, wired constants to `lib/pricing.ts`. |
| `/ai-receptionist`, `/about`, `/demo-shop` | FR, ES | Inconsistent "Custom AI Receptionist" naming/casing: ES `ai.tryIt` ("recepcionista con IA"), ES `about.vision` ("recepcionista de IA"), FR/ES `demoPageIntro` lowercase `réceptionniste`/`recepcionista`. | **Fixed** — standardized to "Réceptionniste IA personnalisée" (FR) and "Recepcionista IA personalizada" (ES). |
| `/privacy`, `/terms`, `/refund`, `/offer`, `/messaging`, `/request`, `/request/success`, `/onboarding` | EN, FR, ES | Header and footer inconsistent across pages: legal & `/messaging` pages had a stripped header and no footer; `/request`, `/request/success`, `/onboarding` had no footer. | **Fixed** — wrapped all public pages in `PortalShell` (`showRequest={false}` on checkout/onboarding routes) so all 17 public pages share identical `OfferBar`, `PortalNav`, and `PortalFooter`. |
| Offer bar (all pages) at 380 px | ES | `"Código CHRISTMAS ›"` clipped with ellipsis (`"Código CHRISTM..."`) at 380 px because `"60% DE DESCUENTO"` badge was wide. | **Fixed** — tightened mobile `.portal-offer` / `.portal-offer-off` padding & font-size at `<=640px`; renders in full at 380 px. |
| `/about#contact` | EN, FR, ES | Anchor jump to `#contact` scrolled heading under the sticky header. | **Fixed** — added `scroll-margin-top: 7.5rem` to `.portal-section[id]`. |
| `lib/i18n/pages.ts`, `portal.ts`, `customer-emails.ts`, `leads/playbook.ts`, page metadata | EN, FR, ES | Residual hard-coded numbers (`7`, `60%`, `30%`, `10%`, `100`, `12`, `13`, `1,000`, `5 to 10`, `2`, phone/email). | **Fixed** — wired to `lib/pricing.ts`. |
| Lint warnings (`CarScrollScene.tsx`, `concurrency.test.ts`, `retell-concurrency-route.test.ts`) | — | 5 existing ESLint warnings (`@next/next/no-img-element` + 4 unused mock args). | **Fixed** — 0 errors, 0 warnings (`eslint-disable-next-line` with reason on `CarScrollScene.tsx`; typed `vi.fn<...>()` with no unused params in tests). |
| Home videos & 9:16 ad | EN | Existing note in `docs/STATUS.md`: videos in `media/` still mention 5 calls; `media/` untouched per hard rule. | **Needs owner / HQ** — re-render before ad use (already tracked in `docs/STATUS.md`). |

### Files changed
- `components/portal/HomeView.tsx`, `components/portal/AboutView.tsx`, `components/portal/SupportView.tsx`, `components/portal/PortalShell.tsx`
- `components/legal/LegalDoc.tsx`, `components/site/CarScrollScene.tsx`
- `app/globals.css`, `app/messaging/page.tsx`, `app/request/page.tsx`, `app/request/success/page.tsx`, `app/onboarding/page.tsx`, `app/pricing/page.tsx`, `app/refund/page.tsx`, `app/what-you-get/page.tsx`
- `lib/i18n/pages.ts`, `lib/i18n/support.ts`, `lib/i18n/legal.ts`, `lib/i18n/intake.ts`, `lib/i18n/portal.ts`, `lib/i18n/demo-shop.ts`
- `lib/customer-emails.ts`, `lib/leads/playbook.ts`
- `lib/i18n/prices-copy.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/ai-concurrency/concurrency.test.ts`, `tests/unit/retell-concurrency-route.test.ts`
- `docs/specs/WEB-071-site-consistency.md`, `docs/BOARD.md`, `docs/STATUS.md`, `docs/test-reports/2026-11-25-consistency/*.png` (22 screenshots)

### Checks
- `npm run lint`: **0 errors, 0 warnings**
- `npm run typecheck`: **clean**
- `npm test`: **31 files, 338/338 passed**
- `npm run build`: **green (49 routes)**
- Headless Chrome CDP crawl: **17 public pages × 3 locales (EN/FR/ES) × 2 themes (light/dark) × 2 viewports (380 px & 1280 px) = 204 checks** → **0 overflow, 29/29 internal links & anchors verified (0 broken), 0 header/footer mismatches**, 22 screenshots visually inspected in `docs/test-reports/2026-11-25-consistency/`.

### What's left
- Not deployed (per hard rules). Ready for HQ deploy to test, then live (together with WEB-069 and WEB-070).
- `media/` untouched (videos referencing 5 calls still await re-render per `docs/STATUS.md`).

