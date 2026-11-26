# Run 37 (Claude): rename the products everywhere + better "Best for" on plan 1

- From: owner via Telegram, 2026-11-26 ("Names go").

## Owner's words
> /pricing is perfect, small correction suggestion for Website only - Should we rename the product on the website as Custom Website or Custom Business Website? And second is when we say best for shops that get calls, but we can also say calls with low volume because high volume would go to AI receptionist. Similarly, there could be Custom Business Website with Custom SMS Messages, that would make the title very lengthy, so I'm not sure if I even like it myself. What's your recommendation?

The owner approved HQ's recommendation: "Sounds good, Names go."

## What HQ understood
New product names (short, matching, all start with "Custom"):

| Old (EN) | New (EN) |
|---|---|
| Business Website | **Custom Website** |
| Business Website + Text Reminders | **Custom Website + Booking** |
| Custom AI Receptionist | no change |

- Write natural FR (Canadian) and ES versions with the same pattern, e.g. FR "Site Web sur mesure" / "Site Web sur mesure + réservation", ES "Sitio web a medida" / "Sitio web a medida + reservas". Keep the AI Receptionist name as it is in each language today. Use your judgement for natural wording.
- Plan 1 "Best for" (EN): "Best for: trades, cleaners, photographers and shops with a few calls a day and no bookings. Busy phone? See the AI Receptionist." Write natural FR and ES versions.
- Rename **everywhere the product name appears**, in all 3 languages. Known files: `lib/i18n/pricing-table.ts`, `lib/i18n/intake.ts`, `lib/i18n/pages.ts`, `lib/i18n/what-you-get.ts`, `lib/i18n/legal.ts`, plus tests. Also search emails, the order flow, SMS text, admin/leads views, the call script (`lib/leads/offer.ts`, `lib/leads/playbook.ts`), the Retell/AI prompt files, and `docs/` sales material. If a name is used as a **stored key or a Stripe lookup** (database values, plan keys, metadata), do NOT change the key. Change only the text people see, and list such places in the Result.
- **Legal (Terms):** change the product names only. Don't change any other wording in the Terms.
- **Stripe:** product names live in the Stripe dashboard, not code. Don't call the Stripe API. List in the Result which Stripe products need renaming (from `lib/pricing.ts` / env names), so HQ can give the owner steps.

## Hard rules
- EN, FR and ES change together. No price changes.
- No layout changes, except to make sure the longer FR/ES names don't overflow at 375 px.

## Done means
- [ ] The old names no longer appear in user-visible text (grep for "Business Website", "Text Reminders", and the old FR/ES names).
- [ ] Plan 1 "Best for" is updated in all 3 languages.
- [ ] lint, typecheck, tests, `npm run build` all pass.
- [ ] `## Result` filled in below, with the changed files, the kept keys, and the Stripe products to rename.

## Result
**Status: renamed, but NOT verified.** Bash was denied in this unattended session, so lint, typecheck, tests and `npm run build` have not run (edits were done by hand with Edit). Old-name grep over code and docs is clean (only history files under docs/requests, decisions, specs and a DECISIONS.md option list keep old wording). Not changed: `brag-output-launch/composition/index.html` line 157 ("Business website") and `RUN-THE-ADS.md` line 47.

**Names:** EN "Custom Website" / "Custom Website + Booking"; FR "Site Web sur mesure" / "Site Web sur mesure + réservation"; ES "Sitio web a medida" / "Sitio web a medida + reservas". Animated variants follow the same pattern. AI Receptionist names unchanged. Plan 1 "Best for" updated in EN/FR/ES (ends with "Busy phone? See the AI Receptionist.").

**Files:** lib/pricing.ts, lib/checkout.ts, lib/signup-notify.ts, lib/i18n/{intake,what-you-get,pages,legal (product names only),pricing-table}.ts, components/leads/LeadsView.tsx, components/portal/DemosView.tsx, .env.example comments, tests (pricing-table, checkout, customer-emails, signup-notify, pricing), CLAUDE.md, docs 01, 06, 18, 19, 22, PROJECT, retell-*, research cold-call, brag share-copy.

**Kept keys (unchanged):** plan ids `website_basic`, `website`, `ai_only`; `PLAN_NAMES` keys; `/request?plan=basic|booking|ai`; the `m.plan === "website_basic"` check; STRIPE_PRICE_* env names. Note: Stripe inline line-item names (checkout receipt) come from intake.ts and now show the new names.

**Stripe dashboard products to rename (by hand):** the product behind `STRIPE_PRICE_MONTHLY` -> "Custom Website + Booking"; the product behind `STRIPE_PRICE_MONTHLY_BASIC` -> "Custom Website". AI Receptionist product stays.

**Left:** run lint/typecheck/tests/build; check FR/ES names at 375 px on /pricing (no CSS changed; grid uses minmax(0,1fr)).
