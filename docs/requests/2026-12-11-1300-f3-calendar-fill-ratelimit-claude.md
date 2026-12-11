# F3 · WEB-151: security review M2 + L1 (last items)
- From: HQ, 2026-12-11. Review: `docs/reviews/2026-12-11-security-booking-email.md`.

## Steps
- [ ] 1. M2: `/api/book` saves only for shops that have booking switched on (a per-site flag; demo shops stay bookable only on the TEST host and on localhost), plus a per-shop cap of new bookings per hour (e.g. 20) stored like the F1 caps (`lib/booking/sms-cap.ts` pattern, app_settings, pruned). Over the cap → 429 with the existing "try again" message. Tests.
- [ ] 2. L1: `lib/rate-limit.ts` drops the oldest keys instead of `clear()` when full; client IP comes from `cf-connecting-ip` only when the request came through Cloudflare, otherwise the socket/forwarded address the app already trusts (document which). Tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy, no migration applied. Keep today's booking flow working for the demo shop on the TEST site (owner tests there). Stop and write Result if near the $2 cap.
