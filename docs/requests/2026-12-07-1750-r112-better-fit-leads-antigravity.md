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
