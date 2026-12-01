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

## Result
- The call result (dropdown, follow-up date, notes, Save, Saved note) is now directly under the phone and address, and before What to offer, the site report and the script. Dropdown and Save share one row. Opening a card scrolls that row into view on a phone.
- Saving on To call still removes the card. The next card's top is scrolled into view. The note still says where it went.
- The `no_answer` label is "No answer / busy" / « Pas de réponse / occupé » / « No contesta / ocupado ». The stored value is unchanged.
- The WEB-106 test type error (TS2769 in `tests/unit/demo-chiropractor.test.ts`) is fixed so typecheck is clean.
- Files: `components/leads/LeadsView.tsx`, `app/globals.css`, `lib/i18n/leads-list.ts`, `lib/leads/types.ts`, `tests/unit/leads-call-lists.test.ts`, `lib/leads/list-filter.test.ts`, `tests/unit/demo-chiropractor.test.ts`.
- Checked: `npm run lint` 0, `npm run typecheck` clean, `npm test` 826 passed (81 files). Browser at 390×844 and 380×844 with a mocked list: dropdown and Save on screen when the card is open, side by side, 0 px horizontal overflow; choosing No answer / busy and Save drops that shop from To call (count 2 → 1) and the next shop is in view. Screenshots: `docs/test-reports/2026-12-01-leads-result/phone-390.png`, `phone-390-after-save.png`.
- Left: not deployed. HQ asks the owner, then deploys. The live site still has the old list until then.
