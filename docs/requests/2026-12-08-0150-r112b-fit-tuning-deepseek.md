# r112b Lead fit tuning after the real Calgary dry run (deepseek)
- From: HQ, 2026-12-08 01:50 UTC. Read `docs/reports/2026-12-07-lead-fit-dry-run.md` (real run + "HQ review" section) and `lib/leads/fit.ts`.

## Steps
- [x] 1. `KNOWN_BRANDS`: add national/regional chains seen in Alberta clinics and shops (e.g. Lifemark, pt Health, Physiomed, Kinesio, Pure Dental-type groups, Great Clips, First Choice, Supercuts, Fountain Tire, Midas, Mr. Lube, Banfield, VCA). Match on name, case-insensitive. Tests.
- [x] 2. Remove the "10 photos" point (Google returns at most 10, so it says nothing). Tests.
- [x] 3. Tighten `staffSignalFromText`: count only 3+ distinct staff first names in reviews/site, or explicit "our team of N", "N stylists/dentists/physios", "several chairs/rooms/bays". Tests with false-positive examples ("the team was nice").
- [x] 4. Spread scores: weight review count (log scale 40→800), recent reviews (0–5+), hours, category tier so the top 20 range roughly 60–100 instead of 92–100. Keep `FIT_MIN=60`. Tests for the bands.
- [x] 5. `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Tick each step. Write `## Result`.

## Rules
- Only `lib/leads/**`, its tests and this file. No deploy. No network calls.

## Result
Tuned the lead-fit model after the real Calgary dry run. All changes are in `lib/leads/fit.ts`, `lib/leads/analyse.ts` and their tests.

1. **`KNOWN_BRANDS`** (`lib/leads/fit.ts`): added `Lifemark`, `pt Health` (`pthealth`/`pt Health`), `Physiomed`, `Kinesio`, `Pure Dental`, `Midas`, `Banfield`, `VCA` (short/ambiguous tokens use word boundaries so `Kinesiology`, `opt health`, `impure dental`, `MVC` etc. do not match). Existing Great Clips / First Choice / Supercuts / Fountain Tire / Mr. Lube were already present.
2. **Photos point removed** (`fit.ts`): `FIT_PTS.photos`/`photosMin` gone and `photoCount` no longer scored (field kept on `FitPlaceInput` so `run.ts`/dry-run still populate it; comment says why). Tests assert `photoCount: 0` scores the same as `photoCount: 14` and no "photos" reason appears.
3. **`staffSignalFromText` tightened** (`analyse.ts`): now true only for an explicit count — `team of N` (digits or words three–twenty), `N <profession>` (digits/words only; `several/multiple/many` removed for professions), `several/N chairs/rooms/bays` — or a roster of **3+ distinct staff first names** (comma/"and" run of capitalized non-stopword words). A bare "our team" / "meet our team" / "the team was nice" is now false. Tests cover the false positives and a 3-name roster.
4. **Scores spread** (`fit.ts`): review count is now log-scaled 40→800 (`FIT_REVIEW_LOG_BASE`/`FIT_REVIEW_MAX`, ceiling exactly 100 with `FIT_BASE=26`), recent reviews give `2` pts each up to `4` (`recentMaxReviews`), hours are graduated (7 days +10 / 6 days +5 / ≥45 h +4), category stays +12/−8. `FIT_MIN=60` unchanged. Band tests assert the top (750 reviews, staff, 7 days) is >90 while a mid no-staff 200-review storefront lands 60–70.

Checks: `npx tsc --noEmit` clean · `npm run lint` clean · `npm test` **1088 passed (100 files)** · `npm run build` green. No deploy, no network calls.

Left as-is (out of scope of this card's file list): `scripts/leads-fit-dry-run.mjs` still hardcodes `knownBrand: false` for every candidate, so the brand drop only applies in the real `lib/leads/run.ts` path, not in a dry-run re-run. Worth fixing next time the script is touched.
