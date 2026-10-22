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
3. **Confirmed bookings are pushed one-way *out* to the owner's Google Calendar** so they
   appear in their phone. Writing events is easy and needs no sensitive-scope verification.
   This is **free / included**.
4. **Two-way read sync** (owner blocks in Google, we subtract it) is the **paid add-on**,
   implemented via **Cronofy or Nylas** — vendors that have already passed Google's
   assessment — so we never run the verification ourselves or hit the 7-day-token trap.

**Consequences.** Core booking works for owners who use paper or nothing. We avoid Google
verification until a paying client justifies Cronofy/Nylas cost. Docs reconciled: one-way
push = free; two-way read = add-on (supersedes the "Google Calendar sync: Free" line in
`docs/06-pricing.md`). `addon_subscriptions.addon_type = 'google_calendar'` now means the
two-way Cronofy/Nylas sync specifically.
