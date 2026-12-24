# Call-back: open it to every caller who hangs up within 15 seconds (855 line)
- From: owner via the HQ dashboard, 2026-12-24 12:56 MT (card C-02):
> I tried it yesterday, and it's working fine. I know we said we don't want to do it to other numbers because of the CRTC rules. I guess we can still turn it on because we're not expecting a lot of callbacks on that number, and we will let the agent call to whoever calls and disconnect within first 15 seconds. Nothing to worry.
- Today the call-back only rings numbers in `CALLBACK_DEMO_ALLOW_E164` (lib/callback/logic.ts decideCallback + lib/callback/retell-call.ts placeRetellCall both check the list). The owner's test call worked.
## Build (small steps)
- [ ] 1. New env `CALLBACK_OPEN=1` (off by default). When on, any caller qualifies; the allow list still works when it's off. Both checks (decideCallback and placeRetellCall) must follow the same rule. Never call a number that isn't strict E.164 North American (+1, 10 digits), toll-free (+1 800/833/844/855/866/877/888), our own numbers, or anonymous/blocked.
- [ ] 2. Hang-up window: from 45 s down to 15 s (`MAX_MISSED_MS`, an env override `CALLBACK_MAX_MISSED_MS` is fine). Keep the existing calling hours (quiet hours on the Alberta clock).
- [ ] 3. At most one call-back per number per 24 h, and at most 20 call-backs a day in total (use the existing attempts table; add a query, no new table unless needed — if a migration is needed, write the file only and say so).
- [ ] 4. Unit tests for each rule (open/closed, 15 s edge, toll-free, own number, 24 h limit, daily cap, quiet hours).
- [ ] 5. Update docs/retell-bookfront-agent.md (call-back section) and the ADR log.
- Checks: `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build` green. No deploy, no server .env change (HQ does that after the owner's OK).
- `## Result`: files, tests, and the exact env lines HQ should set on live.
## How to work
- Files: Read / Grep / Glob / Edit / Write. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`, `grep`.
