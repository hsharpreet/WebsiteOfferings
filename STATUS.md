# Status

Last updated: Oct 18, 2026

## Pivot note (Oct 18)
Model changed from **self-serve wizard** to **done-for-you website factory**. New pricing: $199 onboarding + $50/month. All docs updated. Existing code (glass theme, slot engine, booking flow) is reusable — nothing deleted.

## Done
| Area | What exists | Where |
|---|---|---|
| App scaffold | Next.js 16.4 (App Router, Cache Components on), TypeScript strict, Tailwind v4, pnpm, ESLint, Vitest | repo root |
| Glass theme | "Shop window" tokens, glass panes, neon barber-pole backdrop, Unbounded + Onest self-hosted | `app/globals.css`, `docs/11-glass-theme.md` |
| Per-kind accent themes | `.theme-dental` (teal/mint), `.theme-nail` (rose/gold), `.theme-auto` (orange/steel) via CSS variable override on the page wrapper | `app/globals.css` |
| Tenant site template | Hero, about, services menu board, team, reviews, hours + location, FAQ, footer, phone booking bar | `components/site/` |
| Scroll motion | Barber-pole scroll progress, hero exit, FrostIn panes (scale 0.9→1), ZoomIn (scale 0.8→1) for hero quote, CSS hero-in entrance animation; all reverse on scroll up; off under reduced motion | `components/site/motion.tsx`, `Hero.tsx`, `SiteHeader.tsx` |
| Live status | "Open now until 7 pm" from shop hours in the shop's timezone, one shared minute clock | `lib/site/open-status.ts`, `lib/time/use-clock.ts` |
| Booking flow (demo) | Bottom sheet: service, barber (skipped if only one), day + time, details with validation, confirmation | `components/booking/` |
| Slot engine (pure) | 15-minute grid, buffers, busy times, staff hours clipped to shop hours, holidays, "any barber" merge | `lib/booking/slots.ts` |
| Tests | 24 unit tests: slots, open status, time helpers incl. Edmonton DST | `lib/**/*.test.ts` |
| Demo tenants (4) | Northline Barber Co., Brentwood Dental Centre, Velvet Nail Studio, Apex Auto Detailing | `lib/demo/`, `/s/northline`, `/s/brentwood-dental`, `/s/velvet-nails`, `/s/apex-auto` |
| Marketing portal homepage | Glass-themed portal: 4 demo cards, how it works, pricing, add-ons, AI receptionist section | `app/page.tsx` |
| Request intake form | 6-step intake form with localStorage state + Stripe payment stub | `components/intake/` |
| ZIP backup | Full project snapshot before pivot | `WebsiteOfferings_backup_2026-10-18.zip` (one level up) |

Routes: `/` marketing portal, `/request` intake form, `/s/northline` barbershop demo, `/s/brentwood-dental` dental demo. `/s/[slug]` is temporary until hostname routing (week 4).

## Not done yet (in plan order)
- Prettier config, Playwright + one phone-viewport e2e test (T-1.1 remainder)
- Supabase project, migration 0001 (with new tables: site_requests, revision_requests, addon_subscriptions), RLS tests (T-1.2, T-1.3)
- CI, Docker + VPS deploy, Sentry (T-1.5 to T-1.7)
- Real intake form Stripe payment (needs Stripe keys)
- Admin panel (week 3): view requests, create tenant, publish site
- Hostname routing via `proxy.ts`, real tenant reads (week 4)
- Real bookings: replace `lib/demo/busy.ts` with `appointments` queries and the booking API (week 4)
- Revision request system (week 5)
- Owner dashboard (week 5)
- AI receptionist add-on via Retell (week 6)
- Google Calendar sync (week 6)
- Other themes (Classic, Modern, Luxe, Street) — glass is first

## Things to know before changing code
- **Next.js 16.4 is newer than most model training data.** Read `node_modules/next/dist/docs/` before using an API you're unsure of.
- **CSS layers:** custom classes (`.pane`, `.btn`, `.menu-row`, `.snap-row`) live in `@layer components`. Tailwind utilities override them.
- **No clock on the server.** Read time only through `useLocalNow()`; the page must stay static and cacheable.
- **Demo-only code** is in `lib/demo/`. Nothing else should import from `lib/demo` once Supabase is wired, except the demo route.
- **`sites.theme`** CHECK constraint in `0001_init.sql` needs `'glass'` added before migration is applied.
