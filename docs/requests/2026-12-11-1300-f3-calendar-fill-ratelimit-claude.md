# F3 · WEB-151: security review M2 + L1 (last items)
- From: HQ, 2026-12-11. Review: `docs/reviews/2026-12-11-security-booking-email.md`.

## Steps
- [x] 1. M2: `/api/book` saves only for shops that have booking switched on (a per-site flag; demo shops stay bookable only on the TEST host and on localhost), plus a per-shop cap of new bookings per hour (e.g. 20) stored like the F1 caps (`lib/booking/sms-cap.ts` pattern, app_settings, pruned). Over the cap → 429 with the existing "try again" message. Tests.
- [x] 2. L1: `lib/rate-limit.ts` drops the oldest keys instead of `clear()` when full; client IP comes from `cf-connecting-ip` only when the request came through Cloudflare, otherwise the socket/forwarded address the app already trusts (document which). Tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy, no migration applied. Keep today's booking flow working for the demo shop on the TEST site (owner tests there). Stop and write Result if near the $2 cap.

## Result
Both steps done. No deploy, no migration.

**M2**
- `lib/booking/open.ts` (new): live site saves only for a non-demo shop with `onlineBooking: true` (`lib/site/types.ts`). TEST host and localhost: every shop with booking. A deploy whose `NEXT_PUBLIC_APP_URL` is bookfront.ca never counts as TEST.
- A shop that is not switched on gets 503 `disabled`, so the page shows its "opens soon" notice.
- 20 new bookings per shop per hour (`lib/booking/sms-cap.ts`, `save.ts`, `app/api/book/route.ts`); over it is 429 and the page's "please try again" message. Double taps and refused slots do not count. Old counts are pruned by the existing cleanup.

**L1**
- `lib/rate-limit.ts`: drops the least recently used key when full.
- Trusted address: the last `X-Forwarded-For` entry (added by Traefik), else `X-Real-IP`. `cf-connecting-ip` is used only when that address is in Cloudflare's published ranges.
- `app/api/places/autocomplete/route.ts` had its own copy (trusted the typed headers, cleared when full); it now uses the shared limiter.

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1249 pass), `npm run build`. New tests in `tests/unit/security-f3.test.ts` and `lib/rate-limit.test.ts`; older route tests now send `x-forwarded-for`.

**Choices made:** Royal Fades (an example, not a paying client) is bookable on TEST only. No shop has `onlineBooking` yet. ADR `docs/decisions/0032-which-shops-can-be-booked.md`.

**Left**
- No separate qa-tester or security-reviewer pass (done in the main session, for budget).
- After the next TEST deploy: make one booking there. Check TEST has `NEXT_PUBLIC_APP_URL=https://bookfront-test.truagenticai.com` (not the live address). Other demo addresses can no longer save bookings.
- When a real shop goes live, add `onlineBooking: true` to its site file.
- Not done: the server firewall rule "only Cloudflare can reach it" (server setting; the code no longer depends on it for the IP header).
- M-items and lows from the review were covered by F1, F2 and this run.
