# 0010 — Calendar sync: portal is the source of truth

Status: accepted (2026-10-22)

**Context.** Owners asked how their own calendar (often Google) stays in sync with the
website: working hours, half-days, and phone bookings all change availability daily. The
tempting model — read the owner's Google Calendar and treat busy events as unavailable
(the Calendly model) — carries a hidden cost that is fatal for an early-stage business:
reading third-party calendars needs Google's sensitive-scope verification (CASA security
assessment, weeks + money). Until it passes, the app is stuck in "testing" mode where
**refresh tokens expire every 7 days**, so every owner would have to reconnect weekly. Many
of our owners (barbers, nail techs) also don't use Google Calendar at all.

**Decision.**
1. **The admin portal / `availability_rules` + `appointments` tables are the single source
   of truth** for availability. The slot engine subtracts weekly hours − date exceptions −
   existing appointments, then slices by the chosen service's `duration_min + buffer_min`.
   There is no global slot-size setting; duration comes from the service.
2. **Day-to-day changes happen in a dead-simple mobile page** (tap a date → block time /
   day off; add a phone booking). No OAuth required for the core product.
3. **Confirmed bookings are published one-way *out* as a per-shop iCal feed** (a signed,
   read-only `.ics` URL the owner subscribes to once). It appears in whatever calendar they
   already use — **Apple, Google or Outlook** — with no OAuth, no Google verification, no
   vendor cost. This is strictly simpler and more universal than the Google Calendar API and
   is **free / included**. Marketed as "Calendar feed", not "Google Calendar sync".
4. **Two-way read sync** (owner blocks in their own calendar, we subtract it) is **not built
   for MVP**. It is a **paid add-on, quoted on request**, implemented via **Cronofy or
   Nylas** — vendors that have already passed Google's assessment — so we never run the
   verification ourselves or hit the 7-day-token trap. Build only when a paying client asks.

**The owner's contract (train every owner on this):** enter bookings and time-off in ONE
place — the portal. Their phone calendar is a read-only mirror, not an input. A booking taken
only in their personal calendar will not reach the site (that is exactly what the two-way
add-on would buy them).

**Consequences.** Core booking works for owners who use paper, Apple Calendar, or nothing. We
avoid Google verification until a paying client justifies Cronofy/Nylas cost. Docs reconciled:
iCal feed = free/included; two-way read = on-request add-on (supersedes the "Google Calendar
sync: Free" line in `docs/06-pricing.md`). `addon_subscriptions.addon_type = 'google_calendar'`
now means the two-way Cronofy/Nylas sync specifically. Website copy updated in
`lib/i18n/portal.ts` (EN/FR/ES): the calendar tile now reads "Calendar feed".
