# WEB-138 step 1: review text template (PC Qwen)
- From: HQ, 2026-12-08. Spec: `docs/specs/WEB-138-review-text.md` (owner D-028 = A). Only step 1.

## Steps
- [ ] 1. In `lib/booking/texts.ts`, add a text kind `"review"` built by the same builder as the other kinds, EN + FR (ES may reuse EN), using the spec's two wordings (with first name / without name) and a `reviewUrl` input. If `reviewUrl` is empty, the builder returns null (no text). Keep "Reply STOP to opt out." Add tests in the existing texts test file: name / no name, EN / FR, empty URL → null, STOP line present, length ≤ 2 GSM-7 segments.
- [ ] 2. Run `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. All must pass. Write `## Result` (what changed, test counts). Tick each step.

## Rules
- Edit only `lib/booking/texts.ts`, its existing test file(s), and this request. No scheduler, no UI, no deploy, no git commands.
