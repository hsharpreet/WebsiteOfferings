---

kanban-plugin: basic

---

> **For anyone (human or AI) picking up work:** this board is the source of truth for *what*
> to do (git, per the team working agreement). `docs/STATUS.md` = current state & blockers.
> `docs/decisions/` (ADRs) = *why* and the expectations for each feature. `CLAUDE.md` = scope
> guard + Definition of Done. The Notion board mirrors this; if they disagree, this file wins.
> Most `docs/specs/*.md` files referenced below are not written yet — until they are, the ADRs
> and CLAUDE.md hold the acceptance expectations. Flow: Backlog → Ready (Harry) → In Progress →
> Waiting on You → Review → Done.

## Backlog

- [ ] WEB-035 [idea] "No marketplace fees, keep your clients" comparison page and 3-staff cost one-pager vs Vagaro/Booksy — research: docs/research/2026-11-23-scan.md
- [ ] WEB-036 [idea] Google Business Profile setup included at go-live (onboarding checklist step) — research: docs/research/2026-11-23-scan.md
- [ ] WEB-037 [idea] Free trial or listen-first demo for the AI receptionist (rivals offer 7-day trials) — research: docs/research/2026-11-23-scan.md
- [ ] WEB-038 [idea] Deposits / no-show card holds (parked Phase 2; evidence in scan) — research: docs/research/2026-11-23-scan.md
- [ ] WEB-008 Client preview path (/preview/[slug]) for demo handoff — spec: docs/specs/WEB-008-preview-path.md
- [ ] WEB-009 Admin portal MVP (view intake requests, create tenant, publish site) — spec: docs/specs/WEB-009-admin.md
- [ ] WEB-010 Wire Supabase: apply migration 0001, generate types, server/browser clients, RLS tests — spec: docs/specs/WEB-010-supabase.md
- [ ] WEB-011 Left: a welcome email to the customer from hello@bookfront.ca. Done 2026-11-14: the webhook saves the paid sign-up (table `signups`) and emails Harry from @bookfront.ca; onboarding details are emailed and saved. Customers have no login; Stripe sends receipts and invoices
- [ ] WEB-012 Left: Bookfront's four sign-up texts (request received, details needed, go-live, change done) and an inbound STOP/HELP webhook. Sending itself is built (`lib/sms.ts`, ADR 0017)
- [ ] WEB-014 AI receptionist integration (Retell) — spec: docs/specs/WEB-014-ai-receptionist.md
- [ ] WEB-015 Two-way calendar sync (Cronofy/Nylas) — on-request paid add-on, deferred (ADR 0010)
- [ ] WEB-029 Leftovers from the first week's tickets: Prettier config, Playwright with one phone-viewport smoke test, CI (lint, typecheck, tests), `/api/health`, Sentry + uptime check, RLS test suite, double-booking constraint test
- [ ] WEB-030 Stop accepting the code CHRISTMAS after 31 Dec 2026 in `isChristmasCode` (today the end date is wording only)

## Ready


## In Progress

- [ ] WEB-027 Bookfront agent books Harry's calls through Cal.com (ADR 0013). Live on (855) 772-2650 and booking works. Draft v6 has the 2026-11-14 prices and the clock fix (time zone `America/Regina`, the same UTC-6 clock; Retell's Edmonton data is an hour behind). Left: Harry tests the time and publishes v6. `PRICING.aiLineLive` is on in code. Record: docs/17-agent-go-live.md
- [ ] WEB-016 Checkout at intake (Stripe + CHRISTMAS code) — ADR 0011, ADR 0015. One checkout with the monthly plan (ADR 0016), verified in Stripe test mode. Left for go-live on bookfront.ca: the live bundle price, the live `CHRISTMAS-60` coupon, a live webhook endpoint and secret, the live price IDs in `/opt/bookfront/.env`, then Harry's go-ahead (docs/18).
- [ ] WEB-018 Calendar feed (one-way iCal) — ADR 0010. iCal generator + tests in progress; feed route (token-signed, personal data, no cache) is the next slice. spec: docs/specs/WEB-018-calendar-feed.md

## Waiting on You

