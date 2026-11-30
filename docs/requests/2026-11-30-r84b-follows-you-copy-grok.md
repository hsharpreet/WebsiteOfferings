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
