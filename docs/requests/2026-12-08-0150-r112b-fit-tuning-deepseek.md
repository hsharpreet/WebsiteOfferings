# r112b Lead fit tuning after the real Calgary dry run (deepseek)
- From: HQ, 2026-12-08 01:50 UTC. Read `docs/reports/2026-12-07-lead-fit-dry-run.md` (real run + "HQ review" section) and `lib/leads/fit.ts`.

## Steps
- [ ] 1. `KNOWN_BRANDS`: add national/regional chains seen in Alberta clinics and shops (e.g. Lifemark, pt Health, Physiomed, Kinesio, Pure Dental-type groups, Great Clips, First Choice, Supercuts, Fountain Tire, Midas, Mr. Lube, Banfield, VCA). Match on name, case-insensitive. Tests.
- [ ] 2. Remove the "10 photos" point (Google returns at most 10, so it says nothing). Tests.
- [ ] 3. Tighten `staffSignalFromText`: count only 3+ distinct staff first names in reviews/site, or explicit "our team of N", "N stylists/dentists/physios", "several chairs/rooms/bays". Tests with false-positive examples ("the team was nice").
- [ ] 4. Spread scores: weight review count (log scale 40→800), recent reviews (0–5+), hours, category tier so the top 20 range roughly 60–100 instead of 92–100. Keep `FIT_MIN=60`. Tests for the bands.
- [ ] 5. `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Tick each step. Write `## Result`.

## Rules
- Only `lib/leads/**`, its tests and this file. No deploy. No network calls.
