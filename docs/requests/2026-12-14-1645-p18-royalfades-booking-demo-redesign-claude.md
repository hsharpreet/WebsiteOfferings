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
- [x] 1. Cover + shop card + hours.
- [x] 2. Services grouped with Book buttons + team section; colours.
- [x] 3. Update demo screenshot assets; tests; tsc, lint, vitest, build. Tick; `## Result` with what HQ should look at. No deploy.

## Result
Built 14 Dec. tsc, lint (0 errors), vitest (123 files / 1,335 tests) and `npm run build` all green. Not deployed, and not eyeballed in a browser (no way to run the app this session).

**What changed**
- `components/booking/ShopBookingPage.tsx` (new): cover photo, overlapping shop card (RF monogram, name, Calgary AB, phone, Open now chip, Call + Directions), hours table with today highlighted, services grouped Cuts / Beard / Kids / Combos with duration, price and a gold Book button, team of 3 with initials and "Book with ...", "Booking by Bookfront" footer. No reviews. EN + FR (`?lang=fr`). Navy `#0b1f4b` + gold `#e0b13a`; gold is only a fill or line (navy text on it), so AA holds.
- `components/booking/EmbedBooking.tsx`: new optional `preset` and `bare` props (the plain embed is unchanged). Book buttons open the existing booking flow below the page with the service (and barber) already chosen.
- `app/book/[slug]/page.tsx` + `lib/demo/royal-fades-profile.ts` (new): shops with a profile get the full page; others still get the plain embed. Only royal-fades has one.
- `lib/clients/royal-fades.ts`: added 2 placeholder barbers (Jay, Theo) so there are 3.
- Pictures: `public/portal/book-royal-fades.svg` (/demos Product 2 tile) redrawn as this page; the home phone (`PhoneBookingDemo.tsx` + `home.css`) now scrolls through the same layout. Both navy + gold.
- Test: `tests/unit/p18-royalfades-booking-page.test.ts`.

**Choices made (unattended)**
- Cover is `public/portal/barber.jpg`, already in the repo (barber trimming a beard). The /demos tile SVG uses a navy gradient + scissors drawing instead of the photo.
- The request said `/book/royalfades`; the real route is `/book/royal-fades` (the slug), which /demos and the phone link already use.
- The page shows "Calgary, AB" as asked; the /s/royal-fades website data still says Chestermere.
- Hours are the existing Royal Fades hours (closed Sun and Mon).

**HQ should look at:** `/book/royal-fades` at 375 and 1280 px (cover crop, card overlap, Book button scrolls to the time picker); `?lang=fr`; the home phone scroll; the /demos Product 2 tile; the Directions link and the Open-now chip.
