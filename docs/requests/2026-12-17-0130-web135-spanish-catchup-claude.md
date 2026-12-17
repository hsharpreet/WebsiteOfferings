# WEB-135: Spanish catch-up for all site text changed since 7 Dec (idle slot)
- From: HQ, 17 Dec 2026 01:30 UTC. The owner wants the weekly allowance used before the 10 PM MT reset (Tg 2412); Spanish is idle-slot work (owner 7 Dec).
- Agent: frontend-dev
- Hard stop: commit what is done by 03:45 UTC (weekly reset 04:00 UTC), ticking steps so it can resume.

1. List every English string changed since 7 Dec (git log on the message/locale files and pages: pricing split, booking-only plan, lead email (not needed: email is English), Cloudflare-free, home layout, AI receptionist wording) whose Spanish copy is missing or out of date.
2. Update the Spanish (`es`) copy to match. Same meaning, natural Latin-American Spanish, prices and codes unchanged. Same claim rules as English; no new claims.
3. Tests: add or adjust the locale completeness test so a missing `es` key fails.
4. Lint, typecheck, tests. Commit. Do not deploy.

## Result
