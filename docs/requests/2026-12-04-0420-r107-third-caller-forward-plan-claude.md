# r107 Turn on 3rd-caller forwarding and test it on Bookfront's own AI line (D-026 = A)
- From: owner Tg 1360 (2026-12-04): "we would need to turn it on so that the numbers or the customers aren't lost. We can try and test with our number for Bookfront AI receptionist." Card WEB-127.
- Background: `docs/25-ai-concurrency.md` (forward switch `AI_CONCURRENCY_APPLY_RETELL=1`; Bookfront's (855) line is NOT in `ai_lines`, so it is skipped today).
## Do (prepare only — HQ applies on the live server with the owner present)
1. Write `docs/runbooks/third-caller-test.md`: exact steps to (a) add a TEST `ai_lines` row for the (855) Bookfront number with `max_concurrent` = 2 and the shop phone = a number the owner gives (placeholder `<OWNER_MOBILE>`), as a SQL snippet or admin script with a matching removal snippet; (b) set `AI_CONCURRENCY_APPLY_RETELL=1` in the live env and restart; (c) the call test: 3 phones call the (855) number within 20 s, expected result per call (1 and 2 = AI, 3 = forwarded to owner mobile after ringing), what to look at in `ai_live_calls` and the Retell dashboard; (d) how to reset `inbound_fallback_enabled` if it sticks on; (e) rollback.
2. Check the code paths in `app/api/retell/inbound` and `events` for anything that would break with the (855) row (e.g. Bookfront's own agent books owner calls via Cal.com — the row must not change that agent's behaviour for calls 1–2).
3. Unit tests for any helper script you add. lint, tsc, tests.
No live changes, no Retell API writes. `## Result` with the runbook path and anything risky.
