# J1 · WEB-138 step 1: review text template
- From: HQ job list (owner 2026-12-09: "split them into multiple small jobs"). Spec: `docs/specs/WEB-138-review-text.md` (D-028 = A). A previous PC attempt was reverted.

## Steps
- [ ] 1. `lib/booking/texts.ts`: add kind `"review"` (EN + FR; ES may mirror EN). Wording from the spec: with first name "Bookfront for <Shop>: Hi <Name>, hope your visit went well! A quick Google review helps a lot: <link> Reply STOP to opt out." / without name "Bookfront for <Shop>: Hope your visit went well! A quick Google review helps a lot: <link> Reply STOP to opt out." FR equivalent. Needs a `reviewUrl`; if it is empty, the review text is not built (return null or a typed "skip", without breaking the other kinds' return type for callers).
- [ ] 2. Tests in the existing texts tests: name / no name, EN / FR, empty URL → no text, STOP line, ≤ 2 GSM-7 segments; existing kind-loop tests still pass. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. Tick; `## Result`.

## Rules
- Only `lib/booking/texts.ts`, its tests, this file. No deploy. Stop and write Result if near the $2 cap.
