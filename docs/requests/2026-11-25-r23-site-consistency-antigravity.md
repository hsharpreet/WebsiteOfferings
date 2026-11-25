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
- [ ] All prices on all pages trace to `lib/pricing.ts`; the "$20/mo" line says "with CHRISTMAS".
- [ ] Office hours on Contact/Support; FR/ES privacy matches EN; unused Premium strings gone.
- [ ] No broken internal links; no overflow at 380/1280 px, light and dark.
- [ ] lint, typecheck, tests, build pass. `## Result` with the table.
