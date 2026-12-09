# J2 · WEB-138 step 2: per-shop Google review link
- From: HQ job list. Spec: `docs/specs/WEB-138-review-text.md`. Run after J1.

## Steps
- [ ] 1. Add optional `googleReviewUrl` to the site/shop settings type and its validation (https only, trimmed; empty allowed = no review text). Show it as one field in the existing per-shop admin/settings form if one exists (EN/FR label "Google review link"); if there is no form yet, only type + validation + a note in Result.
- [ ] 2. Tests for validation. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. Tick; `## Result`.

## Rules
- No database migration in this job (note in Result if one is needed). No deploy. Stop and write Result if near the $2 cap.
