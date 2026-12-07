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
- [ ] 1. Plan: map demo 3 pages/components to the real site's pages; list what moves, what stays; write it under `## Plan` here. No code yet.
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
