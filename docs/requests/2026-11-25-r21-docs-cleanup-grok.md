# Run 21 (Grok): clean up the project docs

- From: owner via Telegram, 2026-11-25 14:18 UTC. Docs only.

## Owner's words (for the record)
> Once that is done, please clean up the documents

## What HQ understood
The Bookfront docs grew fast over runs 1–20 and are hard to read. Tidy them so the owner and any AI can find the current state quickly. **Nothing is lost: Git keeps the history.**

1. `docs/STATUS.md`: keep the `**Next step:**` line at the top, then a short **"Where things stand"** (10–15 bullets: what is live on bookfront.ca as of 2026-11-25, what is on the test site only, what waits on the owner), then **only the last 5 run entries**, each cut to 3 lines max (what changed, checked, left). Older entries: delete (they are in Git) and add one line: "Older entries: see `git log -p docs/STATUS.md`." Keep the environments table.
2. `docs/BOARD.md`: move cards that are clearly finished and live (deployed 2026-11-25: WEB-049/050/051/053/061/062/063/065/066 and earlier ones marked deployed) from Review to **Done**, only if the card or STATUS says deployed or HQ deployed it today (live deploy 2026-11-25 15:51 UTC included WEB-061, 062, 063, 065, 066). Don't delete cards. Don't reorder the Backlog. Don't move anything to Ready.
3. `docs/DECISIONS.md`: Open should hold only real open questions. If D-007, D-008, D-010 are answered somewhere (STATUS, HQ notes, requests: e.g. D-007 the demo shop's 30-min section uses VoIP.ms and is live; D-008 the owner emailed VoIP.ms on 2026-11-25), move them to Decided with the answer and the source. If not clearly answered, leave them open.
4. `docs/requests/`: don't change old requests. Add `docs/requests/README.md`: one line per request file (date, run, engine, one-line what, status: done/live/test/open).
5. Find docs that say something no longer true (old prices, "5-year", "24/7", "not deployed" for things now live, `VOIPMS_DID` commented on live — it is on since 2026-11-25). Fix plainly outdated facts; list anything unsure in the Result. Use `lib/pricing.ts` as the source of truth for prices.
6. `docs/22-call-cheat-sheet.md`: remove "24/7" ("takes messages on the hours you choose").

## Hard rules
- **Docs only** (`docs/` and root `README.md` if it is outdated). Don't touch `app/`, `lib/`, `components/`, `public/`, `supabase/`.
- Don't delete files; don't rewrite ADRs in `docs/decisions/` (they are history).

## Done means
- [ ] STATUS short and current; BOARD Done column updated; DECISIONS Open is real; requests README exists.
- [ ] Outdated facts fixed or listed. Only `docs/` (and README) changed (HQ checks git).
- [ ] `## Result` appended with a list of what changed.
