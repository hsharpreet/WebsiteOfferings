# 0029 Sentry for error alerts, errors only (2026-12-05)
- Owner asked for Sentry (Tg 1515). Free plan, `@sentry/nextjs` 11.
- Errors, plus 10% traces. No Session Replay, no session pings, no user data; `lib/observability/scrub.ts` cleans every event.
- Console, click and typing breadcrumbs are dropped: they can hold names or text-message wording.
- Off unless `NEXT_PUBLIC_SENTRY_DSN` is set; it is a Docker build arg, so changing it needs a rebuild.
- Source-map upload skipped (needs an auth token): later card. Browser stack traces stay minified until then.