- [ ] WEB-058 Demo: AI receptionist + booking + text, end to end. A caller books, reschedules or cancels by phone with a demo AI agent (Retell, the same Cal.com tools as WEB-027), the booking lands in the demo shop, and the caller gets the VoIP.ms text "Bookfront: <shop>. ..." with the confirm/change link. Test it first, then adjust pricing if needed (owner, 2026-11-24). Starts after the VoIP.ms go-live (WEB-043); builds toward WEB-014 — waiting D-010

## Review

- [x] WEB-065 Team-member note & non-blocking warning on `/onboarding`, Terms/Refund/`/what-you-get` links in welcome email, and new `/what-you-get` page (EN/FR/ES) — built 2026-11-25 (run 16, Antigravity). Reads paid extra team members (`team_members`) from the verified Stripe session (`lib/signup-notify.ts`, never query params; no note without a paid session), shows plan coverage note at top of `/onboarding` team section and non-blocking warning under the list with `TEAM_MEMBERS` prices from `lib/pricing.ts` when `M > N`, and prints `Team members: paid for N, sent M` (with `⚠️ follow up` when `M > N`) in the owner build-details email (`lib/onboarding-details.ts`). Adds plain-text Terms acceptance date + `/terms`, `/refund`, and `/what-you-get` links before sign-off in `buildWelcomeEmail` (`lib/customer-emails.ts`). Adds `/what-you-get` in EN/FR/ES (`app/what-you-get/page.tsx`, `components/portal/WhatYouGetView.tsx`, `lib/i18n/what-you-get.ts`) using only existing site promises and `lib/pricing.ts` numbers, linked from the welcome email, footer (next to Terms), and `/request` Step 3 near the Terms checkbox; Twilio SMS opt-in box untouched. Lint 0 errors, typecheck clean, 317/317 tests, build green (48 routes), 10 headless Chrome screenshots in `docs/test-reports/2026-11-25-order-followups/` (1280 & 380 px, light & dark, EN/FR/ES, 0 px overflow). Left: owner reviews on test site, then HQ deploys — spec: docs/specs/WEB-065-order-followups.md · request: docs/requests/2026-11-25-r16-order-followups-antigravity.md
- [x] WEB-063 `/request`, `/pricing`, `/onboarding` polish + dark home videos swap (EN/FR/ES) — built 2026-11-25 (run 14, Antigravity). `.ca domain: from $5/mo` with availability/price confirmation line and `discounted: false` (never discounted by CHRISTMAS in quote, checkout, or renewal; removed `($2/mo with code)` on `/pricing` and aligned `/onboarding`); removed Premium AI checkbox and stripped `ai_premium` before checkout, replaced with non-clickable custom-agent note + Contact us link; re-worded tile 3 as phone booking + texts; removed all 24/7, day-and-night and evenings-and-weekends wording across EN/FR/ES (replaced with "on the hours you choose"); renamed custom box to "Special instructions or requests" (`Instructions or comments for us`); added ~1.2 s step-panel-only shimmer skeleton on `/request` arrival and Next/Back (0.4 s static under `prefers-reduced-motion`, header/backdrop/"Your plan" stay rendered, no skeleton on Stripe submit); fixed Step 1 "Your plan" sidebar hierarchy (normal-size discount above first divider, larger Today total between two dividers, CHRISTMAS checkbox before Year 1 & Year 2 together, green "30% off"); copied approved dark home videos into `public/videos/` and verified playback & 9:16 fit in both themes. Lint 0 errors, typecheck clean, 313/313 tests, build green (47 routes), 22 screenshots in `docs/test-reports/2026-11-25-order-polish/` (1280 & 380 px, light & dark, 0 px overflow). Left: owner reviews on test site, then HQ deploys — spec: docs/specs/WEB-063-order-polish.md · request: docs/requests/2026-11-25-r14-order-polish-antigravity.md
- [x] WEB-021 Ad creative: 22 s vertical first cut (palette B) — built 2026-11-25 (run 13). `media/ad-vertical/renders/ad-9x16.mp4` (1080×1920, 30 fps, H.264+AAC). Hook in the first 2 s, burned-in captions, "5 calls at once", dark-mode bookfront.ca screenshots, end card "Get your booking site". Home player remakes (same story and length, not live yet): `media/home-videos/renders/ai-call.mp4` + `.jpg` (720×1280, 31.9 s) and `demo-sites.mp4` + `.jpg` (16.9 s). `public/videos/` not overwritten. Left: owner watches the three files; HQ swaps the home videos after approval — request: docs/requests/2026-11-25-r13-videos-dark-grok.md
- [x] WEB-062 Cap Custom AI Receptionist at 5 calls at once per business — built 2026-11-25 (run 12). Retell cannot cap per agent or per number, so the app counts live calls. The 6th is forwarded to the shop phone (or a short hold line). Fallback switch stays off until `AI_CONCURRENCY_APPLY_RETELL=1`. Lint 0 errors, typecheck clean, 312 tests, build green (47 routes). Not deployed. Live agent not changed. Left: HQ runs migration 0008, inserts `ai_lines`, sets the two webhook URLs, then the flag — spec: docs/specs/WEB-062-ai-concurrency.md · request: docs/requests/2026-11-25-r12-five-calls-per-business.md
- [x] WEB-061 Demo shop: 30-minute appointment texts through VoIP.ms; the 15-minute call stays on Twilio — built 2026-11-25 (run 11). Sender is the appointment type (`call_15` always Twilio, `appt_30` always VoIP.ms). Lint 0 errors, typecheck clean, 289 tests, build green. Not deployed. Left: owner looks at `/demo-shop`; HQ runs migration 0007, optional `CAL_APPT_30_SLUG`, turn `VOIPMS_DID` back on, callback in docs/23 — spec: docs/specs/WEB-061-demo-appt-30.md · request: docs/requests/2026-11-25-r11-demo-voipms-30min.md
- [x] WEB-053 Shorter sign-up (`/request`: 3 steps Plan → Contact → Pay) + moved build details on `/onboarding` (EN/FR/ES) — built 2026-11-25 (run 10, Antigravity). `/request` is now 3 steps: Step 1 Plan (3 vertical tiles + add-on checkboxes incl. AI, extra team members, Priority build `$249` flat, `.ca` domain `+$5/mo`, Custom box, CHRISTMAS), Step 2 Contact (name, business name, email, mobile phone + untouched Twilio-approved unticked SMS opt-in box), Step 3 Pay (order summary, promo code, notes, terms checkbox, Stripe checkout). Business type (with smart starter-service prefill), city, street address autocomplete, Instagram, tax/GST, website languages, web address / domain name, and referral moved to `/onboarding` and included in the build email. `POST /api/checkout` accepts optional `businessType`. Lint 0 errors, typecheck clean, 283/283 tests, build green, headless Chrome verified at 1280 & 380 px (EN/FR/ES, 0 px overflow) with 8 screenshots in `docs/test-reports/2026-11-25-shorter-checkout/`. Left: owner visual check, review `/messaging` screenshot/wording ("first screen" vs Step 2 per `docs/19`), and deploy — spec: docs/specs/WEB-053-shorter-checkout.md · request: docs/requests/2026-11-25-r10-shorter-checkout.md
- [x] WEB-052 [design] Light/dark Bookfront theme (Option C warm paper + brass light, Option B Townhome stone dark, 18 px body scale, header toggle beside Language with device default + localStorage + no-flash, EN/FR/ES, demo sites `/s/*` and `/demo-shop` isolated) + 200 min/mo (+100 bonus with CHRISTMAS) fix across quote, summary, `/pricing`, emails, legal/i18n and tests — built 2026-11-24 (run 8, Antigravity). Lint 0 errors, tsc clean, 277 tests, build green, 12 screenshots in `docs/test-reports/2026-11-24-theme/`. Left: owner visual check, Stripe branding, and deploy — request: docs/requests/2026-11-24-r8-theme-toggle-antigravity.md
- [ ] WEB-054 Update Bookfront's own AI receptionist (Retell agent prompt) with the new pricing — drafts match the call sheet (run 5/6), docs only. Left: HQ publishes to Retell with the owner. Not published.
- [x] WEB-049 /pricing comparison table (other pages stripped of prices) — built Run 4; Run 6 removed leftover AI-page prices, live-reviews extra and "calls at once" outside /pricing; **Run 9b (2026-11-25, Antigravity) split `/pricing` vs `/request` step 2**: removed the "Ready to order?" box and column select bar from `/pricing` so `/pricing` is a clean full-width 3-column comparison table (375 px/col at 1280 px) with "Start with this plan" buttons linking to `/request?plan=basic|booking|ai`, moved add-on packs (`+100 for $5` texts, `+100 for $29` AI minutes) inside the table columns with a flat-price note, cleaned up Optional extras (short line + grey example + right-aligned price; flat `$249` Priority build with no discount/CHRISTMAS; Custom logo `from $49`), moved Custom requests to its own band after Optional extras (with Contact us + 403-713-1007), moved `Terms · Refund policy` links to the bottom, and kept `CHRISTMAS` to 1 mention in `<main>` (EN/FR/ES). Lint 0 errors, typecheck clean, 280 tests, build green, 13 light/dark screenshots at 1280/768/380 px in `docs/test-reports/2026-11-25-pricing/`. Spec: docs/specs/WEB-049-pricing-page.md · request: docs/requests/2026-11-25-r9b-pricing-vs-order-antigravity.md
- [x] WEB-050 Pricing rules in code (packs $5/100 texts, $29/100 min, coupon excludes packs, premium/animated unpriced, refund wording EN/FR/ES; **Run 9b**: priority build `$249` flat everywhere, never discounted by CHRISTMAS in quote or checkout) — built Run 4 & Run 9b; no live Stripe
- [x] WEB-051 /request step 2 vertical 3 plan tiles — built Run 4; **Run 9b (2026-11-25, Antigravity)**: added the Run-9 select bar at the top of the selected tile ("What's included" expands inline details; "See the demos" opens `/demos#website|booking|ai` in a new tab) with subtle reduced-motion-safe animation, and aligned Step 4 Priority build (`$249` flat, no CHRISTMAS discount) and Custom logo (`from $49`) wording/prices with `/pricing` (EN/FR/ES). Screenshots in `docs/test-reports/2026-11-25-pricing/`.
- [x] WEB-055 /demos live-demo group moved to top — built Run 4
- [x] WEB-056 /leads "Pricing table" tab — built Run 4
- [x] WEB-057 /leads "What to say" rewritten short — built Run 4
- [x] WEB-047 Rename "AI receptionist" → "Custom AI Receptionist" site-wide (EN/FR/ES) — built 2026-11-24; tsc, lint, 260 tests green. Left: owner skims pages for awkward grammar (FR/ES capitalise the name mid-sentence) — request: docs/requests/2026-11-24-r1-quick-fixes.md
- [x] WEB-046 Contact us: phone 403-713-1007 (tap-to-call) from `PRICING.contactPhoneDisplay/Href` — built 2026-11-24 — request: docs/requests/2026-11-24-r1-quick-fixes.md
- [x] WEB-045 Contact form POSTs to /api/contact → Resend to hello@bookfront.ca (honeypot + 5 per 10 min rate limit, sent/error states EN/FR/ES, route unit-tested) — built 2026-11-24. Left: needs RESEND_API_KEY in prod (already used by sign-up emails); not deployed — request: docs/requests/2026-11-24-r1-quick-fixes.md
- [ ] WEB-044 Short links bookfront.ca/b/<code> (expiry, click count, Supabase, RLS) — built 2026-11-24, unit-tested. Left: run migration 0006 and deploy — spec: docs/specs/voipms-texts-links-calls.md
- [ ] WEB-043 Demo-shop booking texts via VoIP.ms (made / changed / cancelled / reminders, opt-in only, daily cap, STOP/START callback) — built 2026-11-24, unit-tested with mocked VoIP.ms. Left: owner setup docs/23-voipms-setup.md, then live test — spec: docs/specs/voipms-texts-links-calls.md
- [ ] WEB-042 Click-to-call on /leads (tel: link + call attempt log) — built 2026-11-24; step 2 research written (docs/research/2026-11-24-browser-calling.md), not built — spec: docs/specs/voipms-texts-links-calls.md
- [ ] WEB-041 [design] Start my order tile animation (stage layout + FLIP, reduced-motion fallback) — built 2026-11-23, tsc/lint/234 tests green. Left: owner looks at /request step 2 at 1280 and 380 px (no browser check possible in the unattended run) — spec: docs/specs/start-order-3-tiles.md "## WEB-041 animation"
- [ ] WEB-039 Start my order: 3 tiles + expand panels + add-on checkboxes + Custom box — built 2026-11-23, lint/types/tests green. Left: owner looks at /request at 380 px. Run 6: the AI page and the /leads price box no longer quote the $1,500/$400 split — spec: docs/specs/start-order-3-tiles.md



