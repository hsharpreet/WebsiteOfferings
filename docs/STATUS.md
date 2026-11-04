# Status

_Last updated: 2026-11-04 by lead_

## Shipped recently
- **Texting split by sender, 2026-11-04 (for the Twilio resubmission, `docs/19`):** (855) now sends only
  Bookfront's own texts to people who sign up. New optional unticked box on /request (recorded as
  `sms_opt_in` in Stripe metadata); /messaging, Privacy and Terms (EN/FR/ES) rewritten; shop booking
  texts start with the shop's name and the demo booking box names the shop. Sending is not built
  (WEB-012). **Harry:** redeploy, then resubmit with `docs/19` by Nov 11.
- **Twilio toll-free rejected again, 2026-11-04** (30474 + 30506, request HHfee12dbe2f838d282bf7c28f73892e0d).
  Root cause is the model, not the wording: Twilio treats Bookfront as an ISV. Reminder texts go to
  the *shops'* clients, so the end business is each shop, and opt-ins must name that shop, not
  Bookfront. Our 10-29 fix branded everything as Bookfront, which 30506 says to avoid. Voice and
  Retell are unaffected. Decision pending with Harry: per-shop numbers/verification when the first
  shop wants texts (needs Twilio ISV profiles + shop-branded opt-in and `Shop:` prefix in WEB-012),
  and whether to re-scope (855) to Bookfront's own messages to shop owners.
- **Go-live guides, 2026-11-03:** `docs/17` rewritten with field-by-field Twilio SIP trunk and Retell
  import steps. New `docs/18-stripe-go-live.md`: account activation, 7 prices, 4 CHRISTMAS coupons,
  server `.env`, test payments, manual go-live subscriptions.
  **Redeploy is held** until Twilio decides, so the live site matches the number under review (the
  earlier rejection cited a mismatch). Keep (855) 772-2650; no second number during review. US
  Voice Integrity, CNAM and Branded Calling don't apply (they need a US EIN and address).
- **Booking first, 2026-11-01 (ADR 0014):** header and Home/About lead with the 15-minute Cal.com call.
  Hours confirmed on Cal.com: weekdays 5-7 PM, Saturdays 10 AM-2 PM. Number stays on About and legal
  pages for Twilio. `PRICING.aiLineLive` turns on call invitations once the agent passes test calls.
  **Harry:** check the number doesn't forward to a personal phone (`docs/17`, first section).
- **WEB-027 started, 2026-11-01:** Bookfront agent can book Harry's calls through Cal.com (ADR 0013).
  Prompt, knowledge base and PDF rewritten to current prices and delivery (7 business days standard,
  2 with Priority; the old "2 days guaranteed" was wrong). Set-up guide: `docs/17-agent-go-live.md`.
  Privacy EN/FR/ES names Retell and Cal.com, and call recordings (add to lawyer review).
  Calls are now 15 minutes; "Book a free call" links added to Home and About. Hours live only in Cal.com.
  **Waiting:** Twilio verification resubmitted and pending (texts only). Harry: confirm Cal.com hours,
  finish Retell identity check, set up the agent. Nothing has been tested on a live call yet.
  **Gap:** agent messages appear only in Retell Call History until an alert is built. The AI page
  also promises things not built yet; listed in `docs/14-next-steps.md`.
- **WEB-026, 2026-10-30:** AI plan and page flow; full cost working in `docs/06-pricing.md`.
  Before selling AI: test EN/FR/ES auto-detect and chosen voices in Retell; a cloned voice needs the speaker's consent.
  Monthly subscription creation at go-live is NOT built (WEB-016 slices 3-4): start them by hand in Stripe until then.
  The older WEB-024 line naming GPT-4o mini is superseded: Standard = GPT 5.4 mini.
