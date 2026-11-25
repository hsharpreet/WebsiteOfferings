# WEB-069 Two calls at once per business

Request: `docs/requests/2026-11-25-r20-two-calls-at-once-grok.md`

## Goal
Each Custom AI Receptionist answers 2 calls at once. The third call forwards to the shop's own phone (or the hold line when no phone is set). The number lives in `AI_RECEPTIONIST.simultaneousCalls` (`lib/pricing.ts`). `/pricing` reads it in English, French and Spanish.

## Steps
- [x] 1. Write this spec and set the Next step line
- [x] 2. Set `simultaneousCalls` to 2 and add `DEFAULT_MAX_CONCURRENT` in `lib/ai-concurrency/constants.ts`
- [x] 3. Add `supabase/migrations/0010_ai_lines_default_2.sql` (default only; do not apply it)
- [x] 4. Update tests: the 3rd simultaneous call forwards; pricing copy is 2 in EN/FR/ES
- [x] 5. Update the cost table and the call, pricing and Retell docs to 2
- [x] 6. Lint, typecheck, test, build; grep proof; card to Review
