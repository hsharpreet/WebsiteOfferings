# Status

Last updated: Oct 18, 2026 (built in a cloud session from Harry's phone)

## Done
| Area | What exists | Where |
|---|---|---|
| App scaffold | Next.js 16.4 (App Router, Cache Components on), TypeScript strict, Tailwind v4, pnpm, ESLint, Vitest | repo root |
| Glass theme | "Shop window" tokens, glass panes, neon barber-pole backdrop, Unbounded + Onest self-hosted | `app/globals.css`, `docs/11-glass-theme.md` |
| Tenant site template | Hero, about, services menu board, team, reviews, hours + location, FAQ, footer, phone booking bar | `components/site/` |
| Scroll motion | Barber-pole scroll progress, hero exit, rise-in panes, frosting header; all reverse on scroll up; off under reduced motion | `components/site/motion.tsx`, `Hero.tsx`, `SiteHeader.tsx` |
| Live status | "Open now until 7 pm" from shop hours in the shop's timezone, one shared minute clock | `lib/site/open-status.ts`, `lib/time/use-clock.ts` |
| Booking flow (demo) | Bottom sheet: service, barber (skipped if only one), day + time, details with validation, confirmation | `components/booking/` |
| Slot engine (pure) | 15-minute grid, buffers, busy times, staff hours clipped to shop hours, holidays, "any barber" merge | `lib/booking/slots.ts` |
| Tests | 24 unit tests: slots, open status, time helpers incl. Edmonton DST | `lib/**/*.test.ts` |
| Demo tenant | Northline Barber Co. (fictional, labelled as demo on the page) | `lib/demo/northline.ts` |
| Phone preview | Self-contained HTML build of the demo site | `pnpm build && pnpm preview:html` -> `preview/dist/` |

Routes: `/` placeholder marketing page, `/s/northline` demo shop. `/s/[slug]` is temporary until hostname routing (week 2).

## Not done yet (in plan order)
- Supabase project, migration 0001, RLS tests (T-1.2, T-1.3, T-1.4)
- CI, Docker + VPS deploy, Sentry (T-1.5 to T-1.7)
- Hostname routing via `proxy.ts` (Next 16 renamed middleware to proxy), real tenant reads (week 2)
- Real bookings: replace `lib/demo/busy.ts` with `appointments` queries and the booking API (week 5)
- Other themes (Classic, Modern, Luxe, Street) - glass is first; same components, new tokens
- Gallery section (needs tenant photos)
- Playwright e2e at phone width (Chromium path differs per machine; see README)

## Things to know before changing code
- **Next.js 16.4 is newer than most model training data.** Read `node_modules/next/dist/docs/` before using an API you're unsure of (see `AGENTS.md`).
- **CSS layers:** custom classes (`.pane`, `.btn`, `.menu-row`, `.snap-row`) live in `@layer components`, so Tailwind utilities override them. Don't add a utility that fights the component's own job (for example `m-0` on `.snap-row` cancels its edge-to-edge scroll).
- **No clock on the server.** Read time only through `useLocalNow()`; the page must stay static and cacheable (CLAUDE.md rule 6).
- **Demo-only code** is in `lib/demo/` and `preview/`. Nothing else should import from `lib/demo` once Supabase is wired, except the demo route.