- **WEB-025, 2026-10-30:** custom-build banner and build list on Services, bilingual bonus, $10/mo
  .ca domain (Stripe price must match), sign-up add-on details, optional address/tax/notes.
  **Gap:** sign-ups reach Harry only as Stripe session metadata, and are lost while Stripe is
  unconfigured (501 fallback). The About form only opens the visitor's email app. Fix = WEB-011 (Resend).
  Copy says "no WordPress / no drag-and-drop template", not "no templates": the site renders from
  shared templates (CLAUDE.md), so a flat claim would be misleading.
- **Plain-language + readability pass (WEB-024), 2026-10-30:** family feedback said the photo
  colours blocked reading, so the background is now dim, desaturated and blurred site-wide, with
  much fainter colour glows. See the board card for the page changes. Model names now shown:
  Standard = ChatGPT (GPT-4o mini), Premium = Claude Sonnet or ChatGPT's top model.
  - **Check before go-live:** those models are selectable in the Retell dashboard; the $3,000
    front-desk wage is our estimate. Competitor ads seen: DialogBot $99 with 1,000 min, $0.20 over.
    Allowance (250 min, $0.35 over) unchanged pending Harry's decision.
- **Multi-page site + pricing overhaul (WEB-023, ADR 0012), 2026-10-29:**
  - New pages: `/services`, `/ai-receptionist`, `/pricing`, `/demos`, `/about` (contact form +
    email/call). Shared `PortalShell` (nav with mobile menu, footer with Privacy/Terms/Messaging/
    Manage subscription). Home no longer shows prices.
  - Prices in `lib/pricing.ts` only: AI receptionist $250 reg → $99 with a website (setup $99
    waived) or $125 alone (+$99 setup); Premium +$50; 250 min included, $0.35/$0.60 over;
    500 texts/mo, $15 per extra 1,000; managed domain $5/mo; 2 languages free.
  - Intake: plan choice (website / AI only, `?plan=ai`), languages, domain choice, required
    agreement before Pay; client-only mount fixes the hydration mismatch.
  - Terms EN/FR/ES: 30-day money-back guarantee (setup + 1st month) replaces no-refund clause.
  - **Harry to do:** redeploy on VPS; create Stripe prices `STRIPE_PRICE_AI_SETUP`,
    `STRIPE_PRICE_AI_PREMIUM`, `STRIPE_PRICE_MANAGED_DOMAIN` and the $250 AI price; enable the
    Stripe Customer Portal and set `NEXT_PUBLIC_STRIPE_PORTAL_URL` (build-time — needs a Docker
    build arg); flip `PRICING.textUsEnabled` once inbound texts are forwarded; lawyer review of
    guarantee + struck-through CHRISTMAS prices.
- **Journey horizontal + readability + add-on spin:**
  - "Everything in every site" checklist now sits inside a **solid-backed glass panel**
    (`.portal-included-wrap`) so the copy reads over the colourful photo background.
  - Customer journey rebuilt **horizontal**: scattered zig-zag blocks (odd ones dropped lower)
    on a horizontal scroll track, joined by **animated dashed arrows** that swing down then up
    (an S) and drift/brighten on a loop. Collapses to a vertical column with plain down arrows at
    ≤640px (mobile-first rule kept). Old vertical `.portal-path` markup/CSS removed.
  - Add-on cards now do a **single 360° spin together** the first time the row scrolls into focus
    (`SettleRow` → `is-spinning`, `portal-spin-once`); the old shuffle is gone. Click-to-flip +
    5s auto-close still work. Reduced-motion disables the spin and arrow loops.
  - Verified: `tsc` clean, 47/47 tests, full `pnpm build` (all pages, CSS data-URIs parse fine).
- **Pricing + layout pass:** included checklist moved **above** the "how fast / worked example"
  blocks. New readable **price-lock notice** under Simple Pricing — "Price locked for 5 years*"
  with a backing panel for legibility over the colourful bg; Christmas mention removed from the
  hero price line (now only in Simple Pricing). 5-year lock clause added to Terms (EN/FR/ES) —
  **needs lawyer review (ADR 0009)**. Add-ons now sorted (featured → available → soon → contact).
  Official **Google** and **Instagram** logos on their add-on tiles (nominative use — keep
  unmodified). All verified with `pnpm build`.
