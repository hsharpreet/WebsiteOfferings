# Run 57 (Claude): WEB-089 step 3, the paste-in booking script `public/embed.js`
- From: HQ, 2026-11-28. Option 1 of Telegram 390 (owner said "no reply by tonight → I run 1"; no reply came, and the owner later asked HQ to keep agents busy).
- Agent: Site & pricing dev

## Read first
- `docs/specs/WEB-089-inhouse-booking.md`: step 3, the framing note (line ~39), and the "auto-height message" part of step 1.
- `components/booking/EmbedBooking.tsx` (the message it posts to the parent page), `next.config.ts` (frame headers).

## Do: spec step 3
1. `public/embed.js`, a small plain script with no dependencies and no build step. A shop pastes one line:
   `<script src="https://bookfront.ca/embed.js" data-shop="<slug>" data-mode="inline|button" data-lang="en|fr|es" async></script>`
   - **inline:** an iframe to `/book/<slug>` right where the script sits, at full width, with height set from the page's height message. Accept the message only from the bookfront origin and only for the matching iframe.
   - **button:** a "Book now" button (localized, shop accent if given via `data-accent`) that opens a popup with the iframe. Under 640 px the popup is full screen. Esc, the close button and a backdrop click close it, and focus returns to the button.
   - If no height message arrives within 8 s, show a fallback line with a direct link to `/book/<slug>` (and the phone if `data-phone` is set). EN/FR/ES.
   - Several scripts on one page must not clash. No globals except one namespaced object. No cookies, no tracking.
2. **Framing:** replace "no X-Frame-Options on `/book/*`" with `Content-Security-Policy: frame-ancestors` on `/book/*`. Read the allowed origins from a per-shop list (a constant/map in `lib/booking/`; empty means `*` for now, with a TODO for step 6 settings). Every other page keeps `SAMEORIGIN`.
3. `docs/test-reports/embed-test.html`: the snippet inside WordPress-, Wix- and Squarespace-style wrappers (narrow column, nested divs, a page with its own CSS resets), both modes.
4. Tests: jsdom tests for the script (iframe created, origin check, height update, fallback after 8 s using fake timers, popup open/close/Esc/focus, two embeds on one page). A header test for `frame-ancestors`.
5. Lint, `tsc`, tests, build. Tick step 3 in the spec. STATUS Next step = step 4 ([OWNER] migration). Short "how a shop adds it" section in `docs/` for HQ to reuse in client onboarding.

## Hard rules
- No deploy (HQ deploys to TEST; live needs the owner's yes). EN/FR/ES together. Never print secrets. Don't touch Twilio, Stripe or Supabase.

## Done means
- [ ] All the above, checks green. Fill in `## Result` (what changed, checks run, what wasn't checked).

## Result

**Changed:** `public/embed.js` (new); `lib/booking/embed-frames.ts` (new: per-shop `frame-ancestors` map + rule builder); `next.config.ts` (`/book/*` uses CSP `frame-ancestors`, no `X-Frame-Options`; other pages keep `SAMEORIGIN`); `tests/unit/embed-script.test.ts` (17 jsdom tests) and `tests/unit/embed-headers.test.ts` (4); `docs/test-reports/embed-test.html`; `docs/playbook/BOOKING-EMBED.md`; spec step 3 ticked; BOARD, STATUS. `package.json` + lockfile: new devDependency `jsdom` (none existed; needed for the requested script tests).
**Checks:** lint 0, typecheck clean, 563 tests pass, build green.
**Choices made:** the script's origin comes from its own `src`; `data-lang` falls back to the page's `lang`; inline `all:initial` styles so a site's CSS resets can't break it; snippet URL is `bookfront.ca` (the spec's older `book.bookfront.ca` is not used).
**Not checked:** `embed-test.html` in a browser; real response headers on a running server (the per-shop rule with a negative lookahead is only checked as a string, and the map is empty today); real WordPress/Wix/Squarespace (step 7); popup on a real phone. Not deployed.
**Left:** step 4 (owner migration).

**HQ review (2026-11-28): PASS.** On TEST (bak-20261128-1407): `/book/*` sends `frame-ancestors *`, other pages keep `SAMEORIGIN`; `/embed.js` 200. Chrome at 380 and 1280 px over http: inline frames resize to 666 px from the height message, the unknown-shop embed shows the fallback line, the button popup is full screen on the phone, Esc closes it and focus returns to "Book now", no page errors. Smoke 14/14. Note: the test page itself overflows by 16 px at 380 px (its fixed 360 px "Wix" column + padding), not the embed. Screenshots: docs/test-reports/embed-*.png.
