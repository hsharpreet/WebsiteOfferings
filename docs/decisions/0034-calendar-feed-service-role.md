# 0034 Calendar feed reads bookings with the service role

Date: 2026-12-15 · WEB-018 slice B

`app/api/feed/[token]` (and the links on `app/admin/booking/[shop]`) read `bookings` and
`booking_settings` through `get-repo.ts` / `settings-store.ts`. Calendar apps cannot sign in, so an
HMAC-signed URL (`CALENDAR_FEED_SECRET`) is the credential. The query is scoped to the token's shop
(and staff member). Links do not expire; until a version can be saved, changing the secret revokes all.
