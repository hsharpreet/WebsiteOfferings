# r112 Find businesses more likely to buy (lead targeting v2) (antigravity)
- From: owner via terminal, 2026-12-07 ~17:40 UTC: "Can we focus on getting businesses that are more worth targeting, with a higher possibility of landing them as clients? … most of them are one-person operations out of a basement. They have second thoughts about having their own website, and they definitely don't need an AI receptionist. I know we were looking for their online presence with no website and high reviews, but I think we need to change that method to focus on businesses that have more likelihood of getting the agent."
- Today: `lib/leads/run.ts` searches `LEAD_TYPES` × `AREAS` in Google Places (New) and scores the website; `lib/leads/offer.ts` `leadScores`. Chains are >800 reviews.

## HQ's proposed fit rules (owner can adjust; build them as named constants so they are easy to change)
A **fit score 0–100** per business; the weekday job adds only the top N (the daily count) with fit ≥ 60, best first.

**Drop (fit 0):**
- `pureServiceAreaBusiness = true` (no public address: usually home-based), or no street number in the address.
- `businessStatus` not OPERATIONAL; no opening hours listed; fewer than 40 reviews; rating below 4.0; chains (>800 reviews or a known brand).

**Size and money signals (add points):**
- Reviews 80–800 (more = busier front desk), several reviews in the last 90 days.
- Reviews or the website naming 3+ different staff, "our team", several chairs/rooms/bays/practitioners.
- Long or 6–7 day opening hours; 10+ photos; a real storefront photo.
- Call-heavy, higher-ticket categories first: dental, physio, chiropractic, med spa, vet clinic, auto repair, multi-chair hair salons, multi-chair barbershops, tattoo studios. Lower priority (often solo): lash/brow studios, massage therapists, dog groomers, cleaning, landscaping.

**Which offer:**
- Has a website that is outdated or has no online booking → website offer.
- Good website + busy (lots of reviews, long hours, staff) → AI receptionist offer.
- No website at all → only if 150+ reviews and a real storefront; otherwise drop.

## Steps
- [ ] 1. Add the Places fields needed (`pureServiceAreaBusiness`, `businessStatus`, `regularOpeningHours`, `userRatingCount`, `photos` count, `primaryType`, recent review dates). Check the cost per call stays in the same Places pricing tier; note it in Result.
- [ ] 2. `lib/leads/fit.ts`: the fit score with reasons ("Storefront, 230 reviews, 4 staff named, open 6 days"), unit-tested.
- [ ] 3. Weekday job: rank by fit, add top N with fit ≥ 60; reorder `LEAD_TYPES` by priority. Show fit + reasons on the `/leads` call list.
- [ ] 4. Dry run (no Claude scoring, no saving) on Calgary: list of the top 20 with reasons in `docs/reports/2026-12-xx-lead-fit-dry-run.md` so HQ and the owner can judge.
- [ ] 5. Checks: lint, typecheck, unit tests, build. `## Result`.

## Rules
- No live deploy. Call-list text in EN + FR (Spanish later, WEB-135). No paid tools beyond the existing Places/Claude usage; keep the daily cost the same or lower.

## Result

**Built (all 5 steps).** Fit model as named constants, wired into the weekday job, shown on `/leads`, unit-tested; dry-run script committed with an illustrative sample (the live run needs the server's `GOOGLE_PLACES_API_KEY`).

Files changed:
- `lib/leads/fit.ts` (new) — `leadFit()` (0–100), `placesDrop()`, `hasStreetNumber`, `summarizeOpeningHours`, `recentReviewCount`, `categoryTier`, `isKnownBrand`, `KNOWN_BRANDS`. Every threshold is a named constant at the top (`FIT_MIN=60`, `FIT_BASE=30`, drop mins, point values, category tiers).
- `lib/leads/analyse.ts` — `staffNamed` added to `SiteReport` (from new `staffSignalFromText`: "our team", "3 stylists/barbers/…", "several chairs/rooms/bays").
- `lib/leads/run.ts` — Places field mask + `Place` now carry `pureServiceAreaBusiness`, `regularOpeningHours`, `photos`, `primaryType`, `reviews`; `toFitPlace()`; `placesDrop()` runs in the search loop **before** any website fetch or Claude call; survivors are scored with `leadFit`, filtered to `fit >= FIT_MIN`, sorted best-first, top N saved; fit stored in `site_report.fit`. `LEAD_TYPES` reordered best-first (dental, physio, chiro, medspa, vet, auto, salon, barbershop, tattoo, … massage/lashbrow/pets/home last).
- `lib/leads/types.ts` — `site_report.fit` + `site_report.staffNamed` (no migration: `site_report` is already JSON).
- `components/leads/LeadsView.tsx` — fit badge in the header, "Why this business" reasons block, and To call / All now sort best-fit first.
- `lib/i18n/leads-list.ts` — `fit` / `fitHeading` labels EN/FR/ES.
- `app/globals.css` — `.leads-fit` / `.leads-fit-block`.
- `lib/leads/fit.test.ts` (new) + `lib/leads/analyse.test.ts` (+4) + `lib/leads/judge.test.ts` (fixture fix) — unit tests for every drop rule, tier, and the scoring bands.
- `scripts/leads-fit-dry-run.mjs` (new) + `docs/reports/2026-12-07-lead-fit-dry-run.md` (new).

**Cost (step 1 note):** `pureServiceAreaBusiness`, `regularOpeningHours`, `primaryType`, `businessStatus`, `userRatingCount` are Basic/Standard Places fields (no tier change). `photos` (count) and `reviews` (recent dates) are Advanced-category fields, so the Text Search call moves from the Basic to the Advanced SKU (a few dollars/month at our ~8–20 calls/day). That is more than offset: the Places-only drop now skips the website fetch + Claude call for every home-based/tiny/chain result, which is the dominant cost, so the daily total stays the same or lower.

**How it was checked:** `npm run lint` clean, `npx tsc --noEmit` clean, `npm test` **1083 passed (100 files)**, `npm run build` green. `node scripts/leads-fit-dry-run.mjs` runs and, with no key on this machine, exits with a clear "key is only on the server" message (so HQ can run it there unchanged).

**What's left:** HQ runs the dry run on the VPS (or with a local key) and pastes the real top-20 table into the report; no deploy (HQ deploys). No decision is open — the fit rules are constants the owner can adjust after seeing the dry run.