## Done

- [x] WEB-064 [research] Can Retell limit an agent to business hours? — 2026-11-25 (run 15). No schedule on the agent or the number. Webhook reject, a logic split on `current_hour`, or Backup mode. Note: `docs/research/2026-11-25-retell-business-hours.md`. No app change. Sales-line trial waits on D-011
- [x] WEB-060 Consistency and docs pass — 2026-11-24 (run 6). Build fix for cacheComponents, customer copy aligned with lib/pricing.ts, docs/06 and docs/22 rewritten on top. Report: docs/reports/2026-11-24-consistency.md. Lint 0 errors, tsc clean, 271 tests, build green. Not deployed
- [x] WEB-059 [research] VoIP.ms for many shops' booking texts — 2026-11-24, docs/research/2026-11-24-voipms-sms-rules.md. One number per shop only after VoIP.ms confirms automation in writing; do not share the 403 number. No app change. Owner picks the path: D-008
- [x] WEB-048 [research] Comparison-table pricing, CAD display, refund wording, Retell concurrency — 2026-11-24, docs/research/2026-11-24-pricing-checkout-research.md. Recommend only; no app change
- [x] WEB-053 [research] Shorter /request: recommend plan → contact → pay; do not build yet — same research file, 2026-11-24

- [x] WEB-040 [media] Bookfront demo video: website + AI receptionist, booking, reschedule, SMS, all in one place — rendered 2026-11-23, 42.5s, `media/bookfront-ai-demo/renders/video.mp4`. Harry: the video says 20 calls at once; a shop plan is 5. Notes: `docs/media/2026-11-23-ai-receptionist-demo.md`

