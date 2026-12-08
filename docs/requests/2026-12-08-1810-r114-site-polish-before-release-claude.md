# r114 New look: polish before release (owner review of the test site)
- From: owner via Telegram, 2026-12-08 17:39 and 17:48 UTC (Tg 1800, 1808). Builds on WEB-134 (new look, on test). Includes r113 (failed twice on PC Qwen, nothing changed).
- Engine: Claude now (owner Tg 1811: "Go ahead and make those changes yourself if qwen is breaking down").

Owner's words (Tg 1808, as dictated):
> Bookings while you sleep sounds good. But would it be able to cover the space that's gonna be left behind by existing text?
> When I go to /demos, I see the booking text and the AI receptionist is overflowing out of the box. I don't mind if you make the headers a little bit smaller because it's too large at least on my laptop, and it can be smaller on the rest of the pages throughout. For the front, we can keep it.
> when I go to /ai-receptionist, can that replay run automatically for the first refresh rather than me pressing the button there? Or maybe it can happen in a loop after a delay of 5 seconds or something so people have time to read.
> For the AI receptionist page ... "You cut, it talks." - We can change it with something like: Bookings while you sleep / Humans need rest, agents don't / A 24/7 AI receptionist works around the clock
> The header text in each page is too big and too centred ... contact us ... "websites for the businesses that keep our towns running" ... needs a little bit of a scroll just to read that. ... expand it, stretch it throughout the website ... smaller fonts ... throughout each web page ... home landing page, we can keep the fonts large.
> On the homepage ... "get your lights on," there is a button for "start an order." It has also disappeared with the dark-coloured background
> support page ... "how can we help?" Maybe it can be in a single line rather than split into two, and then fonts little smaller.
> ... can we have something similar [to the AI receptionist replay] on how the text messages are going to work? ... confirmation, a reminder, and then a reminder with a link inside for it to reconfirm or reschedule. And then post appointment, "hope you enjoyed your appointment at this location, please leave us a review" ... I like the background and the colour that we have in the custom AI receptionist.

Earlier (Tg 1800): highlight the top promotion line with a yellowish background like the offer section further down; Bookfront header consistent on top of all pages (HQ found: header scrolls away on every page).

## Steps
- [x] 1. Sticky header + yellow offer line: do r113 steps 1–3 (`docs/requests/2026-12-08-1750-r113-sticky-header-yellow-offer-local.md`). Demo SHOP pages keep scrolling chrome.
- [x] 2. Home hero tagline → EN "Bookings while you sleep." FR "Des réservations pendant que vous dormez." (ES: leave as-is or same meaning, low priority). Keep the home hero big; make sure the shorter line still fills the hero nicely (e.g. "Bookings / while you / sleep." over 2–3 lines at the same size), check 1440 and 390 px.
- [x] 3. Home amber band ("Get your light on."): the "Start my order"/"Build your website" button must be clearly visible on amber (dark button, light text, or outlined dark). EN+FR.
- [x] 4. Inner page headings (every page except home): smaller (about 60% of now on desktop), left-aligned, full content width (not a narrow centred box), so the first lines and the next section are visible without scrolling on a 1366×768 laptop. Includes /about (Contact us), /support ("How can we help?" on one line), /pricing, /demos, /ai-receptionist, /request, /offer, /what-you-get, /services, /privacy, /terms, /refund, /messaging. Shared component/class, not per page.
- [x] 5. /demos: product cards' headings ("Custom website", "Custom website + booking", "Booking / AI receptionist") overflow their boxes. Smaller heading size + `overflow-wrap`, no text outside the card at 1440, 1366, 1024, 390 px.
- [x] 6. /ai-receptionist heading "You cut, it talks." → owner's options; HQ picks "Humans need rest. Agents don't." (EN) / "Les humains se reposent. Les agents, jamais." (FR) unless owner says otherwise. Replay: starts automatically once the transcript scrolls into view (first visit, no button press), then loops with a 5-second pause after the last line; keep a Pause/Replay button; respect `prefers-reduced-motion` (show the full transcript, no autoplay).
- [x] 7. New "How the texts work" replay, same style/background/colours as the AI receptionist transcript, on /messaging (section near the top) and linked from /ai-receptionist and /pricing booking plan. Phone-style text bubbles from "Bookfront for <Shop>" playing in order: (a) booking confirmation, (b) reminder the day before, (c) reminder 2 hours before with a link to confirm or reschedule, (d) after the visit: "Hope you enjoyed your visit at <Shop>. Would you leave us a review?" with a link. Highlight each text as it appears; autoplay in view + loop after 5 s; reduced-motion = static list. Texts must match what `lib/booking/texts.ts` actually sends (adjust the demo wording to the real templates, or note in Result where they differ). EN + FR.
- [ ] 8. Tests for: sticky header/offer CSS, inner heading class used on all listed pages, replay autoplay/loop logic (unit, fake timers), texts replay content matches templates, EN/FR keys present. Then `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Playwright screenshots at 1440 and 390 px of home, /demos, /about, /support, /ai-receptionist, /messaging into `docs/review/r114/`. Tick each step; write `## Result`.

