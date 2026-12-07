# r110 New look: carry the demo 3 design into the real site (antigravity)
- From: owner via terminal, 2026-12-07 ~17:00 UTC: "both for now" → the true-AI wording went live, and the chosen redesign (demo 3, "After hours", with demo 4's shorter offer wording) now goes into the real site. Owner chose demo 3 on 6 Dec ("ended up liking demo number 3 a lot. So let's go ahead and build that").
- **Languages (owner, 7 Dec): English and French together. Spanish is NOT part of this job** (a separate low-priority card later). Where the Spanish text would break, keep the existing Spanish text as it is.
- Source of the design: `../BookfrontRedesign/demo3/` (Next.js, static). Its final state is described in `../BookfrontRedesign/docs/requests/2026-12-06-2215-r3-demo3-final-build-antigravity.md` (both Result sections). Live preview: https://demo3.truagenticai.com
- Deploy target: **the test site only** (bookfront-test.truagenticai.com), and HQ does that deploy. Nothing goes to bookfront.ca without the owner's "release".

## What to carry over
1. The look: colours, type, spacing, header, footer, offer banner (demo 4's shorter wording, long on desktop, short on phone), section styles, motion, the adaptive cursor light (light glow on dark, soft shadow on light; off on touch and reduced motion), and the three characters (Sol, Pip, Hoot) with their idle motion.
2. The content changes from demo 3: squirrels.ai items (When it helps, Three steps, Not included line, confirmation sample, AI disclosure), Qwen items (7-day refund + 5–10 day line under the main button, AI disclosure band), the order page with one collapsed "Add-ons" section.
3. Keep everything the real site does: checkout and Stripe, booking, leads, admin, the tenant shop pages, privacy/terms/refund, SEO, analytics consent, the true-AI wording (WEB-125, D-025: no "never miss", "every call", "always on", "24x7"). **Do not change prices, plans or what is included.**
4. Shop demos (`/s/...`, demo-shop): apply the new offer banner there too (the owner noticed the old banner on the Paws & Pantry demo).
5. All new or changed customer text in EN and FR (`lib/i18n/**`).

## Steps (tick each when done; a later run resumes from the first unticked step)
- [x] 1. Plan: map demo 3 pages/components to the real site's pages; list what moves, what stays; write it under `## Plan` here. No code yet.
- [ ] 2. Design tokens + fonts + global styles (header, footer, banner).
- [ ] 3. Home page.
- [ ] 4. AI receptionist page + pricing/plans pages.
- [ ] 5. Order/checkout page: collapsed Add-ons (no price or logic changes).
- [ ] 6. Characters + cursor light + motion (respect reduced motion).
- [ ] 7. Shop demos banner; other marketing pages (about, services, what-you-get, support…).
- [ ] 8. French for every changed text.
- [ ] 9. Checks: lint, typecheck, unit tests, build, e2e smoke; screenshots at 380 px and 1440 px of home, AI page, order page, one shop demo. Write `## Result` before anything long.

## Rules
- Work in this repo only (copy from BookfrontRedesign, don't edit it). Small commits, one step at a time. No new paid tools or services. No live deploy.
- Lead as a team: an implementer and a separate reviewer who compares each page with demo3.truagenticai.com and checks checkout/booking still work.
- If quota may run out, write a short `## Result` line per finished step first.

## Report back
`## Result`: per step what changed, anything not carried over and why, checks, screenshot paths.


## Plan (step 1, 7 Dec, Antigravity)

**Where the new look applies.** Every page that already goes through `components/portal/PortalShell.tsx`
(home, services, AI, pricing, pricing/details, demos, about, support, what-you-get, request, onboarding,
clients, messaging, legal pages via `LegalDoc`) plus the Bookfront chrome above shop demos
(`components/site/DemoPortalTop.tsx`, used by `/s/<demo>` and `/demo-shop`). Tenant shop sites
(`/s/...` templates, `/book/...`, `/m/...`, theme-* styles) keep their own look; only the Bookfront offer
bar + header above *demo* shops change. Admin and leads screens are not touched.

**How it is built (low risk).**
- All new styles live in new files `app/styles/after-hours/*.css`, imported once from `app/globals.css`,
  and every rule is scoped under a new `.ah` class put on the PortalShell / DemoPortalTop root. Nothing
  in the tenant-site CSS changes. Old `portal-*` / `home-*` rules stay until the pages no longer use them.
- Fonts: demo 3's Bricolage Grotesque (variable) + IBM Plex Mono woff2 files (SIL OFL) copied into
  `app/fonts/` and loaded with `next/font/local` as `--font-ah-sans` / `--font-ah-mono`. No new npm
  dependency. Unbounded/Onest stay for tenant templates.
- Prices, plan names, codes, caps and dates always come from this repo's `lib/pricing.ts`. demo 3's own
  `lib/pricing.ts`, `lib/order.ts`, `lib/draft.ts`, `lib/addons.ts` are **not** copied.
- Text: all customer text stays in `lib/i18n/**` (EN + FR). Changed existing keys: EN + FR updated, ES left
  as it is. New keys: EN + FR written; ES gets the English text for now and is listed for `WEB-135`.

| demo 3 | real site | what happens |
|---|---|---|
| `app/globals.css` tokens (night/paper/amber, 6 type sizes, gutter, easing), `.band`, `.day`, `.night`, `.amberband`, `.wrap`, `.grid12`, buttons, `.fold` | `app/globals.css` (glass theme) | Tokens + section styles copied into `after-hours/base.css` under `.ah`. |
| `Header.tsx`, `NavDrops.tsx`, `MobileMenu.tsx`, `Mark.tsx`, `useScrolled.ts` | `PortalNav.tsx` | PortalNav re-skinned to demo 3's header (mark, two drop-downs, full-screen phone menu). Groups map to real pages: **Plans** = Pricing, AI receptionist, Services; **How it works** = What you get, Demos, Support; **Contact** = `/about`. Language switch and "Get started" (`/request`) stay. The light/dark ThemeSwitch is dropped from the marketing header (demo 3 is one fixed night look with paper bands); the component file stays. |
| `OfferLine.tsx` (demo 4 short wording) | `OfferBar.tsx` (also in DemoPortalTop) | OfferBar re-skinned to demo 3's slim amber line with demo 4's wording: desktop "CHRISTMAS50: 50% off setup and 12 months, to Dec 31 or the first 100 businesses. See codes", phone "Christmas: 50% off with a code. See terms" (all values from `lib/pricing.ts`, EN + FR). Still hidden after the offer end (`christmasPromoVisible`). Because DemoPortalTop uses OfferBar, shop demos get it too (item 4). |
| `Footer.tsx` + Hoot peeker + AI-disclosure line | `PortalFooter.tsx` | Re-skinned; keeps all real links (support, privacy, terms, what-you-get, refund, offer, messaging, Stripe portal), operator line, mailing address, Canada line. Adds the AI-disclosure line and the "drafts written with AI tools, reviewed by a person" note (EN + FR). |
| `CookieBanner.tsx` | `components/legal/ConsentBanner.tsx` | **Stays** (it drives analytics consent); only restyled to match. |
| `app/page.tsx` (hero, plans "Pick your window", showcase, three steps, amber close; Qwen: 7-day refund + 5–10 day line under main button, AI disclosure band, text/confirmation sample) | `HomeView.tsx` | Rebuilt in demo 3's section order using real copy and real data (`PlanPrices`, demos, `HomeVideos` kept if they fit the showcase band). Main button still goes to `/request`. "Websites from $20/mo" rule kept. |
| `app/ai-receptionist/page.tsx` (squirrels: When it helps, Three steps, Not included line, confirmation sample, AI disclosure; folds for FAQ etc.) | `AIReceptionistView.tsx` | Rebuilt in demo 3's layout; all true-AI wording (D-025/WEB-125: hours you choose, 2 calls at once from `lib/pricing.ts`) kept; banned phrases test still passes. |
| `app/pricing/page.tsx` (plan cards, `#codes` day band, folds) | `PricingView.tsx`, `PricingTable.tsx`, `PricingDetailsView.tsx` | Re-skinned; table data and every number unchanged. `#codes` anchor added for the banner link. |
| `components/order/StepPlan.tsx` collapsed "Add-ons (n): …" fold | `components/intake/IntakeForm.tsx` `cfg-addons` section on `/request` | The add-ons section becomes one `<details>` "Add-ons" (closed by default, summary shows count + names), packs/seat notes moved inside. **No price, state or checkout logic change.** demo 3's 3-step `/order` flow and `/build` configurator are **not** carried (the real `/request` form + Stripe checkout stay). |
| `Characters.tsx`, `Peeker.tsx` (Sol, Pip, Hoot) + `.ch-*` CSS | new `components/after-hours/` | Copied; Sol on the home plans band, Pip on the showcase band, Hoot in the footer. aria-hidden, no clicks, still with reduced motion. |
| `Lamp.tsx`, `Motion.tsx`, `lib/motion/{pointer,reveal,lean,math}.ts` | new `components/after-hours/`, `lib/motion/` | Copied: cursor light (light glow on dark, soft shadow on `.day`), reveal and lean. Off on touch (`pointer: coarse`) and reduced motion. Existing `motion` package stays for tenant scenes. |
| `app/demos/page.tsx`, `ShopImage.tsx`, `public/shops/*.webp` | `DemosView.tsx` | Re-skinned with real demo list; shop images copied only if the real page has no better ones. |
| `app/contact/page.tsx` | `AboutView.tsx` (`/about`) | Re-skinned; real contact details and booking link kept. |
| `app/how-it-works/page.tsx` | `JourneyTimeline` (home) + `WhatYouGetView` | Not a new page (scope guard); its look is used on what-you-get. |
| `app/not-found.tsx` | none | Not carried (no 404 page today; parking lot). |
| `BackToTop`, `HashOpener`, `SampleCall`, `Stepper`, `Configurator` | — | `SampleCall` used on AI page if it fits; `HashOpener` (opens a fold from `#hash`) copied; the rest not carried. |

**Stays exactly as it is:** checkout + Stripe (`/request`, `lib/checkout.ts`, `app/api/**`), booking
(`/book`, `/m`, `components/booking/**`), leads, admin, tenant templates, legal text, SEO (`lib/seo.ts`,
JSON-LD, sitemap), analytics consent, prices/plans/inclusions.

**Team.** Each step: one implementer subagent, then a separate reviewer subagent that compares with
demo 3 (code + `../BookfrontRedesign/demo3/shots/`) and runs the checkout/booking tests.
