# WEB-132 call-back demo: steps 2–6 (code and tests only, flag off)
- From: owner via HQ dashboard, 2026-12-16 19:41 UTC. Card "See the AI call-back working", option A: "Demo on your phone only: the call-back works only for numbers on an allow-list that starts with just your mobile."
- Engine: claude · cap $2

Spec: docs/specs/WEB-132-callback-demo.md. Do steps 2, 3, 4, 5 and 6 of its `## Steps` in order, and tick each box when its tests pass.
- Skip step 1. It needs the server, and HQ does it separately.
- Steps 7 and later need HQ or the owner, so stop after step 6.

## Rules
- No network calls. Don't call Retell or Twilio, and make no real calls.
- Don't read or print .env files. Add only the two new variables to `.env.example`.
- Migration file only. Don't apply it.
- The flag defaults to off. With the flag off, `POST /api/retell/events` must behave exactly as today (slot release unchanged).
- Only Read/Grep/Glob/Edit/Write plus `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.
- EN + FR for any user-facing text (there should be none in these steps).

## Done means
Typecheck, lint, all tests and build are green. Steps 2–6 are ticked in the spec. Add a Result section at the end of this file.
