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
