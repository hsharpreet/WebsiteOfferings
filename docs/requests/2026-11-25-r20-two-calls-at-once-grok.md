# Run 20 (Grok): change "5 calls at once" to 2 per AI business

- From: owner via Telegram, 2026-11-25 14:28 UTC. Goes to TEST, then live.

## Owner's words (for the record)
> #4 Two calls at once

## What HQ understood
The per-business concurrency guard (WEB-062, `lib/ai-concurrency/`, migration 0008 `ai_lines.max_concurrent default 5`) and the site promise "5 calls at once" change to **2 calls at once per business**. Call 3 forwards to the shop's own phone (unchanged behaviour). Reason: a small shop rarely gets more than 2 calls at once, and Retell's 20 free slots then cover 10 shops instead of 4.

1. Make 2 the default everywhere it is defined: `lib/pricing.ts` (if the number lives there; it should be the single source), `lib/ai-concurrency/` constants, tests. New additive migration `supabase/migrations/0010_ai_lines_default_2.sql`: `alter table ai_lines alter column max_concurrent set default 2;` (no existing rows need changing; don't update rows). Don't run it (HQ does).
2. Replace every customer-facing "5 calls at once" (and FR/ES equivalents, e.g. "5 appels à la fois", "5 llamadas a la vez") with **2**, in all three languages: grep `lib/i18n/`, `app/`, `components/`, `lib/leads/`, legal text. Read the number from the single constant where the copy is built in code.
3. Update docs: `docs/25-ai-concurrency.md` (cost table at 2 per shop: 4, 8, 10, 20 shops), `docs/06-pricing.md`, `docs/retell-knowledge-base.md` and section 2 of `docs/retell-bookfront-agent.md` ("Only if they ask how many calls at once: 2 per business"), `docs/22-call-cheat-sheet.md`.
4. Videos are not re-rendered in this run. List in the Result any video or image that shows "5 calls".

## Hard rules
- EN, FR and ES for every customer-facing change. Don't touch live Stripe, Retell or the database. Don't deploy.
- Small steps: `## Steps` in `docs/specs/WEB-069-two-calls-at-once.md`, card WEB-069 in Review on `docs/BOARD.md`.

## Checks
`npm run lint`, `npm run typecheck`, `npm test` (the 6-calls test becomes 3 calls → the 3rd forwards), **`npm run build`**. grep proof that no "5 calls at once" (or FR/ES) remains in `app components lib`.

## Done means
- [ ] Cap is 2 by default in code + migration 0010 (not applied); tests updated.
- [ ] Every customer-facing mention says 2 in EN/FR/ES; grep proof.
- [ ] Docs and Retell drafts say 2. Videos/images listed.
- [ ] All checks pass. `## Result` appended.