- **Homepage IA refinement:** "what's included" is now a scannable ✓ **checklist** (not tiles)
  with Google reviews (free: stars + fixed testimonials) and calendar feed moved *into* it.
  "Additional services" renamed **Add-ons** and now holds only paid/optional items. New paid
  **Live Google reviews** add-on ($10/mo launch, $25 reg — refreshes nightly; free tier is static).
  Customer journey rebuilt as a **casual connected path** with curved dashed S-arrows (EN/FR/ES).
  Verified with a full `pnpm build` (16 pages, CSS clean).
- **Tools & recommendations doc** `docs/13-tools-and-recommendations.md` (Stripe setup, Twilio
  SMS + toll-free numbers, Retell, ad-creative direction for camera-shy 30s ads, calendar).
- **Hero polish:** stronger animated shimmer on the headline (darker base, vivid red/white sweep,
  glow) and the "BOOKFRONT" wordmark now uppercase, bold and shimmering.
- **Intake Step 3 reworked:** clear "Included with every plan" section vs priced "Optional
  add-ons" (AI receptionist selectable + chat/instagram/SMS shown as after-launch), and Priority
  (+$99, 2-day) reframed as a selectable option that lands in the total. AI copy now says "a local
  number in your province" (not Alberta) across intake + marketing (EN/FR/ES).
- **Revision copy** now gives examples (new team member, price/colour change, holiday hours) EN/FR/ES.

- **Calendar sync model decided (ADR 0010).** Portal/`appointments` table is the source of
  truth for availability — not the owner's calendar. Free one-way **iCal feed** (bookings →
  owner's Apple/Google/Outlook); two-way read sync is an on-request Cronofy/Nylas add-on.
  Website copy updated EN/FR/ES ("Calendar feed", not "Google Calendar sync").
- **Checkout-at-intake decided (ADR 0011).** Pay at the end of intake; show regular price,
  discount with public code **CHRISTMAS** (60% off, incl. add-ons); monthly starts at go-live.
- **Intake Slice 1 built & verified** (tsc clean, 7/7 pricing tests pass):
  - `lib/pricing.ts` → `computeQuote()` single source of truth (+ `lib/pricing.test.ts`).
  - Intake slimmed 6 → **4 steps** (type → contact → add-ons/delivery → review & pay) with a
    live price summary + `CHRISTMAS` promo field.
  - Services/team/hours moved to post-payment onboarding: `components/onboarding/OnboardingForm.tsx`
    + `app/onboarding/page.tsx`.
  - `.env.example` Stripe vars corrected (were stale $49/$79).

## Board reconciled (2026-10-22)
- `docs/BOARD.md` is now accurate (it was stale): moved **WEB-004** (lead scraper),
  **WEB-005** (CRM schema), **WEB-007** (i18n) to Done — they were built but still in Backlog.
  Reframed **WEB-015** to the deferred two-way sync add-on. Added **WEB-016** (checkout),
  **WEB-017** (intake slim, done), **WEB-018** (calendar feed), **WEB-019** (demo animations),
  **WEB-020** (onboarding doc). Added a header there explaining where each kind of info lives.
- Most `docs/specs/*.md` referenced by cards do **not** exist yet; ADRs + CLAUDE.md hold the
  acceptance expectations until written. `docs/specs/WEB-018-calendar-feed.md` written as a model.

## In progress
- **WEB-018 Calendar feed (ADR 0010).** Slice A done & verified: `lib/calendar/ical.ts`
  (RFC 5545 generator, UTC, escaping, 75-octet folding) + 10 tests. Slice B (token-signed
  `/api/feed/[token].ics` serving real `appointments`) is next — needs WEB-010 (Supabase) +
  a security review + DST-aware local→UTC conversion.
