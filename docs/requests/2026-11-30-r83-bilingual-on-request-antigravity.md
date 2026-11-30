# Run 83 (Antigravity): "Bilingual" is no longer a free bonus — "available on request" everywhere
- From: owner via Telegram 2026-11-30 22:07 (msg 879)
- Agent: frontend-dev (copy change, EN/FR/ES together)

Owner's words: "We have to make another amendment to the website: do not offer bilingual for free. We can say bilingual or multi-language is available on request. When we did the market research around the Calgary area, we did not find any business having a multilingual website. I wonder if they even have French customers. Remove that as a bonus and make sure it's consistent throughout the website." Also: "Are we going to change the demo URL from /northline to /northline-film now and discard /northline? I would rather keep it for now. Maybe add both in the /demos."

## Do
1. Find every place the site offers a bilingual / second-language website as free, a bonus or included: `grep -rni "bilingu\|biling\|second language\|two languages\|deux langues\|dos idiomas\|bonus"` across `lib/i18n/*` (intake, pages, what-you-get, portal…), `lib/pricing.ts`, `components/*` (IntakeForm, ServicesView, order tiles, pricing tables), `app/*`, the `/leads` call script and pricing table, FAQ, terms/refund text if they mention it, structured data / metadata, and the AI-receptionist knowledge base copy in the repo if any.
2. Replace with one consistent line: **"Bilingual or multi-language website: available on request"** (FR: « Site bilingue ou multilingue : sur demande » · ES: « Sitio bilingüe o multilingüe: a pedido »). No price shown. Remove the 🎁 bonus badges and "added for free" wording. In the intake/order form, keep a simple optional "I'd like another language" checkbox or note field that says "on request — we'll quote it" (no automatic free add-on). Don't change prices or anything else.
3. Bookfront's OWN site stays EN/FR/ES (that's our site, not the client offer). Demo shops keep their languages.
4. `/demos`: make sure BOTH `/s/northline` (original) and `/s/northline-film` (Scroll Film) are listed as separate cards; `/s/northline` stays unchanged.
5. Update tests/snapshots that assert the old wording.

## Done means
`npm run lint`, `npm run typecheck`, `npm test` pass (paste counts); a final `grep` showing no remaining "free bilingual"/"bonus" language in EN/FR/ES. Update `docs/STATUS.md`, `docs/BOARD.md` (card WEB-100 in Review) and the Result below. HQ deploys to TEST after review.

## Result
- **Copy & UI updated across EN / FR / ES** to **"Bilingual or multi-language website: available on request"** (FR: « Site bilingue ou multilingue : sur demande » · ES: « Sitio bilingüe o multilingüe: a pedido »), with no price shown and all 🎁 bonus badges / "added for free" / "two languages" wording removed:
  - `lib/i18n/pages.ts`, `components/portal/HomeView.tsx`, `components/portal/ServicesView.tsx`, `app/globals.css`: removed the Home "Bilingual website, free" chip, removed the `/services` `Bonus` corner ribbon (`.portal-bonus`), updated `/services` tile & not-included list, and updated `/pricing` plan points & Optional extras row ("Quoted", no price).
  - `lib/i18n/what-you-get.ts`, `lib/i18n/legal.ts` (Terms EN/FR/ES), `lib/seo.ts` (`/services` meta description): updated to 1 included language + bilingual/multi-language available on request (quoted before work begins).
  - `components/intake/IntakeForm.tsx`, `lib/i18n/intake.ts`: removed 🎁 and the free bilingual line from `PlanSummary` (renamed `.cfg-bonus` → `.cfg-included`); added an optional **"I'd like another language"** checkbox + expandable language note input on Step 1 ("available on request — we'll quote it", no automatic free add-on, zero price change, appended to checkout notes and shown on Step 3 review).
  - `components/onboarding/OnboardingForm.tsx`, `lib/i18n/onboarding.ts`: updated language picker copy to 1 included language + on-request quote note whenever 2+ languages are picked.
  - `lib/pricing.ts`, `lib/checkout.ts`, `app/api/checkout/route.ts`: set `EXTRAS.includedLanguages = 1` and kept `MAX_REQUESTED_LANGUAGES = 4` in `/api/checkout` validation so multi-language requests remain valid.
  - `components/leads/LeadsView.tsx`, `docs/guides/calls/01-how-bookfront-works.md`, `docs/guides/calls/03-common-questions.md`, `docs/retell-publish-2026-11-25.md`: updated `/leads` PriceBox ("Free with it" → "Good to know", on-request line), wife's call guides, and unpublished Retell knowledge base draft.
- **Unchanged by design:** Bookfront's own EN/FR/ES site, all demo-shop languages, all plan/extra prices, and the CHRISTMAS +100 AI bonus minutes.
- **`/demos`:** Confirmed both `/s/northline` (original, unchanged) and `/s/northline-film` (Scroll Film) are listed as separate cards in EN/FR/ES (`lib/i18n/portal.ts`, `components/portal/DemosView.tsx`).
- **Tests updated:** `tests/unit/checkout-route.test.ts` (5-language rejection check) and `lib/i18n/copy-consistency.test.ts` (+10 regression tests verifying EN/FR/ES canonical line, 0 free-bilingual/🎁 wording, no price shown, `includedLanguages === 1`, and both `/s/northline` & `/s/northline-film` on `/demos`).
- **Checks:**
  - `npm run lint`: 0 errors, 0 warnings
  - `npm run typecheck`: clean (`next typegen && tsc --noEmit`)
  - `npm test`: **785 passed (76 files)** (+10 new)
  - `npm run build`: green (72 routes + Proxy)
  - Final `git grep` across `app/`, `components/`, `lib/`, and call/Retell docs: **0 remaining** free-bilingual / 🎁 / bilingual-bonus matches outside the negative assertions in `lib/i18n/copy-consistency.test.ts` (all remaining `bonus` hits are strictly the CHRISTMAS +100 AI minutes).
- **What's left:** Card `WEB-100` is in Review (`docs/BOARD.md`); HQ reviews and deploys to TEST (and republishes Retell draft / Notion call guides when ready).

HQ review (2026-11-30): **PASS**. HQ grep: 0 free-bilingual/🎁 left in EN/FR/ES (remaining 'bonus' = CHRISTMAS AI minutes only). Re-ran lint/typecheck/785 tests. On TEST: smoke 16 passed, /services shows 'available on request'. Live Retell knowledge base may still mention bilingual — owner paste needed (HQ to send).

LIVE 2026-11-30 16:24 (owner 'Approved live', Tg 892): commit a421c76, tag deploy-live-20261130-1624, backup /opt/bookfront.bak-live-20261130-1624 + image bookfront:before-20261130-1624, smoke 16 passed. Rollback: docker tag bookfront:before-20261130-1624 bookfront:latest && cd /opt/bookfront && docker compose up -d --no-build