## Rules
- EN + FR together for every text change (Spanish low priority). No price or checkout changes. No deploy (HQ deploys to test, owner says "release").

## Result
Steps 1–7 done and ticked. Step 8: tests, `tsc`, lint, vitest and build done; **Playwright screenshots NOT taken** (starting a local server was denied in this unattended session), so nothing was checked in a browser. `docs/review/r114/` is empty.

**What changed**
- Sticky header + amber offer line (`app/styles/after-hours/base.css`): `.ah .portal-top` is sticky (offer line + header stick together); demo-shop chrome (`.ah-flow`, `.bookfront-chrome`) still scrolls away; `.ah-offer` is amber with dark text.
- Home hero (`lib/i18n/pages.ts`): EN "Bookings / while you sleep.", FR "Des réservations / pendant que vous dormez." (ES = the English line). Same hero size; wraps over 2–3 lines.
- Amber band button: root cause was `.ah a { color: inherit }` beating `.ah-btn-night`, giving dark text on a dark button. Fixed with `.ah a.ah-btn-night` / `.ah a.ah-btn-amber` in `base.css`.
- Inner headings: one shared size `--ah-t-page` (about 60% of the old 4.5rem), left-aligned, full width (`pages.css`, `pricing.css`). `PageIntro` pane is now borderless and full width; `LegalDoc` and `/messaging` h1 use `portal-page-title`; legal wrap widened; inner `h2` capped at `--ah-t-sub`; `/request` step titles (h2) shrunk. Home and the AI page keep the big type.
- `/demos` card headings: smaller, `overflow-wrap: anywhere`, `min-width: 0` on the card.
- `/ai-receptionist`: heading now "Humans need rest. Agents don't." / FR "Les humains se reposent. Les agents, jamais." Replay (`components/after-hours/SampleCall.tsx`, new `use-auto-replay.ts`, `lib/motion/replay.ts`) starts when scrolled into view, pauses when out of view, loops after a 5 s hold, has Pause/Replay; reduced motion shows everything, no autoplay.
- New "How the texts work" (`components/after-hours/TextsReplay.tsx`, `lib/booking/texts-demo.ts`) on `/messaging` (just under the title, anchor `#how-texts-work`), linked from the sample call on `/ai-receptionist` and from `/pricing`. Newest text is outlined in amber. EN/FR/ES copy under `ai.textsReplay`.

**Texts vs real templates:** confirmation, day-before and 2-hour reminders are generated by the real `buildBookingText`, so they match exactly. Real wording is "Change or cancel: <link>" (and "Reply C to confirm" on the day-before text), not "reschedule". **The review request has no template in `lib/booking/texts.ts` and nothing sends it**, so it is demo-only wording and is labelled "Review request: planned, not sent yet." See D-028 in `docs/DECISIONS.md`.

**Checks:** `npx tsc --noEmit` clean, `npm run lint` clean, `npx vitest run` 1101 passed (101 files; new `tests/unit/r114-polish.test.ts`, 13 tests), `npm run build` green. Playwright screenshots at 1440/390 px not captured.

**Left:** HQ to eyeball home, /demos, /about, /support, /ai-receptionist, /messaging at 1440, 1366, 390 px on test (especially the sticky header over the amber offer line, and the hero line breaks). "Start my order" label on the amber band stays "Build your website" (existing key). The "24/7 AI receptionist" alternative heading was not used. No deploy.
