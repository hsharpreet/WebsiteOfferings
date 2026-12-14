# P17 · Live site polish round 3 (banner, logo, menu, underlines, AI tile, hero centring, phone demo, footer, demos link)
- From: owner (Telegram 14 Dec 16:37 UTC). Word for word below. Owner: "As always, work on your speed ... feel free to ask me questions or suggest me otherwise if you think it should be different." Owner has already approved going live after HQ checks.
- The Royal Fades booking demo redesign is a SEPARATE job (P18). Here only change the /demos link + picture (item 9).

> Starting with increasing the font size of the offer banner on the top which says "CHRISTMAS50". We want to increase the size. As well as the storefront logo size needs to be capital, maybe it's going to look nicer and a little big would be nice.
> Moving on to the menu items, I think they are sleek now, but they can also be bigger in size, one or two steps higher.
> Then I find that the "Contact Us" is underlined still, as well as "Start My Order" and "Build Your Website" buttons. So let's not underline those buttons because they are already having a colour that differentiates them visually. We don't need to underline anything, at least on the homepage.
> What I need is on the front page where we have "Pick Your Window", which is "Custom Website" or "Website + Booking", I want to add a tile just underneath, and maybe it can be as wide as both the tiles on the top, for the "Custom AI Receptionist" as well, and that can lead to the "Custom AI Receptionist". I see it's already there, it's just that it seems like it's just a text explaining something, not a separate product. So maybe you don't need to add, just edit the one that says sample call, right? It just needs to have same information like the pick your window two tiles above, custom website and custom website plus booking.
> Other thing I noticed is that if I stretch the window little wide just to see how the website is, for some reason it seems like the homepage where we have this demo with a dog and bookings while you sleep text is far on the right, not in the middle of the website, and the rest of the website is pretty much fine.
> Then on the demo, there is a phone now showing how your website is going to look like. It's looking really weird. It would have been great like if we could maybe stack the items so it's scrollable rather than showing the way it is right now. And if it's too much to do, then you can just put the demo pictures from Fresh Royal Fades link, the one that just shows booking system, or it just need to look visually better. Right now it's not.
> And lastly, at the footer, I see that we have written our business information, and then for the email, for some reason there is a bullet or dot there which we don't, I don't think we need that. And then there's a Canada flag along with saying a Canadian business, and both are in two lines, and I think it should be in line. Also make sure this flag is Canada flag, it seems like it's a different flag to me ... We can add emoji here.
> When I click on the demos link, we have Product 2 Booking System, and ... the link that goes to this booking system and the picture, it's not for booking system, it's Custom Website + Booking System. So the example is wrong in the demo. So what we need to do is we need to change the link from bookfront.ca/s/royalfades to bookfront.ca/book/royalfades, the way you had before, and the picture should be from that one only.

## HQ notes
- Logo: "Bookfront" wordmark in CAPITALS (BOOKFRONT, light letter-spacing ~0.04em) and ~15–20% bigger; keep it fitting on one line at 320 px with the menu button.
- Flag: Windows does not draw flag emoji (it shows the letters "CA"), which is likely what the owner saw. Use a small inline SVG of the real Canadian flag (red | white with red 11-point maple leaf | red, 1:2:1) next to "Canadian business" on ONE line. No emoji.
- No underlines on any link/button on the home page, header and footer (keep a visible focus ring for keyboard users; hover may change colour).
- AI tile: full width under the two "Pick your window" tiles, same card style/content pattern: name, from-price with CHRISTMAS50 price, 3–4 short points, button "See the AI Receptionist" → /ai-receptionist (the sample call can stay as a secondary link inside it).
- Hero: at 1440, 1920 and 2560 px the hero block (dog demo + "Bookings while you sleep") must be centred in the same max-width container as the rest of the page.
- Phone demo: replace the current phone mockup with a phone frame whose screen scrolls vertically through the /book/royalfades page (a tall screenshot inside an overflow-y:auto screen, or an auto-scroll animation that respects prefers-reduced-motion). Must look clean at 375 and 1280.
- Footer email: remove the bullet/dot before it. EN + FR (+ES) for any text.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`, `npx playwright screenshot` if needed.

## Steps
- [ ] 1. Banner font up one-two steps (still one line at 375/768/1280), logo capitals + bigger, menu items one-two steps bigger.
- [ ] 2. Remove underlines (home, header, footer); footer email dot; Canada SVG flag + "Canadian business" on one line.
- [ ] 3. Home: AI Receptionist product tile (full width under the two tiles); hero centred at wide widths.
- [ ] 4. Home phone demo → scrollable /book/royalfades screen.
- [ ] 5. /demos Product 2: link to /book/royalfades and its picture from that page. Update tests; tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
All 5 steps done; tsc, lint (0 errors), vitest (1331 pass) and `npm run build` green. No deploy.
- **Banner/logo/menu:** `app/styles/after-hours/base.css`. Banner 12.5→14.5 px (phone 10→12 px; long line from 1100 px at 15 px, 17 px from 1600; below 1100 the short line shows so it stays on one line). Logo is BOOKFRONT (CSS capitals, 0.04em spacing, 1.44→1.65 rem; smaller at ≤430 and ≤360 px). Menu 1 to 2 steps bigger.
- **Underlines:** `.ah a` and hover now `text-decoration: none` site-wide in the portal skin (home, header, footer, buttons); nav hover/current turns amber; focus ring kept.
- **Footer:** `PortalFooter.tsx`, `pages.ts` — email is its own mailto line, no dot; flag + "Canadian business" on one line (cause: `.ah svg {display:block}`); `CanadaFlag.tsx` redrawn with a proper maple leaf, 1:2:1.
- **AI tile:** `HomeView.tsx`, `home.css`, `pages.ts` (EN/FR; ES block is English like the rest of it) — full-width tile under the two plans, name, CHRISTMAS50 price, 4 points, "See the AI Receptionist" → /ai-receptionist, sample call inside.
- **Hero:** window no longer runs off the screen edge; right inset matches the page container (checked in CSS only, no browser screenshot).
- **Phone:** new `PhoneBookingDemo.tsx` — phone frame with a scrollable stacked booking page (services, times, confirm), EN/FR/ES, link "Try the booking demo" → /book/royal-fades. No autoplay, so reduced motion is fine.
- **/demos:** booking tile → `/book/royal-fades`, picture `public/portal/book-royal-fades.svg`. Tests updated; new `lib/p17-polish-round3.test.ts`.

**Choices / left:** the real route is `/book/royal-fades` (hyphen), not `royalfades`. The tile picture is a drawn illustration of the booking page, not a real screenshot (no browser was available); swap in a screenshot later if wanted. Underlines are also gone from in-text links on other portal pages. Please eyeball 375/1280/1920 px on the preview before going live.
