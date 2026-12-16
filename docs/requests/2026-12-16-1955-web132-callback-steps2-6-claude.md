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

## Result (16 Dec 2026)
Steps 2–6 done and ticked. Flag off, nothing deployed, nothing applied, no Retell or Twilio calls.

**Changed**
- New: `lib/callback/{logic,retell-call,store,handle}.ts`, `supabase/migrations/0018_callback_attempts.sql`, `tests/unit/callback-demo.test.ts`
- Edited: `app/api/retell/events/route.ts` (slot code moved into a function, call-back runs after it), `.env.example` (two variables), `lib/db.ts` (comment), `docs/04-data-model.md`, spec, board, status

**Checked:** `npx tsc --noEmit` clean; `npm run lint` 0 errors (3 old warnings in `media/`); `npx vitest run` 1,447 passed; `npm run build` passed.

**Choices made**
- No call-back agent exists yet and only two variables were allowed, so `CALLBACK_AGENT` is a constant in `retell-call.ts`, set to null. With the flag on it places nothing. Step 9 fills it in, then commit and deploy before step 10.
- Only allow-listed numbers are ever stored. A quiet-hours skip is stored so a resent event cannot call late.
- A row starts as `error` and changes to `placed` once Retell answers.
- 7-day clean-up runs when a new row is written, so the last rows can sit longer on a quiet line.
- The closing minute (9:30 p.m. weekdays, 6:00 p.m. weekends) counts as outside.
- The `idempotency_key` field and request body follow the spec; not re-checked against Retell's docs (no network).

**Not done:** qa-tester and security-reviewer agents were not run, to stay under the $2 cap. Run the security review before step 7 (public endpoint and a new table).

**Left:** step 1 (HQ), then steps 7–12 (HQ and owner).