- **Checkout build.** Slices 1 & 2 done and verified (tsc/lint/37 tests green). Slice 2 code:
  `stripe` SDK installed, `lib/stripe.ts` (lazy client), `lib/checkout.ts` (pure, unit-tested
  session builder) + `lib/checkout.test.ts`, `POST /api/checkout` (501 until configured),
  `/request/success` page, intake pay button wired (redirects to Stripe, falls back to the local
  confirmation until keys exist). **Blocked on Harry**: Stripe account + `sk_test_…`/`pk_test_…`,
  the 4 prices, and the CHRISTMAS coupon → then end-to-end verify + Slices 3–4.
- Cleaned up: deleted 8 abandoned `_backup.tsx` files; lint is now fully green.

## Known bugs / risks
- Stripe coupon rounding: a 60% *percentage* coupon on $499 charges $199.60, not the advertised
  $199. Use an **amount-off $300** coupon for the one-time setup (leaves priority untouched);
  use a separate **60% percent-off** coupon for the go-live subscription ($125→$50, $247.50→$99).
- Checkout can't be end-to-end verified until Stripe keys exist; `/api/checkout` returns 501
  meanwhile and the UI falls back gracefully.
- Payment flow touches billing → `security-reviewer` required before launch.
- Slice 3/4 also need the Supabase client wired (not yet present) to persist `site_requests`.

## Twilio toll-free resubmission fixes — 2026-10-29
Rejected for **30474** (end business details) + **30506** (opt-in must reflect the end business).
Root cause: no single consistent business. The site never named Tru Agentic AI Inc., the phone on the
site (877) didn't match the verified number, /messaging said "businesses built on Bookfront", consent
was bundled into booking, and the samples came from "Royal Fades". Fixed:
- **Toll-free number is now (855) 772-2650** everywhere (`lib/pricing.ts`, portal i18n, legal text).
- **"Bookfront is a service of Tru Agentic AI Inc."** in the footer (EN/FR/ES), Privacy, Terms; `PRICING.legalName`.
- Privacy "Texts": named sender, optional-checkbox opt-in, START/STOP/HELP, carrier-standard
  "no mobile information shared with third parties" wording. New Terms **"Text messages"** section.
- **Booking form: optional, unchecked SMS checkbox** naming Bookfront (Tru Agentic AI Inc.); booking works without it.
- **/messaging rewritten** around one sender; shows the exact checkbox, keywords, privacy wording.
- **Every SMS starts with "Bookfront:"** (`lib/sms-templates.ts`, 8 tests).
- Fixed a lint error in `ConsentBanner` (setState in an effect -> useSyncExternalStore).
- Repo now lives at **C:\Users\hshar\Code\WebsiteOfferings** (fresh clone; not in a cloud-sync folder).
Verified: tsc clean, 67 tests, lint 0 errors, build, browser at 375 px. Resubmit by ~Nov 5 (7-day window).

## 🚀 LIVE — 2026-10-26
**bookfront.ca is deployed and live** on the shared Hostinger VPS (72.61.11.37) as the `bookfront`
Docker app on Traefik's `proxy` network, beside TruAgenticAI (untouched). Valid Let's Encrypt cert
(auto via `mytlschallenge`). All public routes 200: `/`, `/messaging`, `/privacy`, `/terms`, `/clients`,
`/s/royal-fades`. Cloned to `/opt/bookfront` via a read-only GitHub **deploy key**. Update flow:
`cd /opt/bookfront && git pull && docker compose up -d --build`.
- **Twilio verification can now use the real public URLs** (bookfront.ca/messaging, /privacy, /terms)
  instead of screenshots.
- Next: WEB-010 Supabase (real bookings + Royal Fades SMS); migrate DNS to Cloudflare before tenant
  subdomains; pass `NEXT_PUBLIC_*` as build args when the Supabase/Stripe client code lands.

