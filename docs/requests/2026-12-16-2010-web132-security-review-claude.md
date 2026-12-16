# WEB-132 call-back: security review of steps 2–6 before the test-site deploy
- From: HQ, 2026-12-16 20:10 UTC. The spec says "Run the security review before step 7 (public endpoint and a new table)". Owner picked option A on the dashboard (demo on own phone only).
- Engine: claude · cap $2

Review only the new call-back code:
- `lib/callback/*`
- the changes to `app/api/retell/events/route.ts`
- `supabase/migrations/0018_callback_attempts.sql`
- `tests/unit/callback-demo.test.ts`

Check these:
1. The signature check still runs before any call-back logic.
2. Nothing can place a call when the flag is off, the allow-list is empty, or the number isn't allow-listed (including number formats like +1, spaces, and dashes).
3. A replayed or duplicate event cannot cause a second call (race between two concurrent events).
4. Quiet hours use Alberta time and handle the DST edges.
5. No phone numbers or keys in logs.
6. The migration: RLS on, no grants to anon/authenticated, unique inbound_call_id.
7. Errors never break slot release.

Fix real problems with tests. Write the findings in `docs/reports/2026-12-16-web132-security-review.md`, with severity and whether each was fixed.

## Rules
- No network calls, no deploys, don't apply the migration, don't read .env files.
- Only Read/Grep/Glob/Edit/Write plus `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Done means
Everything green. Add a Result section at the end of this file.
