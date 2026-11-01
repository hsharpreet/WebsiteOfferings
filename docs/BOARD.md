---

kanban-plugin: basic

---

> **For anyone (human or AI) picking up work:** this board is the source of truth for *what*
> to do (git, per the team working agreement). `docs/STATUS.md` = current state & blockers.
> `docs/decisions/` (ADRs) = *why* and the expectations for each feature. `CLAUDE.md` = scope
> guard + Definition of Done. The Notion board mirrors this; if they disagree, this file wins.
> Most `docs/specs/*.md` files referenced below are not written yet — until they are, the ADRs
> and CLAUDE.md hold the acceptance expectations. Flow: Backlog → Ready (Harry) → In Progress →
> Review → Done.

## Backlog

- [ ] WEB-008 Client preview path (/preview/[slug]) for demo handoff — spec: docs/specs/WEB-008-preview-path.md
- [ ] WEB-009 Admin portal MVP (view intake requests, create tenant, publish site) — spec: docs/specs/WEB-009-admin.md
- [ ] WEB-010 Wire Supabase: apply migration 0001, generate types, server/browser clients, RLS tests — spec: docs/specs/WEB-010-supabase.md
- [ ] WEB-011 Email delivery via Resend (booking confirmations + reminders, Stripe receipts) — spec: docs/specs/WEB-011-email.md
- [ ] WEB-012 SMS notifications via Twilio (booking reminders, follow-ups) — spec: docs/specs/WEB-012-sms.md
- [ ] WEB-013 Realistic live demo: wire ONE demo shop end-to-end (toll-free → Retell AI receptionist + Twilio SMS confirmation → real booking) so it can be shown to prospects and screen-recorded for the ad. Track A deliverable — see docs/14-next-steps.md §A4. spec: docs/specs/WEB-013-demo-guide.md
- [ ] WEB-014 AI receptionist integration (Retell) — spec: docs/specs/WEB-014-ai-receptionist.md
- [ ] WEB-015 Two-way calendar sync (Cronofy/Nylas) — on-request paid add-on, deferred (ADR 0010)
- [ ] WEB-021 Ad creative: ~30s vertical demo video for Instagram/Facebook (screen-recorded site + demo visuals, AI-voice "How can I help you?" hook, no on-camera presenter). Script + tool choice + first cut. See docs/13-tools-and-recommendations.md

## Ready



## In Progress

- [ ] WEB-027 Bookfront agent books Harry's calls through Cal.com (ADR 0013) — 15-minute calls. Prompt, knowledge base, PDF, guide, Privacy and site link (Home, About) done; booking-first header and aiLineLive switch done (ADR 0014); waiting on Retell identity check, agent set-up and test calls. Guide: docs/17-agent-go-live.md
- [ ] WEB-016 Checkout at intake (Stripe + CHRISTMAS code) — ADR 0011. Slices 1–2 DONE & verified; Slices 3–4 (webhook → persist site_request, go-live subscription, Stripe-emailed invoices) blocked on Harry's Stripe keys + WEB-010 Supabase client.
- [ ] WEB-018 Calendar feed (one-way iCal) — ADR 0010. iCal generator + tests in progress; feed route (token-signed, personal data, no cache) is the next slice. spec: docs/specs/WEB-018-calendar-feed.md

## Review



## Done

- [x] WEB-026 AI plan: 500 min, overage by model ($0.25/$0.40), 5 calls at once, current Retell model names, voices; Terms EN/FR/ES. Services, AI and Pricing merged into one continuous panel with price near the top; Home gets See / Choose / We build path. Verified tsc + 81 tests + lint + build + 375px and desktop.
- [x] WEB-025 Custom-build emphasis + list of what we build; free bilingual bonus; $10/mo .ca domain with premium-name note; sign-up add-on checkbox with details underneath; optional address, tax number and notes (in Stripe metadata, emailed once WEB-011 lands). Verified tsc + 81 tests + lint + build + 375px.
- [x] WEB-024 Plain-language + readability pass — darker, blurred photo background on every page; Home in the menu; comparison tables (front-desk hire vs AI, website builder vs Bookfront); AI page and Pricing explain minutes and Standard/Premium in plain words with model names; Demos as vertical photo tiles with how-to steps; Services and add-ons as tile grids. Verified tsc + 79 tests + lint + build + 375px.
- [x] WEB-023 Multi-page site + pricing overhaul (ADR 0012) — Home, Services, AI receptionist, Pricing, Demos, About/Contact pages; legal links in footer; AI receptionist sold alone ($250→$125) or with a website ($250→$99, setup waived), Standard/Premium/Custom tiers with defined minutes; 500 texts/mo; free subdomain / own domain / managed domain +$5; 2 languages free; 30-day money-back guarantee; agreement checkbox before pay; Terms EN/FR/ES updated. Verified tsc + 79 tests + lint + build + 375px pass.
- [x] WEB-001 Project scaffold (Next.js 16, TypeScript strict, Tailwind v4, Vitest)
- [x] WEB-002 Demo colour differentiation: dental (teal), nail (rose), auto (orange) accent themes
- [x] WEB-003 Enhanced scroll animations: ZoomIn component, hero-in entrance, deeper FrostIn scale
- [x] WEB-004 Web scraper for business lead generation (scripts/find-leads.mjs)
- [x] WEB-005 Lead CRM schema + call tracker data model (supabase/migrations/0002_leads.sql)
- [x] WEB-007 Multi-language support (EN / FR / ES) — lib/i18n/ (portal, legal, chrome, demo)
- [x] WEB-020 Customer onboarding flow runbook (`docs/15-onboarding-flow.md`) — full journey intake → pay → onboarding → build → live → subscription; automated-vs-manual table; by-hand runbook for the first client. Plus fixed the intake→onboarding **business-type handoff** (`lib/onboarding.ts` + 4 tests) so starter services pre-fill. Verified tsc + 59 tests + build.
- [x] WEB-019 Demo signature animations — the four trade scenes (barber tool-assembly, auto frames, nail drip, dental sparkle) were already built; this pass rebuilt the weak **real-estate (Rowan Court) scene** into a scroll-linked "townhomes rise along the street" scene (brass windows, outlined-number watermark, sample-price reveal, reduced-motion safe). Built with the existing `motion` lib (not GSAP/Lottie — would duplicate it). Verified tsc + build + browser scroll-through. ref: inspiration/collections27towns.
- [x] WEB-006 Cookie consent + CASL banner (EN/FR/ES) — fixed glass bar, essential-only default, choice stored in localStorage (`lib/consent.ts` + 8 tests), mounted globally. Verified tsc + 55 tests + build + browser (mobile 375px, decline persists).
- [x] WEB-017 Slim intake to 4 steps + post-payment onboarding form (ADR 0011) — this session
- [x] WEB-022 Homepage design-refinement pass — included-checklist readability panel, pricing
  moved above priority/sample, 5-year price-lock notice + Terms clause (EN/FR/ES), hero shimmer +
  BOOKFRONT wordmark, add-ons sorted + official Google/Instagram logos, **horizontal zig-zag
  customer journey with animated S-arrows** (vertical fallback ≤640px), add-ons **360° spin on
  scroll-into-focus**. Verified tsc + 47 tests + build.




%% kanban:settings
```
{"kanban-plugin":"basic"}
```
%%
