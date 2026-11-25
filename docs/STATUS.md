# Status

_Last updated: 2026-11-25 by Grok (run 15, Retell business-hours research). Older entries are in Git history._

**Next step:** Deploy to the TEST site (`bookfront-test.truagenticai.com`) for the owner's morning review of WEB-063 (plus run 10/11/12/13 changes), then deploy to production once approved. WEB-062 stays in Review for HQ (migration 0008). D-011: include a closed-but-still-books line on the sales agent at the next Retell publish, or leave (855) 772-2650 always on.

- 2026-11-25 (run 15, grok): Research only. Retell has no business-hours switch on an agent or a number (phone API spec `2026-11-25-2a1c087`). Limit hours with the inbound webhook (`reject` or `open_now`), a logic split on `{{current_hour_America/Regina}}` (not `{{current_time}}`, which is a sentence), or Backup mode (every call, not a clock). A reject is a hangup, not voicemail, and creates no call. Shops should default to always on; "hours you choose" is three modes later. Sales line stays answering unless D-011 says to add the closed line on the WEB-054 publish. Wrote `docs/research/2026-11-25-retell-business-hours.md`. No app code, no Retell change. Checked: `npm run lint` (0 errors, 5 pre-existing warnings), `npm run typecheck` (clean), `npm test` (313/313). Not deployed.

- 2026-11-25 (run 14, Antigravity): WEB-063 built (Review). Applied all owner test-site feedback across EN, FR and ES: (A) `.ca domain: from $5/mo` with grey availability/price confirmation line on `/request`, `/pricing` and `/onboarding`, removed `($2/mo with code)` on `/pricing`, and marked `domain` as `discounted: false` in `lib/pricing.ts` (never discounted by CHRISTMAS in quote, Stripe prepaid lines, or Year 2 renewal; removed `EXTRAS.managedDomainLaunch` and updated Offer terms in `lib/i18n/legal.ts`); (B) removed Premium AI checkbox from `/request` and stripped `ai_premium` before checkout, replaced with non-clickable custom-agent note + Contact us link under the AI add-on / AI tile, re-worded tile 3 as phone booking + text confirmations/reminders, and removed all `24/7`, `day and night`, `evenings and weekends` copy across EN/FR/ES (`git grep` exit 1, 0 matches) in favour of "on the hours you choose"; (C) renamed custom box to "Special instructions or requests" (`Instructions or comments for us`) on all three tiles; (D) added ~1.2 s step-panel-only shimmer skeleton on `/request` arrival and Next/Back (0.4 s static under `prefers-reduced-motion`, header/backdrop/progress bar/"Your plan" stay rendered, not on Step 3 → Stripe redirect); (E) redesigned Step 1 "Your plan" sidebar to match Step 3 (normal-size discount line moved above first divider, larger Today total between two dividers, CHRISTMAS checkbox before Year 1 & Year 2 together, green "30% off"); (F) copied approved Palette B dark home videos (`ai-call.mp4/.jpg`, `demo-sites.mp4/.jpg`, 720×1280) into `public/videos/` and verified playback & 9:16 poster fit in both themes. Files: `docs/specs/WEB-063-order-polish.md`, `lib/pricing.ts`, `lib/i18n/{intake,pages,pricing-table,onboarding,support,legal}.ts`, `components/intake/IntakeForm.tsx`, `components/portal/PricingView.tsx`, `components/demo-shop/DemoShopView.tsx`, `app/ai-receptionist/page.tsx`, `app/globals.css`, `lib/leads/{judge,offer}.ts`, `public/videos/*`, `lib/{pricing,checkout,intake-tiles}.test.ts`, `lib/i18n/pricing-table.test.ts`. Checked: `npm run lint` (0 errors, 0 new warnings), `npm run typecheck` (clean), `npm test` (313/313), `npm run build` (green, 47 routes), headless Chrome at 1280 & 380 px (light & dark, EN/FR/ES, 0 px overflow) with 22 screenshots in `docs/test-reports/2026-11-25-order-polish/`. Not deployed; no live Stripe changes.

- 2026-11-25 (run 13, grok): Palette B remakes of the two home videos, plus the WEB-021 9:16 ad (Review). Home cuts match the live files' size and length and stop before the old price card: `media/home-videos/renders/ai-call.mp4` + `.jpg` (720×1280, 30 fps, 31.900 s) and `demo-sites.mp4` + `.jpg` (720×1280, 30 fps, 16.900 s). Ad: `media/ad-vertical/renders/ad-9x16.mp4` (1080×1920, 30 fps, 22.000 s, H.264+AAC). Wording is "Custom AI Receptionist" and "5 calls at once". No Bookfront prices and no "20 calls". `public/videos/` was not overwritten. Not deployed. Notion not updated (connector needs a sign-in).

