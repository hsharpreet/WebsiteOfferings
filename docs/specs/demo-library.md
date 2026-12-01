# Demo template library (WEB-105, 106, 107)
- From: owner via Telegram 2026-12-01 (Tg 930 HQ proposal, Tg 934 owner "I agree… put that into the task list").

## Goal
One strong, reusable demo per shop type. When a client signs, we swap in their photos, colours, services and text instead of building from scratch. The Scroll Film and the turning object are the premium add-on.

## Covered already
Barber (Northline, Northline Film), nails, dental, massage (Stillwater), auto detailing, pet (Paws Pantry), real-estate showings (Rowan Court).

## New niches (in order)
1. Chiropractor (WEB-106)
2. Physiotherapy (WEB-107)
Next candidates: hair salon / colourist, lash & brow, med-spa / laser, optometry, family doctor clinic (careful: health privacy, so booking only, no health questions in forms).

## Rules for each demo
- Follow the existing demo pattern in `lib/demo/*.ts` and the `/s/<slug>` route; add a card on `/demos` (EN/FR/ES).
- Realistic Alberta prices and services; booking flow works; no real business names, faces or logos.
- No health details collected in forms (name, phone, email, reason "new patient / returning" only).
- Lint, typecheck, tests and `npm run build` pass. TEST deploy only after HQ review; live needs the owner's OK.

## Steps
- [x] 1. Chiropractor demo data file + page (WEB-106): `lib/demo/chiropractor.ts`, `chiropractor-fr.ts`, registered in `lib/site/get-site.ts` (NOT yet verified: lint/typecheck/test/build could not be run, shell was denied)
- [x] 2. Chiropractor /demos card EN/FR/ES + tests: `lib/i18n/portal.ts`, `components/portal/DemosView.tsx`, `tests/unit/demo-chiropractor.test.ts` (NOT yet run)
- [x] 3. Physiotherapy demo data file + page (WEB-107): `lib/demo/physiotherapy.ts`, `physiotherapy-fr.ts`, registered in `lib/site/get-site.ts` (NOT yet verified: shell not run)
- [x] 4. Physiotherapy /demos card EN/FR/ES + tests: `lib/i18n/portal.ts`, `components/portal/DemosView.tsx`, `tests/unit/demo-physiotherapy.test.ts` (NOT yet run)
