# WEB-089 In-house booking engine, embeddable on any shop's website

_Run 51, 2026-11-27 (Claude). Decision D-019 = D: build our own. Background: `docs/research/2026-11-27-booking-engine-options.md` §4. Step 1 is built (not deployed). Cal.com stays live for the demo shop and first clients until step 9._

**Speed rule (owner, 2026-11-27):** any option with a big cost, a heavy approval or a wait of weeks is dropped here, with one line saying so.

## What we reuse (verified in the repo)

| Piece | Where | Use |
|---|---|---|
| Slot math | `lib/booking/slots.ts` | Hours, buffers, closed dates, "any staff". Unchanged. |
| Grid + fit + server check | `lib/booking/availability.ts` (step 1) | Slot grid per shop, bookings turned into busy time, `resolveSlot` for saves. |
| Tables | `supabase/migrations/0001_init.sql` | `staff`, `services`, `staff_services`, `availability_rules`, `appointments` with `no_overlap` GiST (`staff_id =`, `during &&`, status confirmed/pending), `manage_token`. |
| Texts, reminders, manage link | `lib/demo-shop/*`, `app/d/[token]` | Copy the flow; swap Cal.com for our table. |
| Shop data | `TenantSite` (`lib/site/types.ts`) | Same shape the DB rows will be mapped to. |

## Mixed lengths on a grid (the owner's 30/45 case)

Each shop has a slot grid (`TenantSite.slotStepMin`: 5, 10, 15, 20, 30 or 60; default 15), anchored at opening time. A booking blocks `start .. start + length + buffer`. A start is offered only if its whole length plus buffer fits before the next booking and before closing. Example, 15-minute grid: a 45-minute fade at 5:00 pm blocks until 5:45, the next start shown is 5:45. On a 30-minute grid the next shown start is 6:00 (not 5:45). Tested in `lib/booking/availability.test.ts`. Free gaps shorter than the shortest service are simply never shown.

## Embed + texting (research, all opened 2026-11-27)