- 2026-11-25 (run 12, grok): WEB-062 built (Review). Retell cannot cap concurrency per agent or per phone number (workspace pool of 20; inbound webhook can reject, not transfer). The app now counts live calls per business in `ai_lines` / `ai_live_calls` (migration `0008`, RLS on, service role only). The 6th simultaneous call is recorded as a forward to the shop's phone, or the hold line when no phone is set. Unknown numbers, including the 855 sales line, are not capped. `AI_CONCURRENCY_APPLY_RETELL` stays off, so this run did not call Retell and did not change the live agent. Cost rule and HQ steps: `docs/25-ai-concurrency.md`. ADR 0025. Files: `supabase/migrations/0008_ai_concurrency.sql`, `lib/ai-concurrency/*`, `app/api/retell/inbound/route.ts`, `app/api/retell/events/route.ts`, `lib/db.ts`, `.env.example`, `docs/04-data-model.md`, `docs/06-pricing.md`. Checked: `npm run lint` (0 errors, 1 pre-existing img warning in `CarScrollScene.tsx`), `npm run typecheck` (clean), `npm test` (312/312), `npm run build` (green, 47 routes). No browser check: no page changed. Not deployed.

- 2026-11-25 (run 11, grok): WEB-061 built (Review). `/demo-shop` keeps the 15-minute call on Twilio and adds a separate “Try a real booking: 30-minute appointment” section whose texts go through VoIP.ms. The sender is the appointment type, not whether the VoIP.ms keys are set, so HQ can turn the 403 number back on. English confirmation matches the owner sentence; French and Spanish use the same shape and still end with “Reply STOP to opt out.” Same daily cap (300) and STOP list. `call_15` inserts omit the new columns, so the 15-minute booking still works before migration 0007. `appt_30` writes `appointment_type` and `locale`. Slots use Cal.com when `CAL_APPT_30_SLUG` is set; otherwise our own 30-minute Alberta hours. Files: `supabase/migrations/0007_demo_appointment_type.sql`, `docs/decisions/0024-demo-sms-by-appointment-type.md`, `docs/specs/WEB-061-demo-appt-30.md`, `lib/sms.ts`, `lib/sms-voipms.test.ts`, `lib/demo-shop/reminders.ts`, `lib/demo-shop/reminders.test.ts`, `lib/demo-shop/service.ts`, `lib/demo-shop/slots.ts`, `lib/demo-shop/slots.test.ts`, `lib/demo-shop/calcom.ts`, `lib/i18n/demo-shop.ts`, `components/demo-shop/Appt30Form.tsx`, `components/demo-shop/DemoShopView.tsx`, `components/demo-shop/SlotPicker.tsx`, `components/demo-shop/ManageView.tsx`, `app/api/demo-shop/book/route.ts`, `app/api/demo-shop/slots/route.ts`, `app/api/demo-shop/manage/route.ts`, `app/d/[token]/page.tsx`, `app/globals.css`, `.env.example`, `docs/04-data-model.md`, `docs/specs/voipms-texts-links-calls.md`. Checked: `npm run lint` (0 errors, 1 pre-existing img warning in `CarScrollScene.tsx`), `npm run typecheck` (clean), `npm test` (289/289), `npm run build` (green, 45 pages). Browser: desktop `/demo-shop` showed the new section, the 403 note, and both opt-in boxes unticked (overflow 0 at 1600 px). Time chips did not paint (dev server reload loop). Slot APIs returned 200: 15-minute `calendar`, 30-minute `fixed-hours`, French “17 h”. 380 px and a time click were not completed. No booking submitted. Not deployed.

