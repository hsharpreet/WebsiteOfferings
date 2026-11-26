# Bookfront

## What it is
A **done-for-you website factory + digital-services marketplace** for small service businesses
(barbershops, salons, dental, nail, auto, and more). An owner fills a short intake form and pays a
one-time setup fee; Harry builds and publishes their site from an admin panel. One multi-tenant
Next.js app serves every tenant — a site is JSON in Postgres rendered by shared templates, so
**adding a customer never needs a deploy**. Online booking, reminders, and optional AI receptionist
are built in.

## Who it's for
Small, owner-run service shops in **Alberta, Canada** that have no real website or booking system
(or a bad one), don't want to learn Wix/Squarespace, and can't justify an agency. They want to be
found on Google, take bookings without phone tag, and look professional — without touching code.
First target: Calgary / Chestermere barbershops and salons.

## Goals for this phase
1. **First paying shop by Nov 27, 2026** — real card, real published site, real booking.
2. The money path is live on bookfront.ca: 3-step sign-up (`/request`) → Stripe checkout → Harry builds from the details form.
3. Showable demos are live, including `/demo-shop` (15-minute call on Twilio, 30-minute texts on VoIP.ms).

## Tech stack
Next.js 16 (App Router) + TypeScript strict + Tailwind v4 · Supabase (Postgres / RLS / Auth
magic-link / Storage) · Stripe Billing · Resend (email) · Twilio (SMS + toll-free number) · Retell
(AI receptionist) · Claude API (copy generation) · Vitest (unit) + Playwright (e2e, phone viewport) ·
Docker → Coolify on a Hostinger VPS · Cloudflare (DNS, CDN, SaaS hostnames) · pnpm. Pricing (CAD, `lib/pricing.ts`): Custom Website **$500 then $50/mo**; Custom Website + Booking **$1,000 then $130/mo**; Custom AI Receptionist **$2,000 then $450/mo**. Full table on `/pricing` only.

## Non-goals (parked — see docs/tickets/parking-lot.md)
- Self-serve site builder / wizard (we are done-for-you; the old wizard spec is superseded).
- Deposits / no-show fees, live chat, outbound voice, multi-location, Google Business import — Phase 2.
- 4 extra themes (Classic/Modern/Luxe/Street) — Phase 2; launch ships the Glass theme only.
- Two-way calendar sync — on-request paid add-on, deferred (ADR 0010).

## Business & hosting context
- **TRUAgenticAi.com is the parent business** (Harry's IT/AI company); **Bookfront is a child product**
  under the same legal/financial umbrella (GST/HST, invoicing, support all roll up to it).
- Bookfront runs on the **same Hostinger VPS** as TRUAgenticAi, as its own container (`bookfront` in `/opt/bookfront`). It has been live at bookfront.ca since 2026-11-14. Deploys must not disturb the TRUAgenticAi site.

## Links
- Repo: https://github.com/hsharpreet/WebsiteOfferings
- Board (source of truth): `docs/BOARD.md` · State: `docs/STATUS.md` · Roadmap: `docs/14-next-steps.md`
- Notion mirror: Bookfront "Task Board" (see `notion-board` memory for URL + data-source id)
- Design / wireframes: `docs/10-design-direction.md`, `docs/11-glass-theme.md`
