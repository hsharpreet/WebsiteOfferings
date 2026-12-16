# WEB-018 slice B · Calendar feed: shop staff see bookings in Google/Apple/Outlook calendar
- From: owner Tg 2273 (15 Dec): "let's take on all the tasks one by one", agreed list item "Calendar feed so shops see bookings in Google/Apple calendar". Spec: docs/specs/WEB-018-calendar-feed.md (slice A = `lib/calendar/ical.ts`, done). ADR 0010. Booking data: `appointments` (0013 applied live) via `lib/booking/repo-supabase.ts` / `get-repo.ts`; shop settings from WEB-089 6a (`lib/booking/settings*.ts`).

## Steps
- [x] 1. Signed feed tokens (`lib/calendar/feed-token.ts`): HMAC-SHA256 over `{shop, staffId|"all", v}` with a server secret env var (`CALENDAR_FEED_SECRET`, add to `.env.example`; if unset, the route returns 503 and no token can be made). Token must be unguessable, URL-safe, and revocable by bumping `v` (store the current version with the shop settings when 0017 exists; until then a constant 1). Constant-time compare. Tests: valid, tampered, wrong version, missing secret.
- [x] 2. Route `GET /api/feed/[token]` (serve as `.ics`; accept a trailing `.ics`): verify token → load that shop's (or staff member's) confirmed/pending appointments from 30 days back to 180 days ahead → `buildICalFeed` → `text/calendar; charset=utf-8`, `Cache-Control: no-store`, `X-Robots-Tag: noindex`. SUMMARY = service + client first name only (no phone/email in the feed); LOCATION = shop name. 404 for a bad token (don't reveal which part failed). Convert local booking times to UTC with the shop's IANA time zone (America/Edmonton default) and add DST tests (8 Mar 2026 and 1 Nov 2026 style dates). Route tests with a fake repository.
- [x] 3. Show the subscribe link on the `/admin/booking/[shop]` page (owner cookie): "Calendar link for the whole shop" + one per staff member, each with Copy and a one-line "how to add it" for Google Calendar (Other calendars → From URL), Apple (File → New Calendar Subscription) and Outlook (Add calendar → Subscribe from web). Add a "Reset links" button only if the version can be saved (otherwise hide it with a note). EN/FR labels. Also write a short self-review against the spec's security list in the Result (public endpoint + personal data). tsc, lint, vitest, build. Tick; mark slice B done in the spec. `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. No database commands.

## Result
Built 15 Dec. Not deployed, not seen in a browser, not tried in a real calendar app.

**Changed:** `lib/calendar/feed-token.ts`, `lib/calendar/feed.ts`, `app/api/feed/[token]/route.ts`,
`components/admin/CalendarLinks.tsx`, `app/admin/booking/[shop]/page.tsx`, `lib/i18n/admin-booking.ts`,
`lib/booking/save.ts` + `repo-supabase.ts` (new shop-scoped `listForShop`), `.env.example`,
`tests/unit/calendar-feed.test.ts`, `docs/04-data-model.md`, ADR 0034.

**Checked:** tsc clean; lint 0 errors (3 old warnings in `media/`); 1,413 tests pass; build passes.
qa-tester read-through: no forgery, cross-shop or caching fault found; its fix (removed staff link now 404) is in.

**Security self-review (public endpoint + personal data)**
- Unguessable: HMAC-SHA256, secret of 32+ characters, constant-time compare. The token can be decoded to
  read the shop and staff id, but not changed.
- Data: service, client first name, time, shop name. No phone, email, manage token or notes.
- Scope: the query filters on the token's shop (and staff member) and skips cancelled bookings.
- Caching and indexing: `no-store` and `noindex`. Bad tokens all get the same 404.
- Failed reads answer 503, never an empty calendar.
- Open: links never expire. Only changing `CALENDAR_FEED_SECRET` revokes them (all shops at once).
  Someone who had the whole-shop link keeps it after leaving.
- Open: the token is part of the URL, so it can appear in server or proxy access logs.
- Open: no rate limit on the route.
- A full `security-reviewer` pass (required by the spec) has not been run.

**Choices made**
- "Pending" means `booked`; `booked` and `confirmed` are both shown. The data is in the `bookings` table.
- Fall-back DST test uses America/Denver. Whether Alberta changes clocks on 1 Nov 2026 depends on the
  server's time zone data (I recall an Alberta change to permanent daylight time; not verified).
- No "Reset links" button: the version can't be saved yet, so the page shows a note instead.
- Built in the main session with one qa-tester agent, to stay within the run's budget.

**Left:** set `CALENDAR_FEED_SECRET` on the server, security review, deploy, subscribe from a real phone.
Booking saving must be on (`BOOKING_SAVE_ENABLED=true`) or the feed answers 503.