- 2026-11-25 (run 10, Antigravity): Built WEB-053 shorter sign-up (`/request`: 3 steps Plan → Contact → Pay) and moved non-billing build details to `/onboarding` across EN, FR and ES (Review). `/request` is now: Step 1 Plan (3 vertical tiles + Run-9b select bar + add-on checkboxes for Custom AI Receptionist, Premium AI, Booking extra team members, Priority build `$249` flat, Managed `.ca` domain `+$5/mo`, Custom request box, CHRISTMAS toggle & live quote sidebar), Step 2 Contact (name, business name, email, mobile phone + existing unticked Twilio-approved SMS opt-in box `BOOKFRONT_SMS_OPT_IN`, never restored ticked from drafts), Step 3 Pay (promo code, itemized quote, ready timeline, optional notes, 7-day cancel box, Terms checkbox, Stripe checkout). Moved to `/onboarding` (pre-filled from Stripe session `business_name`, `email`, `plan`, `domain` when present): business type 6-tile picker (auto-prefills starter services when untouched), city, Google Places street address autocomplete (`components/intake/AddressField.tsx`), Instagram, tax/GST number, website languages (up to 2 free), web address / domain name, and referral — all normalized by `cleanOnboarding` and formatted in `buildOnboardingEmail`. `POST /api/checkout` now allows optional `businessType`; sign-up and customer welcome emails updated to reflect moved build details. Fixed Next.js 16 Cache Components prerender by passing deterministic `now={0}` on SSR first paint of Step 1. Files: `docs/specs/WEB-053-shorter-checkout.md`, `components/intake/IntakeForm.tsx`, `components/intake/AddressField.tsx`, `components/onboarding/OnboardingForm.tsx`, `app/onboarding/page.tsx`, `app/api/checkout/route.ts`, `lib/onboarding-details.ts`, `lib/signup-notify.ts`, `lib/customer-emails.ts`, `lib/i18n/intake.ts`, `lib/i18n/onboarding.ts`, `lib/i18n/support.ts`, `tests/unit/checkout-route.test.ts`, `lib/onboarding-details.test.ts`, `lib/intake-tiles.test.ts`, `lib/i18n/prices-copy.test.ts`. Checked: `npm run lint` (0 errors, 1 pre-existing img warning in `CarScrollScene.tsx`), `npm run typecheck` (clean), `npm test` (283/283), `npm run build` (green, 45 pages), headless Chrome full 3-step `/request` → checkout payload & `/onboarding` checks at 1280 and 380 px in EN/FR/ES (0 px overflow) with 8 screenshots in `docs/test-reports/2026-11-25-shorter-checkout/`. Not deployed; no live Stripe. Owner to check `/messaging` ("first screen" wording & `public/twilio/sms-opt-in-unticked.png`, left untouched per `docs/19`).

- 2026-11-25 (run 9b, Antigravity): Split `/pricing` (comparison table only) from `/request` step 2 (choose with tiles + select bar) across EN, FR and ES (WEB-049/050/051, Review). On `/pricing`: removed the "Ready to order?" box and Run-9 column select bar so the 3-column comparison table uses full width (375 px/col at 1280 px), gave each column a "Start with this plan" CTA linking to `/request?plan=basic|booking|ai`, moved add-on packs inside the table (`+100 for $5` texts on Booking & AI, `+100 for $29` AI minutes on AI, `✗` otherwise) with a single flat-price note (removed separate packs box), cleaned up Optional extras into scannable one-line items with grey examples and right-aligned prices (Priority build `$249` flat with no CHRISTMAS/discount; Custom logo `from $49`), moved Custom requests ("Need something else? Premium AI voice, custom agents, animations, a hero video… Tell us and we'll quote it." + Contact us + 403-713-1007) to its own band after Optional extras, moved `Terms · Refund policy` links to the bottom, and verified `CHRISTMAS` appears exactly once in `<main>` (EN/FR/ES). On `/request`: kept the 3 vertical plan tiles on step 2 and added the Run-9 select bar at the top of the selected tile ("What's included" expands details inline; "See the demos" opens `/demos#website|booking|ai` in a new tab) with subtle reduced-motion-safe animation; made Priority build `$249` flat (`discounted: false`, removed `priorityLaunch`) in `lib/pricing.ts` and Step 4 UI (never discounted by CHRISTMAS in quote or checkout) and aligned Custom logo wording to `from $49`. Files: `lib/pricing.ts`, `lib/i18n/pricing-table.ts`, `lib/i18n/pages.ts`, `lib/i18n/intake.ts`, `components/portal/PricingTable.tsx`, `components/portal/PricingView.tsx`, `components/leads/LeadsView.tsx`, `components/intake/IntakeForm.tsx`, `app/globals.css`, `lib/pricing.test.ts`, `lib/checkout.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/intake-tiles.test.ts`. Checked: `npm run lint` (0 errors, 1 pre-existing img warning in `CarScrollScene.tsx`), `npm run typecheck` (clean), `npm test` (280/280), `npm run build` (green, 45 pages), headless Chrome interactive + EN/FR/ES checks (0 px overflow at 1280/768/380 px) and 13 screenshots in `docs/test-reports/2026-11-25-pricing/`. Not deployed; no Stripe changes.

- 2026-11-25 (run 9, Antigravity): `/pricing` polish (WEB-049, Review). Widened plan columns to 375 px at 1280 px (~2× wider, matching `/leads` "Pricing table") by widening the Flow container to 1360 px and placing the "Ready to order?" strip below the table (`<1640 px`, horizontal 2-col on tablet/desktop, stacked on phones); clean full-width cards at 768 px (661 px) and 380 px / 9:21 (319 px, 0 px overflow). Consolidated `CHRISTMAS` to one green highlighted promo line at the top of the table (same green as discounted prices; verified count = 1 across `<main>` in EN, FR, ES) while keeping struck-through regular and green discounted prices. Added interactive column selection (click/tap + keyboard-accessible heading button with `aria-pressed`) showing a top bar with "What's included" (inline details panel) and "See the demos" (`/demos#website`, `/demos#booking`, `/demos#ai`), with subtle motion respecting `prefers-reduced-motion`. Added "For businesses that already have a website." hint under "Custom AI Receptionist only" (EN/FR/ES). Files: `components/portal/PricingTable.tsx`, `components/portal/DemosView.tsx`, `lib/i18n/pricing-table.ts`, `lib/i18n/pages.ts`, `app/globals.css`, `lib/i18n/pricing-table.test.ts`. Checked: `npm run lint` (0 errors, 1 pre-existing img warning in `CarScrollScene.tsx`), `npm run typecheck` (clean), `npm test` (279/279), `npm run build` (green, 45 pages), headless Chrome interactive + EN/FR/ES checks and 7 screenshots in `docs/test-reports/2026-11-25-pricing/`. Not deployed; no Stripe changes.