- [x] WEB-034 Price copy on every page, intake step-2 tiles (incl. "Phone bookings with text confirmations"), terms and refund (EN/FR/ES) for ADR 0021 — LIVE 2026-11-19 (e0f5d44)

- [x] WEB-033 Home redesign from the 2026-11-19 Impeccable critique: 5 sections, video in hero, merged tiles, de-duplicated pages, real glass, play-once motion, /about 380px fix, full-screen video fix — LIVE 2026-11-19 (e0f5d44)

- [x] WEB-032 New prices (ADR 0021): `lib/pricing.ts`, CHRISTMAS as a prepaid year in checkout, team members, phone-bookings add-on, text blocks. Local branch `feat/pricing-and-home-redesign`; Stripe prices + go-live wait for Harry — LIVE 2026-11-19 (e0f5d44)

- [x] WEB-031 Go-live 2026-11-14: bookfront.ca on the new sign-up and one-checkout billing, live Stripe bundle price, coupon and webhook, customer emails, `/offer` terms, demo shop two-column layout, phone invitations on, GA4 hook (off until an ID is set). Verified: 141 tests, tsc, lint, build, seven live checkout sessions compared and expired.
- [x] WEB-004b Call list `/leads`: daily Google Places search, website check, talking points, statuses and notes, playbook, CSV (docs/20-leads.md). Verified with a first run of 30 Calgary businesses.
- [x] WEB-031 Nov 14 pass (ADR 0017): onboarding as one tile per team member (own hours, services and prices, copy from another tile), emailed and saved; coupon hint removed under the code field; domain $4.99/mo in the 60% code and registered in the customer's name; Extra minutes $129; "under $40 a month"; `/support`; logo and icon (`public/brand`, favicon); phone line invited on the site. Verified tsc + lint + 125 tests + build + test site.
- [x] WEB-013 Bookfront demo shop (ADR 0017): `/demo-shop` books a real call from Cal.com availability; texts in Bookfront's name (confirmation, 7/3/1-day reminders, confirm request); `/d/<token>` confirms, moves or cancels and stops reminders; reminder previews; scheduler on the server crontab. Verified on the test site: book, double-book refused, confirm, move, cancel, reminder run. Real text delivery still to be checked by Harry on his phone.
- [x] WEB-028 New price list and refund policy (ADR 0015), 2026-11-13: website $299 + $99/mo, AI receptionist $299 + $249/mo with 500 minutes, Premium AI model $49/mo, Extra minutes $79 per 500, priority $249, domain $24.99/mo; CHRISTMAS = 60% off everything, monthly fees for 12 months; /refund page EN/FR/ES; Stripe live + sandbox catalogues and coupons; phone agent prompt and knowledge base. Verified tsc + 88 tests + lint + build + Stripe test totals.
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
