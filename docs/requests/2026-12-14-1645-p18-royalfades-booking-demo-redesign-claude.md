# P18 · Royal Fades booking-only demo (/book/royalfades): make it look like a real shop's booking page we can sell
- From: owner (Telegram 14 Dec 16:37 UTC), word for word: "we want to make some modifications to this demo itself, and then maybe you update the pictures wherever needed to something similar to the link we explored yesterday, which was Royal Barber Shop on Setmore. It shows a picture on the top of any barber doing whatever, and then it shows their logo and contact us information, hours, and then services. I don't think we need to have reviews or a link for... we can also have team information. So review that link again and update our Royal Fades booking system demo accordingly. Maybe throw in some colours as well since it's very plain. I understand this is a demo, but it needs to be like a real demo that we can sell to customers."
- Reference (look at layout only, never copy their text, photos or logo): HQ notes in docs/research/2026-12-13-pricing-booking-vs-setmore.md section 5 (royalbarber05.setmore.com: cover photo on top, logo + name + phone/address, hours, services list with prices + book buttons, team).

## What to build (demo data only; this is the booking-only product page a client would get)
1. Cover banner on top: a barber-at-work photo. Use an image already in the repo's public/ demo assets if one fits; otherwise a royalty-free one already licensed in the repo, or a tasteful gradient + illustration. No hotlinking. No real people's names.
2. Shop card overlapping the cover: round Royal Fades logo (simple monogram "RF" is fine), name, phone 403-713-1007, address line "Calgary, AB", "Open now"/hours chip, buttons Call and Directions.
3. Hours table (today highlighted).
4. Services: grouped list (Cuts, Beard, Kids, Combos) with duration, price and a Book button each, which opens our existing booking flow.
5. Team: 3 barbers with avatar initials, specialty, "Book with ..." button. No reviews section.
6. Colour: Royal Fades brand = deep navy + gold accent (or royal purple + gold), white cards; must pass contrast (AA). Keep our "Powered by Bookfront" small footer.
7. Mobile first (375), also good at 1280. EN + FR text for any new UI labels.
8. After it is done, the /demos Product 2 picture and the home phone demo (P17) should show this new page: update the screenshot asset if it is a static image.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.

## Steps
- [ ] 1. Cover + shop card + hours.
- [ ] 2. Services grouped with Book buttons + team section; colours.
- [ ] 3. Update demo screenshot assets; tests; tsc, lint, vitest, build. Tick; `## Result` with what HQ should look at. No deploy.