- 2026-11-24 (run 8, Antigravity): WEB-052 built (Review) + CHRISTMAS bonus-minutes fix. Light mode = Option C (warm paper `#F6F0E6` + brass `#D8B678` with `#14110E` edge), Dark mode = Option B (Townhome stone `#14110E` + `#2A2118` + brass `#C4A265`), 18 px root scale (`html { font-size: 112.5% }`), header switch beside Language (`components/portal/ThemeSwitch.tsx`, `lib/theme.ts`, EN/FR/ES labels, `prefers-color-scheme` default, `localStorage` override, pre-paint no-flash script in `app/layout.tsx`). Demo sites under `/s/*` and `/demo-shop` keep their own themes and 16 px root scale while Bookfront chrome follows the toggle. Fixed Custom AI Receptionist included minutes across `lib/pricing.ts`, `IntakeForm.tsx`, emails, EN/FR/ES i18n, `/ai-receptionist`, `/leads`, and tests: 200 min/mo standard, +100 bonus min/mo with `CHRISTMAS` (300 total). Checked: `npm run lint` (0 errors, 1 pre-existing img warning in `CarScrollScene.tsx`), `npm run typecheck` (clean), `npm test` (277/277), `npm run build` (green, 45 pages), and 12 headless Chrome screenshots (`/`, `/pricing`, `/request` step 2 × light/dark × 1280/380 px, 0 horizontal overflow, toggle persistence and demo isolation verified) in `docs/test-reports/2026-11-24-theme/`. D-009 moved to Decided. Not deployed; no Stripe changes.

- 2026-11-24 (run 8, dev): Ready had two cards and neither could be built. WEB-058 → Waiting on You (D-010: needs the VoIP.ms go-live and a new paid Retell agent). WEB-054 had its drafts done in run 5, so it moved to Review, waiting for HQ to publish. No code changed; no tests run. Review has no "needs QA" cards. D-009 is still unanswered. Not deployed.

- 2026-11-24 (run 3, proposal only): WEB-052 is waiting on the owner. Wrote docs/research/2026-11-24-palette-options.md and docs/research/palette-preview/index.html. Three palettes from Velvet Nails and Townhomes, each with WCAG AA ratios, plus an 18px body scale. Recommend C (warm paper and brass). No app code, CSS, or components changed. Checked: npm test 271/271, tsc clean, eslint 0 errors (one existing img warning in CarScrollScene.tsx). Preview opened at 1280px and 380px: three options, no sideways scroll, body 18px, button 48px tall. Not deployed.

- 2026-11-24 (run 6): Consistency pass. Removed `dynamic = "force-dynamic"` from `app/api/sms/voipms/route.ts` and `app/b/[code]/route.ts`. Customer pages now use one story: Custom AI Receptionist, prices on `/pricing` plus Home "Websites from $20/mo", no live-Google-reviews extra, no "5 calls" claim outside `/pricing`, no prepaid-year-runs-to-its-end, no printed $0.35 rate. Retell drafts match the call sheet and are not published. Docs: `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md`, this file, the board, `CLAUDE.md`. Report: `docs/reports/2026-11-24-consistency.md`. Checked: lint 0 errors, tsc clean, 271 tests, `pnpm build` green. Manual browser check at 380 and 1280 px of the changed pages was fine; the automated Playwright suite was not run. Not deployed. No Stripe change. `lib/pricing.ts` numbers unchanged.

- 2026-11-24 (run 7, research only): WEB-059 done. Wrote docs/research/2026-11-24-voipms-sms-rules.md. VoIP.ms API cap is 100 texts/day and they can shut off automation; do not send every shop from the one 403 number. One number per shop after a written yes, else Twilio toll-free per shop. D-008 is open. No app files. Lint and tests not run (docs only; shell approval was unavailable in this unattended session).

- 2026-11-24 (run 5): WEB-054 prepared. `docs/retell-knowledge-base.md` and `docs/retell-bookfront-agent.md` now match `lib/pricing.ts`. NOT published to Retell; HQ publishes with the owner (steps in the request Result). Docs only, no tests run.
- 2026-11-24 (run 4): WEB-050 pricing rules, WEB-049 /pricing table, WEB-051 plain tiles, WEB-055/056/057 built by backend-dev + frontend-dev. lint + tsc clean, vitest 271/271. Playwright NOT run (QA subagent had no Bash). Not deployed. Open: "calls at once" wording on AI page (pages.ts), unused old copy/CSS/PlanPrices.tsx to clean, remove STRIPE_PRICE_ANIMATED/AI_PREMIUM from .env.example. Notion Live Status and Build Updates Log updated.

