# Leads dashboard: put the call result (dropdown + Save) at the top of each card; ship with the list change
- From: owner via Telegram, 2026-12-01 20:38 UTC (msg 1027)
- Agent: frontend-dev

## Owner's words
"For the leads dashboard, I have given you a feedback yesterday that we need to take out the ones for which we are calling them and we don't receive no answer or they don't pick up or the line is busy. So the moment we select that option and we click on save, I just want it to go away from the list so we can find the next business to call. Right now, we are like we call 10 customers and I have to scroll down every single time I make a call. ... And if it's not called yet, then it would stay only in that list.
The other feedback is that why don't we move the option to after the call options like on the top right after the business details and just before what to offer? Because the thing is again, I have to scroll too much to find that option, select it and then save it."

## Context
- Part 1 (called leads leave "To call" on Save) is already built and HQ-passed in r85 (`lib/leads/list-filter.ts`), but NOT live yet. The owner is using the live site, which still has the old list. Nothing to rebuild; make sure it still works with the new layout.
- `npm run typecheck` fails in `tests/unit/demo-chiropractor.test.ts` (TS2769, WEB-106). Fix that test's types so the release is green.

## Do
1. In `components/leads/LeadsView.tsx` LeadCard: move the "After the call" block (result dropdown, follow-up date, notes, Save button, Saved/Moved note) to sit right after the business details (name, phone, address, category) and BEFORE "What to offer" / site report / price box / scripts. Phone-first: the dropdown and Save must be visible without scrolling on a 390×844 screen when the card is open.
2. After Save on the To call list, the card leaves the list and the next lead is at the top (scroll the list so the next card's top is in view if needed).
3. Busy / no pickup: if there is no "Busy" or "No pickup" status, "No answer" covers it — label it "No answer / busy" in EN, FR, ES (label only, no data change).
4. Tests: card order (result block before offer block), Save removes from To call. Run lint, typecheck, full tests.

## Rules
UI + tests only. No API/schema/data changes. No deploy (HQ asks the owner). Add `## Result` with test count.
