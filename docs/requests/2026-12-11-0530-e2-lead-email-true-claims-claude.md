# E2 · Lead email: true AI claim (small fix)
- From: HQ review of E1 (2026-12-11). `lib/leads/info-email.ts` says the AI receptionist books appointments "day or night". Site and ads only claim what is true (WEB-125, D-025): it answers in the hours the shop chooses, 2 calls at once. The owner was shown this line: "It answers your phone in the hours you choose, handles common questions and books appointments, 2 calls at once."

## Steps
- [ ] 1. Use exactly that sentence in the template; update the test to assert it and assert the words "day or night", "24/7", "always on", "every call" never appear in the email. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result` with the new preview.

## Rules
- Only this template and its test. No deploy.