- 2026-11-24 (run 2, research only): WEB-048 and WEB-053 done. Wrote docs/research/2026-11-24-pricing-checkout-research.md (comparison tables, one CAD line, three refund lines, 3-step checkout recommendation, Retell concurrency per workspace). No app files. Lint and tests not run. Not deployed.

- 2026-11-24 (run 1): WEB-045/046/047 built (Review). Contact form now POSTs to `app/api/contact/route.ts` (Resend via `lib/email.ts`, honeypot, rate limit; copy in lib/i18n/pages.ts, UI in components/portal/AboutView.tsx); phone in `PRICING.contactPhone*` (lib/pricing.ts); "Custom AI Receptionist" (FR "Réceptionniste IA personnalisée", ES "Recepcionista IA personalizada") renamed across lib/i18n/*, app page metadata, DemoShopView, pricing line labels (which also shows on Stripe checkout lines), customer-emails. Internal emails, /leads and code identifiers left as is. Tests updated: checkout.test, prices-copy.test; new tests/unit/contact-route.test.ts. tsc clean, lint 0 errors, 260 tests pass. Not deployed, no Stripe change, not browser-checked. Stray temp file C:\Users\Harpreet\AppData\Local\Temp\rename-ai.cjs is safe to delete.

- 2026-11-24: WEB-044/043/042 built (Review). Short links `bookfront.ca/b/<code>`; demo-shop texts (made/changed/cancelled/reminders) go through VoIP.ms when `VOIPMS_*` is set, else Twilio; STOP/START callback `/api/sms/voipms`; Call button on /leads logs attempts. Files: migration 0006, lib/short-links.ts, lib/sms.ts, lib/db.ts (dbDelete), lib/demo-shop/{reminders,service,inbound}.ts, app/b/[code], app/api/sms/voipms, app/api/leads, LeadsView, ManageView, docs 23 + research. tsc, lint 0 errors, 253 tests pass. NOT deployed. To test live: run migration 0006, add `VOIPMS_CALLBACK_SECRET` to /opt/bookfront/.env, owner does docs/23-voipms-setup.md, deploy. Demo site choice logged as D-007. Stripe and AI prices untouched (D-006).

- 2026-11-23: WEB-041 built: tapped tile moves first, others tuck into chips, details right (laptop) or below (phone), FLIP 380 ms, reduced-motion crossfade. Files: IntakeForm.tsx, globals.css, i18n/intake.ts, spec. tsc, lint, 234 tests OK; no browser check (tools denied). Notion Build Updates Log updated.

- 2026-11-23: WEB-039 built (Review). Start my order step 2 is now 3 tiles (Website / Online Booking / AI receptionist $2,000 + $450/mo) with expand panels, add-on checkboxes under the tiles, and a Custom request box (sent in notes). Files: components/intake/IntakeForm.tsx, lib/i18n/intake.ts, app/globals.css, components/portal/PricingView.tsx, lib/intake-tiles.test.ts. Lint 0 errors, tsc clean, 223 + 11 tests pass. NOT checked in a browser (tools were denied in the unattended run). Still shows old AI price: AIReceptionistView, LeadsView. No live Stripe change was made; the AI tile uses plan ai_only with the existing price math, so if live Stripe has no $2,000/$450 AI price, it needs one (docs/18) before deploy. Notion sync skipped: Bash/Notion approval was denied in this unattended run.

- 2026-11-23: WEB-040 demo video rendered. 42.5s, 1920×1080, `media/bookfront-ai-demo/renders/video.mp4`. Notes: `docs/media/2026-11-23-ai-receptionist-demo.md`. Spoken line is 20 calls at once (owner request). A shop plan is 5 at once. No app code. No music (HeyGen signed out).

- 2026-11-23 (plan only): wrote docs/specs/start-order-3-tiles.md, added WEB-039 to Backlog, D-002 to D-005 to Open. No code changed; tests not run (docs only). Notion sync skipped: not attempted in this unattended run (Bash approval was denied mid-run; Notion step left for the next session).

- 2026-11-23: owner published the Retell agent. Deployed commit `9876bd8` to bookfront.ca from HQ (main fast-forwarded to `feat/pricing-and-home-redesign`). Rollback image `bookfront:before-2026-11-23`. Checked live /pricing and /terms: no 5-year lock, year 2 30% off shown.
- 2026-11-23 17:50: Notion Live Status and Build Updates Log synced with the deploy (9876bd8, rollback image, Retell published).
- The hub's top "Business model" text in Notion still shows old $299/$99 prices (owner's page).

## 2026-11-23: 5-year price lock removed (ADR 0023)

- Notion hub synced (Live Status, Build Updates Log) with the pricing: no lock-in; year 1 60% off, year 2 30% off, then regular. The hub's top "Business model" text still shows old $299/$99 prices (owner's page, left untouched).

- Removed from /pricing (card now "Your price, year by year"), home offer bonus (now "Year 2 is 30% off"), order form summary, /leads price box, call playbook, EN/FR/ES Terms, meta description, docs and Retell KB. `EXTRAS.priceLockYears` deleted.
- Deployed 2026-11-23 (see above). Retell published by the owner.

## What is live

| Thing | State |
|---|---|
| bookfront.ca | Live since 2026-11-14. Now on commit `9876bd8` (ADR 0023 no 5-year lock, live 2026-11-23) (VPS `/opt/bookfront`, container `bookfront`). Deploy: `git pull && docker compose up -d --build`. Rollback images: `bookfront:before-2026-11-23`, `bookfront:before-2026-11-20`, `bookfront:before-2026-11-19`, `bookfront:before-2026-11-15`, `bookfront:before-golive-2026-11-14` |
| Live checkout | **On, and proven with a real card on 2026-11-15** (HS's Salon, $125.58, refunded). Both customer emails, both of ours, the Stripe receipt, the sheet row and the details form all worked. Findings: `docs/14-next-steps.md` |
| Stripe | **Managed Payments is off** (Harry agreed, 2026-11-16). Every checkout now sends `managed_payments.enabled = false` (`lib/checkout.ts`), and a live check on 2026-11-16 (`/root/mp_check.py`) showed no Managed Payments and no tax on a new checkout. We are the seller, receipts carry our name, and **no GST is charged** until Harry registers. The test customer and subscription are deleted |
| Test site | https://bookfront-test.truagenticai.com (container `bookfront_test`, image `bookfront:test`, source in `/opt/bookfront-test`, Stripe test mode). Redeploy: copy the source, `docker build -t bookfront:test /opt/bookfront-test`, `/root/deploy_test_v2.sh` |
| Prices | **Live site** is still the 2026-11-20 ADR 0022 deploy (commit `9876bd8`). **Repo, not deployed (2026-11-24):** quote the Custom AI Receptionist at $2,000 + $450/mo; packs 100 texts $5 and 100 minutes $29; prices on `/pricing` only, Home "from $20/mo". `lib/pricing.ts`, `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md` |

| Emails | From hello@bookfront.ca (Resend, free plan: 3,000 a month, 100 a day). To us: "New customer: …" on payment, then again with the build details. To the customer: welcome on payment, "we have your details" after the form (only to the address that paid). A third email, "New Bookfront sign-up: …", comes from n8n through a Gmail account, so it shows that Gmail address as the sender; it duplicates ours |
| Sign-up records | Email, Google Sheet "Bookfront sign-ups" (n8n), table `signups` |
| Details form | After payment. It now says the customer can email the details or book a call instead |
| Call list | `/leads` (password `LEADS_PASSWORD`). Weekdays 14:30 UTC, 30 new Calgary businesses, never the same one twice (60 on the list). Each one has three scores out of 100 (their website, likely to want a new website, likely to want the AI receptionist), what to offer, an AI read of its home page (Claude Haiku), its own call script, and a price box beside the script. Guide: `docs/20-leads.md` |
| Analytics | Google Analytics 4 is on (`G-EPWLW6BHQG`), only for visitors who accept analytics, only on bookfront.ca |
| Privacy page | Says information is stored in the United States and names where (EN/FR/ES). The web server is Hostinger in Boston; Supabase is `us-west-2` |
| Phone line (855) 772-2650 | Version 7 is published (Christmas offer conditions). The knowledge base has the two website plans (2026-11-16). **The main prompt still describes one website plan**: a published version cannot be edited, so Harry opens the agent in Retell to start a new draft, then `/root/retell_plans_2026-11-16.py` adds the plans and he publishes |
| Home page videos | One player between the first two tiles (`components/portal/HomeVideos.tsx`): the spoken AI call and the demo sites, cut to stop before the price card (`public/videos/`, about 1 MB each). Muted autoplay when in view, sound button. Palette B remakes (run 13) are in `media/home-videos/renders/` and are not on the player until HQ swaps them |
| Ads | Four vertical videos: `brag-output/`, `brag-output-demos/`, `brag-output-ai/` (silent) and `brag-output-ai-voice/` (the call, spoken, 39 s, with the name question). Each has `share-copy.txt`. **New 2026-11-20:** `brag-output-launch/` launch offer ad (29 s, voice, 1080x1920 + 4:5 feed cut, ADR 0022 prices) with `RUN-THE-ADS.md` (Meta lead-form campaign, $25/day test). Not running yet: Harry sets up Meta Ads Manager |
| Twilio texts | Approved for 10 texts a month. Resubmit only if texts start failing (error 30032 or 30035 in `sms_log`) |
| truagenticai.com Insights | n8n workflow `TruInsightsPub001` (Mondays 9 AM) saves a WordPress draft and emails Harry a link to it; Harry publishes. The duplicate sign-up email from n8n is removed. Backups: `/root/.secrets/n8n-backup-2026-11-16/` |

## 2026-11-20: ADR 0022 LIVE (commit 69a1cbf)

- Whole-dollar prices live after Harry said go live: $500/$50, $1,000/$130, $1,500/$400 ($360 with a website). CHRISTMAS prepaid year $440 / $1,024 / $2,520 / $2,688 / $3,252. Year 2: renew the year up front at 30% off (manual until built). No AI price lock; website lock of 5 years was removed 2026-11-23 (ADR 0023). A note above the Stripe pay button explains the "trial" label and links /refund.
- Stripe live prices made by `/root/stripe_prices_2026-11-20.py /opt/bookfront/.env` (env backup in `/root/.secrets/`). Eight live sessions checked and expired by `/root/verify_2026-11-20.py`: all totals matched, refund link present.
- New: `docs/23-services-credits-alerts.md` (who pays what, what breaks when credit runs out; no automatic alerts today).
- Retell knowledge base draft (`docs/retell-knowledge-base.md`) NOT uploaded: the phone line still quotes ADR 0021 prices until Harry approves.

## 2026-11-18

- Live: the call script says calls may be recorded; Privacy keeps recordings up to 2 years; the site
  credit links to https://bookfront.ca; CHRISTMAS stops at 11:59 pm Alberta on 31 Dec 2026 (commit 82fd1a0).
- Live: new home headline (merged); sign-up, /demos rows, Support, success page and details form in
  EN/FR/ES (`lib/i18n/intake.ts`, `support.ts`, `onboarding.ts`); CHRISTMAS closes after 1,000 paid live
  sign-ups (`signups.record.code`, checkout returns 409 `offer_full`); French demo `/s/paws-pantry-fr`;
  French times shown as "10 h" (commit 03cc9c3).
- Retell: Harry published v9 (animated $9.99); a new draft exists for future changes.

## LIVE since 2026-11-17 night (commit 11b620c): first-month pricing — ADR 0020

- Deployed to bookfront.ca after Harry said go live. Rollback image `bookfront:before-2026-11-17`.
  Live Stripe prices made by `/root/stripe_prices_2026-11-17.py /opt/bookfront/.env` (env backup in
  `/root/.secrets/`); three live checkout sessions checked and expired ($199.99; $83.99 animated with code;
  $309.99 booking + AI with code).
- Animated is now **$9.99/mo, 60% off with CHRISTMAS ($4.00)**: price on the website monthly product.
- Retell: v8 published by Harry; knowledge base swapped to `Bookfront facts and prices 2026-11-17`.
  Draft v9 has the $9.99 animated price (v8 says $4.99, not discounted): Harry publishes v9.

## Details of the 2026-11-17 evening work

- **First-month fee pricing.** Business website $199.99 then $49.99/mo; with online booking $299.99
  then $99.99/mo; AI receptionist $499.99 then $249.99/mo ($224.99 with a website); animated +$4.99/mo
  from month 1. CHRISTMAS 60% off the first-month fee and 12 months. No Stripe trial any more: the first
  invoice is setup + first month, then monthly on the same day. Proven on the test site with four
  checkouts ($199.99, $84.99 animated with code, $120.00, $499.99).
- **7-day no-questions cancellation** replaces "first month free" and the 30-day refund, everywhere:
  sign-up form, Pricing, home tile, Terms, Refund, Offer terms (EN/FR/ES), welcome email, call list
  price box and playbook, support page.
- **Stripe test prices** made by `/root/stripe_prices_2026-11-17.py /opt/bookfront/.env.test` on the same
  products as before (coupon still applies). New env var `STRIPE_PRICE_SETUP_BASIC` ($150). Old prices are
  kept active for existing subscriptions. Backup of the env file in `/root/.secrets/`.
- **Step 2 is wide on laptops** (1240 px): grid on the left, "Your plan" summary on the right with the
  first-month fee, both dates (today and one month later), the code price, the price lock and a dashed
  "Included with your order" bonus box. Rows separated by a rule. AI row has three tiles: AI receptionist,
  Premium AI pack (recommended), Extra minutes pack (information only).
- **Names**: "Business website", "Business website with online booking", "Animated business website";
  "simple" is gone from customer-facing copy. "Your website includes" → "may include".
- **Header**: "About" is now "Contact us", highlighted, with a small blinking "Free 15-min call" above it;
  the separate call link and the footer Contact link are gone. Button: "Start my order" (FR "Commander",
  ES "Hacer mi pedido"). Contact page has the vision and the Tru Agentic AI section with a link.
- **/demos**: 1120 px wide, one row per plan (demo on the left, what it means on the right), animated
  demos three across. Paws & Pantry and Stillwater have illustrated heroes (`public/portal/*.svg`) that
  are also their thumbnails.