## Deploy prep 2026-10-25
- **Domain bought:** bookfront.ca (whc.ca, activating). Decision: own domain, **same VPS** as
  TruAgenticAI, separate app. Subpath rejected (breaks tenant subdomains + branding).
- **Inspected the VPS (read-only):** srv1138035.hstgr.cloud, **IP 72.61.11.37**, Ubuntu 24.04, KVM 2,
  low load. Runs **Hostinger Docker Manager** (not Coolify). Existing `root` compose stack (6 containers:
  **Traefik 80/443**, n8n, postgres, wordpress, lovable, db) serves TruAgenticAI — **do not touch**.
- **Prep done:** `Dockerfile` (Next 16 standalone, pnpm), `.dockerignore`, `output: "standalone"` in
  `next.config.ts` (standalone `server.js` builds ✓). Full plan in **`docs/16-deploy.md`**: Bookfront
  deploys as a separate Compose app joining Traefik's network with routing labels; DNS bookfront.ca →
  72.61.11.37 (Cloudflare recommended for the `*.bookfront.ca` wildcard).
- **Compose finalized** (`compose.yml`): confirmed Traefik pattern from TruAgenticAI (`lovable`) —
  external network **`proxy`**, entrypoint **`websecure`**, cert-resolver **`mytlschallenge`**, port 3000.
  Ready to deploy. **Only blocker:** DNS — change `A @` at whc.ca to **72.61.11.37**, then on the VPS
  `git clone → cp .env → docker compose up -d --build` (steps in docs/16). TruAgenticAI = lovable
  container; `root` stack untouched.

## Shipped 2026-10-25 (later)
- **Toll-free SMS compliance (Twilio verification):** new public **`/messaging`** page (opt-in policy
  proof: program description, opt-in, frequency, "msg & data rates may apply", STOP/HELP, privacy),
  linked from the footer. Booking form now shows an **SMS consent line** at the phone field (the opt-in
  point) linking to /messaging. Privacy "Texts and email" expanded (EN/FR/ES) with opt-in + STOP/HELP +
  rates + no-marketing-sharing. Confirmation SMS already carries the STOP line. URLs for the form:
  /terms, /privacy, /messaging.
- **Phone set to toll-free (877) 798-5566** across nav/legal (EN/FR/ES).
- **Pricing de-duplicated on the homepage:** removed the hero price line and the pricing restated in the
  features lead (EN/FR/ES); price now lives only in **Simple Pricing**. (Stats row + CTA button still
  say $199/$50 — left as conversion elements; can strip on request.)

## Shipped 2026-10-25
- **AI-receptionist strategy locked in (ADR/docs 12):** the **Bookfront** toll-free number runs the AI
  receptionist — it *is* the live demo of the add-on. Royal Fades (and other demo shops) get **no**
  receptionist; SMS (booking confirm/reschedule/cancel) is what ties to Royal Fades.
  - `docs/retell-bookfront-agent.md` + a generated **PDF** (mini-model, guardrails, system prompt) to
    upload to the Bookfront Retell agent. (`docs/retell-royal-fades-agent.md` kept as a per-client template.)
  - **SMS templates** `lib/sms-templates.ts` (+ 7 tests): confirmation / day-before / morning / reschedule
    / cancel / review, tenant-agnostic, ready for WEB-012 to send via Twilio. Verified tsc + 66 tests + build.
- **First client example site + hidden /clients gallery** — `lib/clients/royal-fades.ts`, a barber
  prospect in Chelsea, Chestermere AB (tagline "Look good. Feel good. Be royal.", shaves/beard/fresh
  fades, map pinned to Chelsea Chestermere, real phone). Rendered at `/s/royal-fades` with
  `isDemo:false` (clean client look). Added a client registry to `lib/site/get-site.ts`
  (`listClientSites`, `listAllSlugs`) so client sites render + pre-render but **do not** appear on the
  public homepage. New hidden, **noindex** `/clients` index lists them (share by link only).
  PLACEHOLDERS to confirm with the owner: shop name, barber name ("Sam"), exact address, reviews.
