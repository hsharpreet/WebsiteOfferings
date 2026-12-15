# WEB-089 step 6a · Per-shop booking settings: server side (data, validation, routes)
- From: owner Tg 2273/2277 (15 Dec): "Let's start with the priority order that you are suggesting, including the booking system." Order: dog-bowl ✅ → dashboard drill-down ✅ → this.
- Spec: docs/specs/WEB-089-inhouse-booking.md (step 6) and docs/specs/WEB-081-admin-portal.md (Phase 3, owner-password cookie). Read both, plus `lib/booking/*` (availability, repo-supabase, get-repo) and `supabase/migrations/0013_inhouse_booking.sql`.
- Context: 0013 is applied on the live database. 0015 is NOT applied. Do not write or apply any migration that changes live tables. If settings need new columns, write the migration file only (next free number), mark it "not applied" in the spec, and make the code work against the existing columns or an in-memory fallback until it is applied.

## Steps
- [ ] 1. Settings model + validation (`lib/booking/settings.ts`, new): staff (name, active), weekly hours per staff/shop, closed dates, services (name EN/FR, length min, buffer min, price CAD, which staff), slot grid (5/10/15/20/30/60), accent colour (hex), shop phone. Zod (or the repo's existing validator) with clear error messages; reuse `TenantSite` shapes; unit tests for good and bad input (overlapping hours, length not a multiple of the grid is allowed, negative price, bad hex, closed date in the past).
- [ ] 2. Server routes under `/api/admin/booking/[shop]/settings` (GET + PUT), protected by the existing `/admin` owner-password cookie check (same helper as WEB-081; 401 without it). PUT validates, then writes through the repository (Supabase when configured, in-memory fallback in tests). Route tests: 401, 400 with field errors, 200 round-trip. `/book/<shop>` reads the saved settings (hours, services, grid, accent) instead of hard-coded demo data when settings exist; demo shops keep working unchanged when none exist.
- [ ] 3. Tick step 6 sub-steps in docs/specs/WEB-089-inhouse-booking.md (add "6a server side done, 6b admin screen next"). tsc, lint, vitest, build. `## Result` with what changed and any migration file written. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. No database commands.