- Call list drop-downs readable (dark list, light text). Home video has a full-screen button.
- **Phone agent**: draft version 8 has the new prices and the 7-day rule (Harry publishes at go-live).
  The knowledge base is shared with the live agent, so it changes at go-live:
  `python3 /root/retell_firstmonth_2026-11-17.py --kb-only` (text in `/root/retell-kb-2026-11-17.md`).
- VoIP.ms plan for Stillwater texts: `docs/21-voipms-sms-plan.md`.

## Changed on 2026-11-17 (test site only, not on bookfront.ca yet)

- **Sign-up step 2 is a plan grid** (ADR 0019): Website / Website with booking / AI receptionist rows,
  plain tile left, upgrade right, "Demo" and "What's included" under each tile.
- **Animated design upgrade:** +$4.99/mo flat on either website plan (`addons: ["animated"]`).
  Stripe **test** price `price_1Ucp0tKIALrFelw6tZGcXikA` (product `prod_Ve7FrQegf3O4lJ`) is in
  `.env.test`. **Live price not created yet:** at go-live run
  `python3 /root/stripe_animated_price.py /opt/bookfront/.env` on the server first, or checkout
  fails for anyone who ticks the animated tile.
- **Two new demos in the simple look:** `/s/paws-pantry` (pet shop, no booking) and `/s/stillwater`
  (massage studio, with booking). `/demos` now has three groups: Simple, Animated (+$4.99), and
  booking texts / AI receptionist.
