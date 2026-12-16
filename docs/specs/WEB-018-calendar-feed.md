# WEB-018 — Calendar feed (one-way iCal)

Owner: booking-engineer · Decision: ADR 0010 · Status: in progress

## Why
Owners want their bookings to appear on their own phone. ADR 0010 chose a **one-way iCal feed**
(a signed `.ics` URL they subscribe to in Apple/Google/Outlook) over the Google Calendar API —
no OAuth, no verification, works everywhere. This is the free/included "Calendar feed" now
advertised on the marketing site. Two-way sync (reading the owner's calendar) is a separate,
deferred add-on (WEB-015).

## User story
As a shop owner, I subscribe to one secret URL once, and every confirmed booking — web or
phone — shows up in my phone's calendar automatically, so I run my day from one place.

## Scope — two slices
### Slice A (this ticket): the iCal generator  ✅ build now
A pure, timezone-free RFC 5545 generator in `lib/calendar/ical.ts`.
- `buildICalFeed(events, options) → string` wrapping a `VCALENDAR` with one `VEVENT` per booking.
- All times emitted as **UTC** (`...Z`), matching the stored-UTC rule (CLAUDE.md rule 4).
- RFC-correct: `BEGIN/END:VCALENDAR`, `VERSION:2.0`, `PRODID`, `CRLF` line endings, text
  escaping (`\ ; , newline`), and line folding at 75 octets with space-prefixed continuations.

### Slice B: the feed route  ✅ built 15 Dec 2026 (security review and deploy still to do)
- `GET /api/feed/[token].ics` resolves a tenant/staff from an **unguessable signed token**,
  queries `appointments`, maps them to `CalendarEvent`s, returns `text/calendar`.
- **Security:** the feed contains personal data (client name, service, time) → URL must be
  random/signed, never guessable; responses **must not be cached** (CLAUDE.md rule 6); a
  `security-reviewer` pass is required (public endpoint + personal data).
- Converting a booking's local-minute window to a UTC `Date` must handle DST (rule 4) — add
  tests around the spring-forward / fall-back dates.

## Acceptance criteria (Slice A)
- `buildICalFeed([], {calendarName})` returns a valid empty VCALENDAR (header + `END:VCALENDAR`).
- One `VEVENT` per event, each with `UID`, `DTSTAMP`, `DTSTART`, `DTEND`, `SUMMARY`.
- `DTSTART`/`DTEND` are UTC basic format `YYYYMMDDTHHMMSSZ`.
- Text with `;`, `,`, `\`, or newlines is escaped; lines over 75 octets are folded with a
  leading-space continuation.
- Output uses `\r\n` throughout.
- `pnpm lint && pnpm typecheck && pnpm test` green.

## Out of scope
Two-way sync, the subscribe-link UI in the owner portal, reminders (WEB-011/012).
