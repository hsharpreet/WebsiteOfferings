# r101b VoIP.ms wait 25 s → 35 s (WEB-120 follow-up, URGENT)
- From: HQ review of r101, 2026-12-03. Owner approved going live once fixed (Tg 1242).
HQ measured VoIP.ms at 21 s, 29 s and 30 s from both the server and the laptop, so 25 s still fails.
## Do only this
- `lib/sms.ts`: `VOIPMS_TIMEOUT_MS = 35_000`.
- Update the tests that assert 25 000 (e.g. `lib/sms-voipms.test.ts`) to 35 000, and any "25 s" wording in comments/docs.
- Nothing else. No deploy, no texts. Lint, typecheck, tests, build. `## Result` here.

## Result
- **What changed:**
  - `lib/sms.ts`: raised `VOIPMS_TIMEOUT_MS` from `25_000` to `35_000` and updated the JSDoc comment from `25 s` to `35 s`.
  - `lib/sms-voipms.test.ts`: updated the `VOIPMS_TIMEOUT_MS` test description and `AbortSignal.timeout` assertions from `25_000` / `25 s` to `35_000` / `35 s`.
  - `docs/BOARD.md`, `docs/STATUS.md`: updated `WEB-120` and current Next step to reflect the 35 s timeout (r101b).
- **How it was checked:**
  - `npm run lint`: 0 errors, 0 warnings.
  - `npx tsc --noEmit`: clean.
  - `npm test`: 931 passed (91 files).
  - `npm run build`: green (83 static pages + Proxy).
- **What's left:**
  - HQ deploys live (owner approved going live once fixed, Tg 1242; no DB migration needed) and re-tests "Text them the info" on `bookfront.ca`. No deploy and no live texts were run in this session.