- **Supabase advisor fixed:** tables `leads` and `call_log` (old, empty, unused) had row-level
  security off. RLS is now on in the live database (migration `0005_rls_old_leads.sql`), and the
  public key reads nothing from them.
- Next.js 16.4.2 has a moderate advisory (GHSA-mfr8-8qww-v76h, `use cache` with
  `unstable_cache`). We use neither. The local `next build` now refuses to run because of it; the
  Docker build on the server still works. Patch to 16.4.6 when convenient.

## Decisions in force

- **Customers have no login.** Stripe emails receipts; customers email hello@bookfront.ca or use `/support`.
- **Pricing and refunds:** ADR 0015, 0016, 0017. CHRISTMAS = 60% off everything, monthly fees for 12 months, first 1,000 businesses or 31 Dec 2026.
- **Price lock: removed 2026-11-23 (ADR 0023).** No lock on any plan; year 1 60% off, year 2 30% off, then regular. No minimum term.
- **Terms (2026-11-16):** our footer credit and the right to show a customer's site as our work (with an opt-out), content rights, failed payments, changes to the Terms. Not yet read by a lawyer.
- **Details form stays after payment**, with "email us or book a call" as the other way.
- **Lawyer review waits** until there are paying customers (Harry, 2026-11-15). Harry has read and accepted the refund policy and offer terms (the 5-year price lock was removed 2026-11-23; the changed Terms wording has not been lawyer-read).
- **Time zone:** `America/Edmonton` in our code; the Retell agent uses `America/Regina`.