- **WEB-020 Customer onboarding flow runbook** — `docs/15-onboarding-flow.md`: the full journey
  (intake → pay → onboarding → Harry builds → live → subscription → revisions), an automated-vs-by-hand
  table, and a by-hand runbook to onboard the first client before the admin panel exists.
- **Intake → onboarding handoff fixed** — the intake cleared its storage on submit, so the onboarding
  form never pre-filled the business type (always "other"). Now the non-sensitive business type is
  carried via `lib/onboarding.ts` (`ONBOARDING_SEED_KEY` + `parseBusinessTypeSeed`, 4 unit tests);
  personal details are still cleared. Verified tsc + 59 tests + build.

## Shipped 2026-10-24
- **WEB-019 Demo signature animation (real-estate)** — rebuilt `components/site/TownhomeTiles.tsx`
  (Rowan Court) from a flat fade-in grid into a scroll-linked scene matching the other four trades:
  three townhomes rise along the street in sequence, brass windows glow, an outlined-number watermark
  drifts, and a sample-price chip settles in. Reduced-motion stands them still. Built with the existing
  `motion` library (not GSAP/Lottie — those would duplicate it, against the dependency rule). The barber,
  auto, nail and dental scenes were already strong and were left as-is. Verified: tsc clean, tests green,
  build, and browser scroll-through at two scroll positions.
- **WEB-006 Cookie consent + CASL banner (EN/FR/ES)** — a fixed glass consent bar mounted globally
  in `app/layout.tsx`. Essential cookies always on; optional **analytics defaults OFF** (decline is
  one tap, as easy as accept — privacy-preserving). Choice persists per-visitor in localStorage via
  pure, unit-tested helpers (`lib/consent.ts` + `lib/consent.test.ts`, 8 tests); trilingual copy in
  `lib/i18n/consent.ts`; component `components/legal/ConsentBanner.tsx`. Reduced-motion safe, links to
  `/privacy`. Verified: tsc clean, **55/55 tests**, full build, and in-browser at 375px (decline sets
  `analytics:false` and survives reload). No analytics is wired yet, so the banner is honest: it gates
  future analytics only. Added `.claude/launch.json` (dev preview config).

## Planning sync (2026-10-24)
- **`docs/PROJECT.md` filled** (was a blank template); memory-only facts now in git — **TRUAgenticAi
  is the parent business, Bookfront the child product**, shared Hostinger VPS as a separate Coolify
  app (≥2 GB free RAM), Cloudflare DNS per domain, don't disturb the TRUAgenticAi site.
- **`docs/14-next-steps.md` written** — the two-track roadmap to launch (below).
- **Agents confirmed real & runnable:** frontend-dev / backend-dev / qa-tester / business-analyst
  (at `~/.claude/agents/`) + booking-engineer / test-runner / security-reviewer / lead-architect.
  **Fixed `CLAUDE.md` ownership map** — the old `src/**` globs didn't match this repo's root
  `app/` · `components/` · `lib/`; added a booking-engineer row and aligned role names.
- Marked the two stale intake docs (`05-request-form.md`, `05-signup-wizard.md`) **SUPERSEDED** by
  ADR 0011 + WEB-017.
- **Notion:** reconnected and refreshed 2026-11-01; `docs/BOARD.md` stays the source of truth.

## Next up (full detail in `docs/14-next-steps.md`)
- **Harry:** redeploy, confirm Cal.com hours, finish Retell set-up and test calls. Twilio is with Twilio.
- **Build next:** WEB-011 email + customer list (before any ads), then WEB-010, WEB-016 slices 3-4,
  WEB-009, WEB-018, WEB-012, WEB-014. Needs Harry's Resend, Supabase and Stripe details.

## Decisions made
- See `docs/decisions/` (through ADR 0013).
