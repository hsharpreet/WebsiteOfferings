# Leads dashboard: called leads leave the "To call" list (To call / Follow-ups / Completed)
- From: owner via Telegram, 2026-12-01 15:47 UTC (msg 965)
- Agent: frontend-dev (small change, no new backend)

## Owner's words
"Whenever we make a call and we say no answer or any information is submitted, can we either move that into a separate list? ... We could have something like active, completed, and everything goes under the completed if there are no follow-ups. And then there would be follow-ups, and by default, we only want the list which we haven't called or selected anything in the dropdown after the call. For example, I call the first business and there is no answer. I click on no answer. It should move to another list and disappear from the active or the ones we need to make the call kind of list."

## What HQ found
`components/leads/LeadsView.tsx` `matches()`: "to_call" = status `new` OR `no_answer`, so a no-answer lead stays in the call list. That is the bug.

## Do
1. Filters, in this order, default = To call:
   - **To call** = status `new` only (never touched after a call).
   - **Follow-ups** = any status other than `new`, `do_not_call`, `customer`, `not_interested`, that has a follow-up date, PLUS every `call_back` and `no_answer` lead with a follow-up date. Sorted by follow-up date, due/overdue first.
   - **Completed** = everything else that is not `new` (no follow-up date, or a final status: interested-without-date, customer, not interested, do not call, no answer without a date).
   - **All**.
   Simple rule to implement: `new` → To call; else has `follow_up` date (and status not do_not_call/not_interested/customer) → Follow-ups; else → Completed.
2. After Save on a card, the lead disappears from the current list straight away and the chip counts update (no reload). Show a short "Moved to Follow-ups / Completed" note.
3. Keep "Interested" visible somehow: a small badge on the card is enough; drop the old Interested chip if it no longer fits.
4. Text in EN, FR and ES together (rule: translate every change).
5. Unit tests for the new `matches()` rule (each status, with and without a date). Run lint, typecheck and the full test suite.

## Rules
- Edit only the leads UI and its tests. No API, schema or data changes. No deploy (HQ asks the owner).
- Update docs/STATUS.md and add a line under `## Result` at the end of this file: what changed, test count.

## Result
Called leads leave To call as soon as a result is saved. Chips, in order, default To call: To call (`new` only), Follow-ups (a follow-up date, except do not call / not interested / signed up; soonest date first), Completed (everything else that is not `new`), All. A save updates the list and the counts with no reload and shows "Moved to Follow-ups" or "Moved to Completed" (EN/FR/ES). The Interested chip is gone; the card keeps an Interested badge (FR Intéressé, ES Interesado).

Files: `lib/leads/list-filter.ts`, `lib/leads/list-filter.test.ts`, `lib/i18n/leads-list.ts`, `components/leads/LeadsView.tsx`, `tests/unit/leads-call-lists.test.ts`, `app/globals.css` (`.leads-moved` only). No API, schema or data change.

Checked: `npm run lint` 0. `npm test` 816 passed (80 files; +12 list-rule tests, +3 UI tests that click Save). `npm run typecheck` fails only in `tests/unit/demo-chiropractor.test.ts` TS2769 (WEB-106, from run 86, not this change). The save path was not opened in a live browser (nothing on port 3000, and saving there would change real leads). Not deployed.

Left: HQ looks at `/leads` on a phone. A no-answer or call-back with no date goes to Completed; set a date to keep it under Follow-ups. WEB-109 is in Review.
