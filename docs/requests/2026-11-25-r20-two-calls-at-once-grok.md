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
- [x] Cap is 2 by default in code + migration 0010 (not applied); tests updated.
- [x] Every customer-facing mention says 2 in EN/FR/ES; grep proof.
- [x] Docs and Retell drafts say 2. Videos/images listed.
- [x] All checks pass. `## Result` appended.

## Result

The default is 2. `AI_RECEPTIONIST.simultaneousCalls` in `lib/pricing.ts` is the only number. `lib/ai-concurrency/constants.ts` exports `DEFAULT_MAX_CONCURRENT` from it. `/pricing` builds "2 calls at once", "2 appels à la fois" and "2 llamadas a la vez" from that constant. The 3rd simultaneous call forwards to the shop phone. Tests cover that.

Migration `supabase/migrations/0010_ai_lines_default_2.sql` is `alter table ai_lines alter column max_concurrent set default 2`. It does not update rows. It was not applied. Run `0008` first if that is not on yet.

Changed: `lib/pricing.ts`, `lib/ai-concurrency/constants.ts`, `lib/ai-concurrency/concurrency.test.ts`, `tests/unit/retell-concurrency-route.test.ts`, `lib/pricing.test.ts`, `lib/i18n/pricing-table.test.ts`, `supabase/migrations/0010_ai_lines_default_2.sql`, `docs/25-ai-concurrency.md`, `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md`, `docs/retell-knowledge-base.md`, `docs/retell-bookfront-agent.md` (section 2, system prompt), `docs/04-data-model.md`, `docs/decisions/0026-two-calls-per-business.md`, `docs/media/AD-RULES.md`, `docs/tickets/parking-lot.md`, `docs/specs/WEB-069-two-calls-at-once.md`, `docs/BOARD.md`, `docs/STATUS.md`.

Checked: `npm run lint` (0 errors, 5 pre-existing warnings), `npm run typecheck` (clean), `npm test` (336/336), `npm run build` (green, 49 routes). Grep of `app`, `components` and `lib` (`*.ts`/`*.tsx`): no "5 calls at once", "5 appels à la fois" or "5 llamadas a la vez". Browser on the production build at localhost: `/pricing` shows the line in EN, FR and ES at 380 px (overflow 0) and in EN at 1280 px (overflow 0). Home and `/ai-receptionist` do not print a calls-at-once number.

The history table in `docs/06-pricing.md` still records the old Nov 13 plan ("500 minutes, 5 calls at once"). That section is marked do not quote.

Videos and stills that still show 5. Not re-rendered:

- `public/videos/ai-call.mp4` (same file as `media/home-videos/renders/ai-call.mp4`). The calendar beat says "Takes 5 calls at once". Stills: `media/home-videos/renders/frames/ai-30.jpg` and `ai-30b.jpg`. Source: `media/home-videos/ai-call/index.html`. The poster jpgs (`public/videos/ai-call.jpg`, `media/home-videos/renders/ai-call.jpg`) are the opening frame and do not show that line. This file is what the home page plays.
- `media/ad-vertical/renders/ad-9x16.mp4`. On screen: "5 calls / at once" and "The sixth call comes to you." Still: `media/ad-vertical/renders/frames/f.jpg`. Source: `media/ad-vertical/index.html`.
- `media/home-videos/renders/demo-sites.mp4` does not show "5 calls".
- `media/bookfront-ai-demo/renders/video.mp4` says 20 calls at once, not 5. A shop plan is now 2.

Not deployed. Live Stripe, Retell and the database were not changed. Retell drafts are ready for HQ to publish with the owner (WEB-054). Notion was not updated (the connector needs a sign-in).

Left: HQ runs `0010` (after `0008` if needed), then the test site, then live. Re-render the home AI clip and the vertical ad before they are used.
