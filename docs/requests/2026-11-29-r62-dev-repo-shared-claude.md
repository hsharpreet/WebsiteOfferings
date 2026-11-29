# Run 62 (Claude): fix the shared dev booking repo so `/m/<token>` finds bookings made by `/api/book` (dev only)
- From: HQ review of Run 61 (FAIL, 2026-11-29). See the HQ review note at the end of `docs/requests/2026-11-29-r61-manage-page-visual-check-claude.md`.
- Agent: Backend dev

## Do
1. `lib/booking/save.ts`: `getDevBookingRepo()` must return one instance per server process, shared by route handlers and server components. Store it on `globalThis` (typed, e.g. `globalThis.__bookfrontDevRepo`). `resetDevBookingRepo()` clears that global.
2. Check for the same module-variable pattern in the dev SMS store / pending-choice store from Run 60 (`lib/booking/texts.ts`, `lib/booking/inbound.ts`) and fix it the same way.
3. A unit test that two imports (or `vi.resetModules()` then re-import) return the same repo.
4. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- **Do not start a dev server** (HQ runs the browser check). No deploy, no texts, no Twilio, no DB. Production paths must not change behaviour (the dev repo is never used in production builds).
- Update `docs/STATUS.md` and the Result below.

## Result

## Result
- **Changed:** `lib/booking/save.ts` (dev repo on `globalThis.__bookfrontDevRepo`, reset clears it); `lib/booking/texts.ts` (dev SMS store, which includes the pending-choice store, on `globalThis.__bookfrontDevSmsStore`); `inbound.ts` had no module-level state, so unchanged. New test `lib/booking/dev-repo-shared.test.ts` (same instance after `vi.resetModules()`, reset works).
- **Checked:** lint, typecheck, 623 tests, build all green. No dev server, no deploy. Production paths unchanged.
- **Left:** HQ re-runs the `/m/<token>` browser check. Notion sync skipped (not attempted in unattended run).

**HQ review of r62 (2026-11-29): PASS.** globalThis fix verified in the browser; EN/FR flows OK at 380 px. See test-report README.
