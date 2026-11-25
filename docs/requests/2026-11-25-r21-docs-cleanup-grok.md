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
- [x] STATUS short and current; BOARD Done column updated; DECISIONS Open is real; requests README exists.
- [x] Outdated facts fixed or listed. Only `docs/` (and README) changed (HQ checks git).
- [x] `## Result` appended with a list of what changed.

## Result

Docs only. No app, lib, components, public, or supabase files. ADRs in `docs/decisions/` were not rewritten. Old request files were not edited. No files were deleted.

### What changed
- `docs/STATUS.md` — Next step kept (WEB-069 / migration 0010). New "Where things stand" (14 bullets). Last 5 runs only (20, 19, 18, 17, 16), three lines each. Older runs removed from the file. Environments table kept and brought up to 2026-11-25.
- `docs/BOARD.md` — Moved to Done, marked live 2026-11-25 15:51 UTC: WEB-049, WEB-050, WEB-051, WEB-053, WEB-061, WEB-062, WEB-063, WEB-065, WEB-066. Backlog order unchanged. Nothing moved to Ready. WEB-069 stays in Review (not deployed).
- `docs/DECISIONS.md` — Open is now D-010 and D-001 only. D-007, D-008 and D-006 moved to Decided.
- `docs/requests/README.md` — new index, one line per request file.
- Living docs corrected to `lib/pricing.ts`: `README.md`, `docs/PROJECT.md`, `docs/01-product-brief.md`, `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md` (the "24/7" line now says "on the hours you choose"), `docs/18-stripe-go-live.md`, `docs/25-ai-concurrency.md`, `docs/23-voipms-setup.md` (`VOIPMS_DID` is on), `docs/21-voipms-sms-plan.md`.
- Banners added so old plans are not quoted: `docs/02-mvp-scope.md`, `docs/07-build-plan.md`, `docs/08-risks-compliance.md`, `docs/09-go-to-market.md`, `docs/14-next-steps.md`.
- `docs/research/2026-11-24-voipms-sms-rules.md` — one-line update that D-008 is decided.

### How it was checked
- Read `lib/pricing.ts` and used it for every price written here. Compared the call sheet and `docs/06-pricing.md` to those numbers.
- Grep for "24/7" in the living price and status docs after the edit: no matches.
- Board headings checked: the nine live cards appear once, under Done. Review still has WEB-069, WEB-021, WEB-052, WEB-054, WEB-055, WEB-056, WEB-057, WEB-047, WEB-046, WEB-045, WEB-044, WEB-043, WEB-042, WEB-041, WEB-039.
- `npm test`: 336/336 passed. `npm run lint`: 0 errors, 5 existing warnings. `npx tsc --noEmit`: clean. No code was changed.

### Left / unsure
- D-010 stays open. VoIP.ms demo texts are live. WEB-058 still needs a new paid Retell agent. No owner answer was found.
- D-008 is recorded as decided because the run 21 brief says the owner emailed VoIP.ms on 2026-11-25. There is no sent-mail copy in the repo. Paying shops stay off VoIP.ms until they reply.
- The 15:51 UTC deploy's git commit is not written down here.
- Whether migrations `0006`, `0007`, `0008` and `0009` were applied during that deploy is not in the repo. The build runs did not apply them. `0010` is not applied. WEB-069 is not deployed, so bookfront.ca may still say 5 calls.
- WEB-052, WEB-045, WEB-046, WEB-047, WEB-055, WEB-056 and WEB-057 were on main before 15:51 and are treated as live. HQ did not name them, so they stay in Review.
- WEB-043 and WEB-044 stay in Review. The 30-minute demo path is live via WEB-061. Short-link migration `0006` is not confirmed.
- Left as history, not rewritten: ADRs, old request files, `docs/reports/`, Done cards that describe the prices of the day they shipped (WEB-022, WEB-023, WEB-026, WEB-028, WEB-031), and `docs/media/AD-RULES.md` still says ads use night navy and pole red.
- Notion was not updated. The Notion connector was not signed in.
