# WEB-132: read the call-back agent id from the server settings (so HQ can switch the demo on without a code change)
- From: owner via terminal, 16 Dec 2026 ~23:00 UTC ("Apply callback table … let me try right now")
- Agent: backend-dev

Context: the table (step 8) is applied on live. `CALLBACK_AGENT` in `lib/callback/retell-call.ts` is hard-coded `null`, so step 9 would need a code change and a release each time the agent changes.

## Change
1. `lib/callback/retell-call.ts`: read the agent from env: `CALLBACK_AGENT_ID` (required) and `CALLBACK_AGENT_VERSION` (optional integer). If the id is unset, behave exactly as today (no call placed, skip reason logged). Validate the format (`agent_` + hex); a bad value counts as unset.
2. Add both to `.env.example` with a comment. Real values only on the server.
3. Unit tests: unset, bad format, set with and without version.
4. Don't change the quiet hours, the 45-second rule, the allow-list, or the flag logic.
5. Update WEB-132 spec step 9's note to say the id goes into the server's env, not the code.

## Checks
Lint, typecheck, and the full test suite pass. Commit. Do not deploy and do not call Retell. HQ releases it with the owner's OK and creates the agent.

## Result
