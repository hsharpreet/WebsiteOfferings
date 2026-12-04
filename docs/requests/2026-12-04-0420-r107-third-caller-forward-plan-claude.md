# r107 Turn on 3rd-caller forwarding and test it on Bookfront's own AI line (D-026 = A)
- From: owner Tg 1360 (2026-12-04): "we would need to turn it on so that the numbers or the customers aren't lost. We can try and test with our number for Bookfront AI receptionist." Card WEB-127.
- Background: `docs/25-ai-concurrency.md` (forward switch `AI_CONCURRENCY_APPLY_RETELL=1`; Bookfront's (855) line is NOT in `ai_lines`, so it is skipped today).
## Do (prepare only — HQ applies on the live server with the owner present)
1. Write `docs/runbooks/third-caller-test.md`: exact steps to (a) add a TEST `ai_lines` row for the (855) Bookfront number with `max_concurrent` = 2 and the shop phone = a number the owner gives (placeholder `<OWNER_MOBILE>`), as a SQL snippet or admin script with a matching removal snippet; (b) set `AI_CONCURRENCY_APPLY_RETELL=1` in the live env and restart; (c) the call test: 3 phones call the (855) number within 20 s, expected result per call (1 and 2 = AI, 3 = forwarded to owner mobile after ringing), what to look at in `ai_live_calls` and the Retell dashboard; (d) how to reset `inbound_fallback_enabled` if it sticks on; (e) rollback.
2. Check the code paths in `app/api/retell/inbound` and `events` for anything that would break with the (855) row (e.g. Bookfront's own agent books owner calls via Cal.com — the row must not change that agent's behaviour for calls 1–2).
3. Unit tests for any helper script you add. lint, tsc, tests.
No live changes, no Retell API writes. `## Result` with the runbook path and anything risky.

## Result (2026-12-03, unattended, Claude)

**Runbook:** `docs/runbooks/third-caller-test.md`. Prepared only. Nothing applied, no Retell API calls, live server and database not looked at.

**Changed:** the runbook; `tests/unit/retell-855-test-row.test.ts` (4 tests); pointer in `docs/25-ai-concurrency.md`; `.env.example` comment (said 5 calls, now 2); `docs/tickets/parking-lot.md`, `docs/BOARD.md`, `docs/STATUS.md`. No helper script (SQL and curl snippets only) and no route code.

**Code check (`app/api/retell/inbound`, `events`) with a (855) row:**
- Calls 1–2: the reply changes from an empty `call_inbound` to `metadata.bookfront_action = accept` plus `dynamic_variables.shop_name`. No agent or greeting override. The repo's copy of the Bookfront prompt does not use `shop_name`; the live flow was not read. Cal.com booking code is not touched by these routes.
- The row must have `retell_agent_id` null. Otherwise web calls on the same agent are counted against the line.
- With the flag on, every ended call on the line sends a "backup mode off" PATCH. If it fails, the events route answers 500 so Retell retries.

**Checks:** `npm run lint` clean, `npx tsc --noEmit` clean, `npm test` 955 passed (92 files). The runbook's SQL and shell commands were not run. No qa-tester run (docs and one test file). A separate targeted test run and a scripted edit were denied by permissions; the full run covers the tests and the edits were made by hand.

**Risks**
1. Retell's docs do not say fallback works on an imported SIP number (this one is on a Twilio trunk), or what the trunk needs. The call test decides it.
2. Backup mode is switched on while call 2 is still in our webhook, so call 2 might be forwarded too. Not stated in the docs.
3. If a `call_ended` is lost, or all retries of the "off" PATCH fail, backup mode stays on and every caller reaches the owner's mobile. Nothing clears it automatically (watchdog added to the parking lot). Fix this before the first AI shop.
4. The flag applies to every `ai_lines` row; the runbook lists them first.
5. Call 3 will probably go straight to the mobile without our webhook, so it may leave no `ai_live_calls` row. The "about 40 seconds of ringing" in Retell's docs is the workspace cap, not this switch.
6. Real callers during the test window can be forwarded to the owner's mobile. Pick a quiet hour.

Retell pages read 2026-12-03: update-phone-number (fallback can be an external number, not the same number; `null` removes it), inbound-call-webhook (10 s, 3 attempts, then the number's inbound agent), register-webhook (agent webhook replaces the account one), secure-webhook.

**Left:** owner gives the mobile number and picks a quiet time; HQ runs the runbook with them and records the result in `docs/test-reports/`.
