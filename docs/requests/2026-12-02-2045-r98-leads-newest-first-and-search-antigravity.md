# Leads: newest first in Completed/Follow-ups, and one search across all lists (phone + name)
- From: owner via Telegram, 2026-12-02 20:43 UTC (msg 1188). Owner approved live release with tonight's batch.
- Agent: frontend-dev + backend-dev (small). Run AFTER r97 (same files).

## Owner's words
"The list when it goes to completed or follow-ups, it is in the ascending order of when we call them. It needs to be in the opposite; the last one should be the first one on the list."
"We also need the ability to search the businesses by the phone number because we have received callbacks for the people who could not attend, and it's really hard to find out which business is calling us back. So let's put a search feature on the top which would search in all the lists at the same time quickly. This would help us narrow down, find the business, add the notes ..."

## Do
1. `/leads` Completed and Follow-up lists: sort by the last call/update time, newest first. Other lists keep their current order.
2. A search box at the top of `/leads` (EN/FR/ES placeholder: "Search by phone or business name"). It searches every list at once: To call, Follow-ups, Completed, and any other tab.
   - Phone match ignores formatting: digits only, last 7 or 10 digits match ("4035550123", "(403) 555-0123", "555-0123", "+1 403…" all find the same lead). Also match business name, owner name and notes (case-insensitive).
   - Results show as normal lead cards with a small tag for which list each is in, so notes and outcome can be edited right there. Clearing the box returns to the normal view. Results appear while typing (debounced about 200 ms). It must stay fast with a few thousand leads (search server-side or on the already-loaded data, whichever the page uses now; the same leads password protects it).
3. Tests: newest-first order, phone formats, name/notes match, cross-list results, empty query.
4. Screenshots (1280 and 380 px) of a search by phone into `docs/test-reports/2026-12-02-r98/`.

## Rules
No deploy, no texts. Lint, typecheck, full tests. Update `docs/STATUS.md`, add `## Result` here.
