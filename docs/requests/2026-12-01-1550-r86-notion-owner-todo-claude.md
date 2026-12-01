# Notion: re-sort "Owner To-Do (all projects)" into clear sections
- From: owner via Telegram, 2026-12-01 15:47 UTC (msg 965)
- Agent: main session, Notion only. No code changes.

## Owner's words
"Could you please have the Notion pages updated, specifically the one for me? It has information not in the sequence. We need to have the categories defined, what are pending items, what you're waiting for me, and if it's done, let's move it under done. I found a piece set to never sleep already, but it was in between the page. That's just an example."

## Do
1. Read `C:/Users/Harpreet/Coding/_HQ/PENDING-FOR-OWNER.md` and the Notion page "Owner To-Do (all projects)" https://app.notion.com/p/42825c2ad4f081188d8df93613b0964f
2. Rebuild the page with these sections, in this order:
   - **🔴 Waiting on you** (owner must act or decide; newest/most urgent first; one line each + the link/guide if any)
   - **🟡 Pending (HQ/agents working on it)** (owner does nothing; say what and roughly when)
   - **✅ Done** (bottom, collapsed toggle; date done). Already-done items (e.g. "PC set to never sleep") go here, not in the middle.
   Inside each section, group by project (Bookfront, Videos, tru-agentic-visions, YieldScreener, PC/HQ).
3. A one-line legend at the top: "Updated <date>. Red = you, Yellow = us, Green = done."
4. Do not lose any item: anything you are unsure about goes under Waiting on you with "(check)".
5. Write the same content back to `_HQ/PENDING-FOR-OWNER.md` so both match.
6. Plain business words: no file paths, test counts or tech jargon on the Notion page.

## Result
- Notion page rebuilt: Waiting on you 11 items + 4 dates, Pending 5, Done 11 (collapsed; "PC sleep = Never" moved here). Decisions kept in a collapsed toggle. 4 guide sub-pages kept.
- Unsure: "paste receptionist fixes" (Done list says pasted) stays under Waiting with "(check)".
- Dropped from Pending as already live: admin password/cookie banner, Scroll Film demo.
- `_HQ/PENDING-FOR-OWNER.md` rewritten to match. No code changed, so no tests run.