## Known risks

- **GST**: nothing charges GST now. The site says "before GST". Harry asks the accountant when to register; then Stripe Tax or a tax rate goes on.
- The first ad (`brag-output/`) shows "English · French · Spanish" and the first three ads end on a price card. Only cut versions are on the website. New versions are a later task (Harry, 2026-11-16).
- Open question from Harry: replace "first month free, then a 30-day refund on the first paid month" with one plain money-back guarantee. Lead's advice is in the 2026-11-16 summary; nothing changed yet.
- Three websites on the call list cannot be read from our server (robot protection, or the site refuses our server's address). They show "could not be checked".
- Traefik keeps an access log on the server (visitor address, page, time) for every site it serves. Nothing reads it; it has no clean-up schedule.
- Rate limits are in memory (fine for one container). They trust Traefik's forwarded address; revisit when DNS moves to Cloudflare.
- The call list downloads websites that Google lists. It refuses private addresses but follows redirects; the result is only shown to us.
- The code CHRISTMAS has no end date or counter in code (WEB-030).
- Google's terms: listing details in `call_list` should be refreshed or removed after 30 days if unused (first rows: 2026-12-14).
- French and Spanish are missing for the demo shop, `/support`, onboarding and `/leads`.
- The voiced ad says "a confirmation text is on its way". Texts for a shop's own clients are not built.

## Where to look

Harry's to-do list: `../YOUR_STEPS.md` · Next session: `docs/14-next-steps.md` · Board: `docs/BOARD.md`
· Product pages in Notion (Bookfront, Leads dashboard, Yield Scanner, Tru Agentic AI) · Server secrets backups: `/root/.secrets/` on the VPS
