# J2 · WEB-138 step 2: per-shop Google review link
- From: HQ job list. Spec: `docs/specs/WEB-138-review-text.md`. Run after J1.

## Steps
- [x] 1. Add optional `googleReviewUrl` to the site/shop settings type and its validation (https only, trimmed; empty allowed = no review text). Show it as one field in the existing per-shop admin/settings form if one exists (EN/FR label "Google review link"); if there is no form yet, only type + validation + a note in Result.
- [x] 2. Tests for validation. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. Tick; `## Result`.

## Rules
- No database migration in this job (note in Result if one is needed). No deploy. Stop and write Result if near the $2 cap.

## Result
**Changed**
- `lib/site/review-url.ts` (new): `cleanGoogleReviewUrl` trims; https only; rejects spaces, embedded logins, hosts without a dot, and links over 300 characters.
- `lib/site/types.ts`: optional `TenantSite.googleReviewUrl`.
- `lib/site/intake.ts`: reads `googleReviewUrl` from `intake.json`; empty is fine, a bad link is listed as a problem.
- `lib/site/build-client.ts`: copies it onto the generated site.
- `lib/site/review-url.test.ts` (new).

**No form field:** there is no per-shop settings form (`/admin` only shows an overview and global switches), so the EN/FR "Google review link" label was not added. To set a link, put `"googleReviewUrl": "https://…"` in the shop's `intake.json`.

**Checked:** `npx tsc --noEmit` clean, `npm run lint` clean, `npx vitest run` 1136 passed (103 files).

**Choice made:** any https host is accepted (the spec says "validated https URL"), not only Google domains.

**Left:** WEB-138 steps 3 (scheduler) and 4 (/messaging replay). No database migration needed for this step; step 3 will likely need a way to record that the review text was sent. No deploy.
