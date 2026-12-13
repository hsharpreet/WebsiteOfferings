# P10 · /demos page: 3 equal product tiles + combo, prices with their build, no underlines, AI animation, barber booking example
- From: owner, 13 Dec 2026. Word for word: docs/requests/2026-12-13-2330-owner-notes-pricing-order-home-demos.md (the "/demos" part). Do after P9. Component: components/portal/DemosView.tsx.
- Rules: no competitor names. EN + FR. Prices from lib/pricing.ts (CHRISTMAS50 price shown, regular struck through, same style as P9).

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.

## Steps
- [ ] 1. Layout: Product 1 Custom Website · Product 2 Booking system (alone) · Product 3 Custom AI Receptionist — all three tiles the SAME size. Then a "Combo: Custom Website + Booking" section (what you get + example + price build: Website + Booking − 10% = total), sized like the animated custom-website block. Then the Custom design add-on with NO price ("quoted on request").
- [ ] 2. Prices next to each product name, with how it's built (setup + monthly; combo broken into its two prices and the total).
- [ ] 3. No underlines on titles/shop names/addresses in tiles (e.g. "Pet Supply Shop", "Paws & Pantry Pet Supply, Calgary, AB"). The whole tile is clickable; only "Open this example" is underlined. Keep visible focus styles for keyboard users.
- [ ] 4. Product 3 picture: reuse the AI receptionist animation from /ai-receptionist (smaller text), playing by default; respect prefers-reduced-motion (show a still frame).
- [ ] 5. Product 2 example: a barbershop booking demo based on the Royal Fades design. IMPORTANT: lib/clients/royal-fades.ts is a REAL prospect with the owner's real phone. Do NOT link /s/royal-fades publicly. Make a fictional copy (e.g. "Northside Fades Barbershop", Calgary, our demo phone/booking flow, no real person's number or name) and use that as the example, with what it comes with. Note in Result so HQ can ask the owner if he'd rather use the real one with the barber's OK. Tests, tsc, lint, vitest, build. Tick; `## Result`. No deploy.
