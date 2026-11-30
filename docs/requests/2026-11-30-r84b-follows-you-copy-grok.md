# Run 84b (Grok): shop-customer wording for the "Follows you" section on /s/northline-film
- From: HQ review of r84 (frames and component PASS).
- Agent: frontend-dev (copy only)

The section under the turning chair on `/s/northline-film` (`components/site/BarberFilmScene.tsx` + its EN/FR strings) talks like a developer: "49 studio frames preloaded progressively for instant response", "from -60° to +60°", "Automatically drops to a single crisp still…", and the angle readout "-8°". A Northline customer would never read that.

## Change
- Keep the heading "The chair turns to meet you." and the small badge "Follows you · Custom on request" (that badge is for prospects).
- Replace the paragraph and bullets with short barbershop copy in Northline's voice, EN + FR, e.g.: "Our signature chair. Brass, leather, and twenty minutes that are all yours." Bullets → 3 real shop points (hot-towel finish, classic and modern cuts, book online in under a minute) — no technical words, no frame counts, no degrees, no "reduced motion".
- Hide the degree readout (keep the drag hint "Drag to turn" and the slider).
- Keep tests green; update any test that asserts the old text.

## Done means
lint, typecheck, test pass; Result filled; STATUS updated. HQ deploys to TEST.

## Result

Shop-customer wording is on `/s/northline-film` under the turning chair. Heading and badge are unchanged. The paragraph and three bullets are barbershop copy in English and French. The degree number is gone. "Drag to turn" (desktop: "Move cursor left or right — or drag"; phone: "Drag left or right to turn" / « Glissez à gauche ou à droite ») and the slider stay.

**Files:** `components/site/BarberFilmScene.tsx` (EN/FR lead and bullets), `components/site/FollowsYou.tsx` (degree readout removed), `lib/site/follows-you.test.ts` (asserts the new copy and that the old frame-count line is absent).

**Checked:** `npm run lint` 0 errors, `npm run typecheck` clean, `npm test` 795 passed (77 files). Browser at `http://localhost:3000/s/northline-film`: EN at 1280 px and FR at 380 px, drag still turns the chair (desktop frame 20→49, phone 17→1), no degree in the visible text, 0 px sideways overflow. Screenshots: `docs/test-reports/follows-you/r84b-en-1280-hint.png`, `docs/test-reports/follows-you/r84b-fr-380-copy.png`.

**Left:** HQ deploys to TEST. Card `WEB-101` stays in Review.

HQ review (2026-11-30): **FAIL**. Copy is good, but `npm run build` fails: lib/site/follows-you.test.ts(186,9) TS2769 — '{ site: TenantSite; }' missing required 'children'. `npm run typecheck` does not catch it; the build's type check does. Sent back as r84c.
