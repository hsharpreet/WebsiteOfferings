# Run 35 (Claude): /pricing, replace the "Recommended" badge with "Best for" on each plan

- From: owner via terminal 2026-11-25 + Telegram 2026-11-26 ("3 go").

## Owner's words
> On the /pricing page, I see we're saying one plan is recommended, but we're not offering different plans. We have different products. So with the recommendation, let's say who it's for. For example: nail salon, barber, haircuts, or hairstylist—people who expect more online bookings and usually have smaller time slots... And for customer area/receptionist, we could say, for example: dentist, doctors, any sort of specialty shop where people need to inquire about the business.

## What HQ understood
The three cards are different products, not tiers. So no card is "recommended". Each card gets a short "Best for" line that names the businesses it fits.

- Remove the `recommended` badge (`c.recommended`, `.pt-flag` in `components/portal/PricingTable.tsx`). Keep the existing featured-card styling only if it doesn't suggest "this is the better one". Otherwise make all three cards equal.
- Add a `bestFor` string per plan in `lib/i18n/pricing-table.ts` (EN/FR/ES), shown on every card under the sub line. It should be small, readable and use the brand colours.
  - **Business Website:** EN "Best for: trades, cleaners, photographers and shops that get calls, not bookings."
  - **Business Website + Text Reminders:** EN "Best for: nail salons, barbers, hairstylists and spas with many short appointments."
  - **Custom AI Receptionist:** EN "Best for: dentists, clinics, physio and specialty shops where clients call with questions."
  - Write natural FR (Canadian) and ES versions with the same meaning. Don't translate word for word.
- If the "Recommended" string or flag is used anywhere else (the home page, the order page, emails), report it. Change it only if it's the same badge.

## Hard rules
- Same text change in EN, FR and ES. No price or Stripe changes. Don't touch other pages' layout.
- Mobile check at 375 px: the cards don't jump and the text doesn't overflow.

## Done means
- [ ] No "Recommended" badge on /pricing in any language.
- [ ] Each card shows its "Best for" line in EN, FR and ES.
- [ ] lint, typecheck, tests, `npm run build` all pass. Update or add a test for the i18n keys if one covers pricing-table.
- [ ] `## Result` filled in below, including changed files and screenshots (desktop + 375 px) saved in `docs/test-reports/`.

## Result
- Removed the "Recommended" badge and the featured-card styling. All three cards are now equal (all use the primary button).
- Each card shows "Best for: ..." under the sub line (EN/FR/ES), small, brand accent label.
- Files: `components/portal/PricingTable.tsx`, `lib/i18n/pricing-table.ts` (`recommended` replaced by `bestForLabel` + `plans[].bestFor`), `app/globals.css` (`.pt-flag`/`.is-featured` removed, `.pt-best` added), `lib/i18n/pricing-table.test.ts` (new test).
- "Recommended" was not used anywhere else in code (searched .ts/.tsx/.css).
- Checked: typecheck, lint, 385+1 unit tests and `npm run build` all pass.
- NOT done: screenshots (desktop + 375 px). The unattended session could not start a dev server, so the 375 px check is untested. `.pt-best` wraps with `overflow-wrap: anywhere`. Please look at /pricing on your phone.
- Choice: FR/ES text is natural, not literal.