### How other tools sit on a shop's own site
- **Vagaro:** booking widgets plus a WordPress plugin using a `[vagaro_booking_widget]` shortcode; works on Squarespace, Wix and other builders ([Vagaro](https://www.vagaro.com/en-au/learn/book-smarter-vagaro-booking-widgets), [plugin](https://et.wordpress.org/plugins/vagaro-booking-widget/)).
- **Booksy:** a third-party Wix app; inline or a button that opens a popup, same tab or new tab ([Wix app](https://www.wix.com/app-market/dumastar-booksy)).
- **Cal.com / Calendly:** inline, popup button, and a floating button, each a pasted snippet (see the research note §1 and §3).
- **Square Appointments, Fresha:** this pass found no official embed page. Not verified; not needed for our design.
- **Common pattern:** a pasted HTML snippet (script or iframe) in a "custom HTML" block; if it scrolls, the height is adjusted ([Thryv example](https://learn.thryv.com/hc/en-us/articles/42555532334349-How-to-Embed-Your-Booking-Links-on-an-External-Website)).

### What we build (fastest that works)
One snippet the shop pastes:
`<script src="https://book.bookfront.ca/embed.js" data-shop="royal-fades" data-accent="#b3202a"></script>`
- `embed.js` injects an `<iframe src="/book/<shop>?accent=…&lang=…">` where the tag sits (inline), or a floating/inline **Book now** button that opens the same page in a popup. Under 640 px the popup is **full screen**.
- Auto-height: the page posts `{type:"bookfront:height", height}` (already sent by `EmbedBooking`); `embed.js` checks the message source is its own iframe and sets the height.
- Colours: `?accent=` (6-digit hex) now; logo, fonts later from the shop's settings.
- **Paste-in support:** WordPress (Custom HTML block), Wix (Embed a site / Custom code), Squarespace (Code block, needs the Business plan or higher for scripts) and plain HTML take a script or iframe. If a builder strips scripts, the fallback is the bare iframe line, which every builder allows; the final fallback is a plain link to `/book/<shop>`. Builder plan limits are Estimate until tested on each builder (step 7).
- **SEO:** `/book/<shop>` is `noindex`; the iframe content does not count for the shop's page. The shop's page keeps its own text and, later, JSON-LD. No SEO loss, no gain from the widget.
- **Privacy:** third-party iframe. We set no cookies on it today and load no analytics there. The shop's cookie banner is theirs; our privacy page must say the booking frame is ours and what it stores (name, phone, email, appointment). Keep personal data minimal (CLAUDE.md rule 8).
- **Framing:** `next.config.ts` now omits `X-Frame-Options` on `/book/*` only; every other page keeps `SAMEORIGIN`. Step 3 narrows this to the shop's own domains with `frame-ancestors` once we know them. **Check on the first deploy** (not run locally, no server start was allowed in this session).

### Texting numbers: one Bookfront number or one per shop?
Findings from Twilio's pages and Canadian guidance:
- Toll-free verification is **per number and per end business**: the record covers "an end-business's use" of a number, and an ISV must submit each end business's information with its own approved profile ([Twilio console onboarding](https://www.twilio.com/docs/messaging/compliance/toll-free/console-onboarding), [Toll-Free Verification for ISVs](https://support.twilio.com/hc/en-us/articles/13263383206299-Toll-Free-Verification-for-ISVs)).
- A listed rejection cause is a verification **filed under the ISV instead of the business that actually sends** ([Twilio error 30479](https://www.twilio.com/es-mx/docs/api/errors/30479)). Unverified toll-free numbers have been blocked to the US and Canada since 2024-01-31 (Twilio console onboarding page).
- Canada does not allow alphanumeric sender names, so "Royal Fades" cannot be the sender ID ([Sinch Canada guide](https://support.app.sinch.com/hc/en-us/articles/16600847085967)).
- **Not found:** any Twilio, CRTC or CWTA page that says a platform may or may not send for many shops from one number. We did not find one in this pass. Treat "one shared number" as **allowed in practice but not confirmed in writing**.
- Replies: STOP and HELP must be honoured and must remove the person at once; HELP wording rules are set by CWTA, with changes taking weeks on short codes ([TermsFeed](https://www.termsfeed.com/blog/canada-cta-messaging-compliance/), [Twilio Canada short code](https://twilio.com/guidelines/ca/short-code)). We are on a long or toll-free number, not a short code, so those weeks do not apply to us. CASL needs express consent for marketing; a confirmation or reminder for a booking the person just made is a transactional message, and the booking form already carries an opt-in line.
- **D-008:** VoIP.ms has still not replied. Dropped under the speed rule: no per-shop VoIP.ms numbers.

**Recommendation (updated 2026-11-26, run 52):** do **not** send shop texts from the live 855. That number is approved only for Bookfront's own sign-up texts (`docs/19-twilio-toll-free-resubmission.md`). Use one **new** Twilio toll-free, verified once as Bookfront, text starts `Bookfront for <Shop>:`. Full note: `docs/research/2026-11-27-sms-senders.md`. One number per shop only if Twilio rejects that filing.
- **Replies on a shared number:** inbound goes to our webhook (`app/api/sms/twilio`). STOP marks that phone number as opted out for **all** Bookfront shop texts (simplest and safest). "C" to confirm is matched to that phone's next upcoming appointment; if the phone has appointments at two shops, ask "reply 1 for Royal Fades, 2 for ...".
- **AI receptionist (phone):** this still needs **its own phone line per shop**. Callers dial the shop's number and a voice agent answers; one shared number cannot tell which shop was called. It is already priced on the AI plan.

### Reliability ("if it fails, it fails for every client")
1. **Phone fallback on the page:** every `/book` page shows the shop's phone number (built in step 1) and a "call us" line; `embed.js` shows the same line if the iframe does not load in 8 seconds.
2. **Health check + alert:** `/api/health` exists. Step 8 adds a booking self-test (read slots for a test shop) and an alert to the owner's Telegram when it fails twice in a row. An outside uptime ping on the same URL (free tier) needs the owner to sign up: only if wanted.
3. **Backups:** Supabase daily backup is on for the project plan; step 8 records a restore test (owner, one click).
4. **Staged rollout:** test site (`bookfront-test`) first, then the demo shop, then one real shop with Cal.com still switchable per shop (step 9), then the rest.
5. **Kill switch:** per-shop setting `booking_provider = inhouse | calcom`, plus the global flag `BOOKING_SAVE_ENABLED`. Flipping back is a setting, not a deploy.

## Data model

Reuse 0001 (no change for steps 1 to 3). One new migration in step 4 (`0013_inhouse_booking.sql`, additive only): `tenants.slug` (unique, used by `/book/<slug>`), `tenants.slot_step_min` (check in 5,10,15,20,30,60, default 15), `tenants.booking_provider`, `tenants.accent` (hex, nullable), `appointments.reminder_sent_at` and `appointments.confirm_status`. Every table keeps `tenant_id` + RLS, with an RLS test. Public read of a shop's services, staff and busy time goes through a server route using the service role (listed in `docs/04-data-model.md` in step 4); the browser never queries `appointments`. Busy time returned to the page is start/end only, no names.

## Save and manage
- `POST /api/book` (step 2, flag `BOOKING_SAVE_ENABLED`, default off): validates input, rate-limits by IP and phone, recomputes the slot with `resolveSlot` (never trusts the page), picks the person for "anyone", inserts. A GiST conflict (SQLSTATE 23P01) returns "that time was just taken" with fresh times. Duplicate submit with the same token returns the same booking.
- Manage link `/m/<token>` (move/cancel), reuse of `app/d/[token]` logic; reminders via the existing cron pattern in `app/api/cron/reminders`.

## Steps

Each is 1 to 2 hours of agent time with its own tests. Marks: **[OWNER]** needs the owner; **[DEPLOY]** needs a live deploy (HQ asks first).

- [x] 1. Slot grid + fit rules + `resolveSlot` (`lib/booking/availability.ts`), `/book/<shop>` page and `EmbedBooking` (EN/FR/ES, accent, auto-height message, phone fallback, save off), frame headers (`next.config.ts`). 14 new tests. No DB, no deploy. _Done 2026-11-27._
- [x] 2a. HQ review note + booking-text opt-in (run 55, 2026-11-27): no consent banner, GA or Meta Pixel on `/book/*` (`lib/embed-path.ts`, tested); optional unticked booking-text box on `/book/<shop>` (EN/FR/ES, `lib/booking/sms-consent.ts`) with the consent (wording version + UTC time) in the booking payload; `/messaging` "Booking texts" section; Privacy/Terms true for both numbers; Twilio form text in `docs/19b-twilio-booking-number.md`. Not deployed.
- [x] 2b. _Done 2026-11-27 (run 56). Also stays 503 in production builds until step 4's repository exists. Playwright chip check written, not yet run._ `POST /api/book` behind `BOOKING_SAVE_ENABLED`, with a repository interface and an in-memory fake: validation, rate limit, `resolveSlot`, conflict path, idempotency, manage token. Wire the form to it; flag off keeps today's "opens soon" notice. Unit tests with the fake. No DB, no deploy. (`lib/booking/save.ts`, `app/api/book/route.ts`)
- [x] 3. _Done 2026-11-28 (run 57); manual page `docs/test-reports/embed-test.html` written, not yet opened in a browser; `frame-ancestors` list is `lib/booking/embed-frames.ts` (empty = `*`, TODO step 6)._ `public/embed.js`: inline iframe, popup button, full-screen under 640 px, height message check, 8-second fallback line. Test page `docs/test-reports/embed-test.html` with the snippet in WordPress/Wix/Squarespace-style wrappers; jsdom tests for the script. Narrow framing to `frame-ancestors`. No deploy to test locally.
- [ ] 4. **[OWNER]** (0013 APPLIED by HQ 2026-12-10 on owner OK Tg 1892; repo built B2; routes = B3) Migration `0013_inhouse_booking.sql` + RLS tests + Supabase repository (`lib/booking/repo-supabase.ts`) + read busy time from `appointments` in `/book`. Owner applies the migration in Supabase (HQ gives the exact SQL). Includes the double-booking test against a real Postgres (two inserts at once, one wins).
  - [x] 4a. Migration file written (run 125), not applied.
  - [x] 4b. `lib/booking/repo-supabase.ts` + mocked tests (run 128).
  - [x] 4c. Routes use the Supabase repository (`lib/booking/get-repo.ts`, run 129).
  - [x] 4e. Store booking-text STOP/START and pending replies in the database, then open `/api/sms/booking` in production. Needed before `BOOKING_TEXTS_ENABLED=1`. _Built 2026-12-10 (run 132); `0015` not applied (`docs/runbooks/apply-0015.md`)._
  - [ ] 4d. **[OWNER]** Apply 0013; RLS and double-booking tests on a real Postgres.
- [x] 5. _Done 2026-11-28 (run 60, Antigravity) over the step-2b in-memory repository with a fake SMS sender (no live texts, no Twilio calls, no deploy). Twilio booking sender & `/api/sms/booking` stay disabled while `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED !== "1"`; cron wiring behind the flag._ Texts and reminders on the shared number: confirmation, change, cancel, 24 h and 2 h reminders (`lib/booking/texts.ts`, `lib/booking/reminders.ts`), manage link `/m/<token>` (`app/m/[token]/page.tsx`, `app/api/m/[token]/route.ts`, `lib/booking/manage.ts`, `components/booking/ManageBooking.tsx`, no cookie banner/GA/pixel), STOP/START/HELP/"C"/1-2 replies (`lib/booking/inbound.ts`, `app/api/sms/booking/route.ts`). EN/FR/ES. 28 new tests. **[DEPLOY]** + step 4 DB + verified `BOOKING_SMS_NUMBER` needed for the live Twilio test.
- [x] 6. 6b built; owner looks on a phone after deploy; 0017 waits for owner OK. Per-shop settings in `/admin` (WEB-081 Phase 3, owner-password cookie): staff, hours, closed dates, services (length, buffer, price), grid, accent colour, phone. Read/write through server routes; validation tests. **[OWNER]** looks at it on a phone.
  - [x] 6a. Server side done (2026-12-15): `lib/booking/settings.ts`, `settings-store.ts`, GET/PUT `/api/admin/booking/[shop]/settings`; booking pages and routes read saved settings. Migration `0017_booking_settings.sql` written, **not applied**: until then shops behave as before and saving answers 503 `storage_not_set_up`. Prices are cents; French service name is optional (English shown).
  - [ ] 6b. Admin screen (next). Should warn before removing a service or person with upcoming bookings (such a booking can still be cancelled; a removed service cannot be moved).
- [ ] 7. Paste-in test on real builders: a free WordPress, Wix and Squarespace trial page (**[OWNER]** account if none exists), record what each strips. Update the snippet instructions in `docs/playbook/`.
- [x] 8. _Built 2026-12-15 (not deployed): `/api/health/booking`, hourly-per-reason Telegram alert behind `BOOKING_ALERTS_ENABLED`, `BOOKING_INHOUSE_OFF` kill switch, `docs/runbooks/booking-restore.md`. Restore not rehearsed; deploy and owner test still to do._ Reliability: booking self-test in `/api/health`, Telegram alert, restore test note, kill-switch check. **[DEPLOY]** to test site, then **[OWNER]** makes one test booking from a phone and gets the text.
- [ ] 9. Switch-over: set `booking_provider` per shop. Demo shop first (keep Cal.com as the fallback for the phone agent, ADR 0013, until Retell tools are moved), then Royal Fades or the first paying shop. **[DEPLOY]**, **[OWNER]** approves each shop. Cal.com link stays one setting away.

Not in this card (parked as ideas): Google Calendar sync (WEB-015), AI receptionist booking into our table instead of Cal.com (WEB-091 idea), deposits (WEB-038).

## Acceptance
- A 45-minute booking at 5:00 blocks to 5:45 and the next free start appears (15-minute grid: 5:45; 30-minute grid: 6:00).
- Nobody can book the same person twice at overlapping times, even with two requests at once (constraint, not a check).
- The same page works as a link, an iframe and a popup, at 380 px, in EN/FR/ES.
- Turning the flag off or setting the shop back to Cal.com restores the old path with no deploy.

## HQ review of step 1 (2026-11-27, test site)
- `/book/royal-fades` returns 200 on the test site and has no `X-Frame-Options` (other pages keep `SAMEORIGIN`). 0 px overflow at 380 px. Smoke 12/12.
- **Fix in step 2:** Bookfront's cookie/privacy banner (with the Meta Pixel choices) shows inside `/book/*`. Inside a client's site it covers the services and isn't the client's banner. On `/book/*`: no consent banner and no pixel/analytics; load only what booking needs (essential).
- `/book/demo-shop` returns 404; only client configs (e.g. `royal-fades`) have a page. Fine for now; note it if the demo should have one.
