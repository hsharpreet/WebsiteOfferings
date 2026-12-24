# Promo wording leftovers after the 50NY2027 / 60NY2027 rename
- From: HQ consistency check, 2026-12-23 ~21:10 MT (follow-up to `docs/requests/2026-12-23-1410-promo-rename-50ny2027.md`)
- Owner asked that every lead-facing text uses the same wording: outreach emails, the call script in the leads dashboard, text messages and the sales docs.
- Target wording: codes **50NY2027** (50% off setup + first 12 monthly payments, cancel anytime) and **60NY2027** (60% off setup + 12 prepaid months). Offer name "New Year offer" (FR "Offre du Nouvel An", ES "Oferta de Año Nuevo"). Ends **31 January 2027**, or the first 100 businesses. Old codes CHRISTMAS50 / CHRISTMAS60 / CHRISTMAS still work quietly until then.
- Banned in any copy: 24/7, day or night, always on, every call, never miss, guarantee, unlimited.

## What is already right (no change needed)
- `lib/leads/offer.ts` (call brief + Prices box), `lib/leads/playbook.ts` (Playbook tab), `components/leads/LeadsView.tsx` (price table) all read `PROMO_CODES`, so they show 50NY2027 / 60NY2027.
- `lib/leads/text-info.ts` (sales SMS): codes come from `PROMO_CODES`, end date from `EXTRAS.promoEnds` ("31 January 2027"); FR/ES say "Offre du Nouvel An" / "Oferta de Ano Nuevo".
- `lib/leads/info-email.ts` + `lib/leads/lead-email-template.ts` (lead info email): the default wording names no code, no offer and no date. The prices line only links to /pricing.
- `lib/customer-emails.ts`: code label comes from the order (old orders keep their stored CHRISTMAS50/60 label, which is correct).

## Leftovers in code (old wording a customer or lead can see)

| # | Where | Current text | Suggested new text |
|---|---|---|---|
| 1 | `scripts/social/week2-queue.mjs:11` (post `wk2-1221-am-christmas50`, Instagram caption, scheduled 21 Dec) | "CHRISTMAS50 takes 50% off setup and your first 12 monthly payments (from $20/mo, then $40/mo). Prices in CAD, before GST. Ends Dec 31, 2026 or after the first 100 businesses." | Only if the post is reused or edited: "50NY2027 takes 50% off setup and your first 12 monthly payments (from $20/mo, then $40/mo). Prices in CAD, before GST. Ends 31 January 2027 or after the first 100 businesses." Check prices against /pricing first. |
| 2 | `scripts/social/week2-media.mjs:14` (image text for the same post) | pill "CHRISTMAS50"; line "Code CHRISTMAS50. From $20/mo, then $40/mo. Ends Dec 31, 2026 (first 100 businesses)."; slug `wk2-1221-am-christmas50` | pill "50NY2027"; "Code 50NY2027. From $20/mo, then $40/mo. Ends 31 January 2027 (first 100 businesses)." Keep the slug (file name) or rename it together with the image file. |
| 3 | `lib/leads/text-info.ts:661`, `:662`, `:707` (EN sales SMS) | "New Year deal, first N businesses." / "New Year: first N businesses." / "New Year deal, first N businesses: websites from …" | Consistency only (not old wording): "New Year offer, first N businesses." etc., to match the FR "Offre" / ES "Oferta" lines and the site. Only if the SMS part-length tests still pass (GSM-7, segment limits); otherwise keep "deal". |

Internal-only text (never shown to a lead or customer; optional tidy-up):
- `lib/checkout.ts:158` error message "The CHRISTMAS offer ends too soon to open a checkout" (the API returns `offer_ended`, not this text). Suggest "The New Year offer ends too soon to open a checkout".
- `scripts/media/daily-set.mjs:112` error "uses the Christmas offer, which has ended" → "uses the New Year offer, which has ended".

## Leftovers in media assets (outside code and docs; owned by media-producer)
- `media/ads/2026-12-meta-lead/render.mjs:53`, `:59` and the 6 rendered files `a-/b-1080x1080|1350|1920.html` (+ their PNGs): badge "CHRISTMAS50: 50% off until Dec 31"; B adds "Website from $20/mo with CHRISTMAS50 (until Dec 31)". Suggest "50NY2027: 50% off until 31 Jan" and "… with 50NY2027 (until 31 Jan 2027)", re-render, and swap any live Meta ad that still shows the old badge (live ad change needs owner OK).
- `media/print/render.mjs:116-117`, `media/print/clinic-bw.mjs:59` and `media/print/bookfront-{card,half,letter}-christmas.html` (+ PDFs/PNGs): "with CHRISTMAS50, first 12 months, until Dec 31", "Ends Dec 31, 2026". Suggest "with 50NY2027, first 12 months, until 31 Jan 2027" / "Ends 31 January 2027", re-render before the next print run. Flyers already handed out still work (old code is a hidden alias).

## Database
- **The lead email wording editor saves to the database**: table `app_settings`, row `key = 'lead_email_template'`, column `value` (JSON with the nine fields `subjectWebsite`, `subjectAi`, `subjectBoth`, `intro`, `reviewLine`, `generalLine`, `websiteBlock`, `aiBlock`, `closing`), plus `updated_at` / `updated_by`. Read/written by `lib/leads/lead-email-template-store.ts`, edited from HQ Control via `app/api/hq/settings/route.ts`. When the row is missing, null or invalid, the code defaults in `DEFAULT_LEAD_EMAIL_TEMPLATE` (`lib/leads/lead-email-template.ts:33`) are used.
- The code defaults contain no code, offer name or date. **The saved row was not checked** (no database access from this check). If someone typed an offer line into the editor, it may still say CHRISTMAS50 / "Christmas" / "Dec 31".

## Outside the repo
- Retell (Bookfront's own AI receptionist): `docs/retell-bookfront-agent.md` and `docs/retell-knowledge-base.md` are now updated, but the live agent prompt and knowledge base in Retell still have the old text until someone pastes and publishes them.

## Docs already fixed in this check (23 Dec)
`docs/guides/calls/01-how-bookfront-works.md`, `02-call-script.md`, `03-common-questions.md`, `docs/22-call-cheat-sheet.md`, `docs/20-leads.md`, `docs/06-pricing.md` (current-prices section only; history below it left as is), `docs/outreach/2026-12-14-call-followup-email.md` (body offer line; send log left as history), `docs/retell-bookfront-agent.md`, `docs/retell-knowledge-base.md`, `docs/guides/social/daily-posting.md`, `docs/media/daily-queue.md`, `docs/media/DAILY-MEDIA.md`, `docs/media/ad-launch-plan.md`. Historical records (requests, decisions, reports, research, test reports, `docs/review/social-week1.md`, `docs/playbook/LEARNINGS.md`, `docs/retell-publish-2026-11-25.md`) were left as they are.

## Steps
- [ ] 1. Open HQ Control → lead email wording. If it shows "default", nothing to do. If a saved version exists, read all nine fields; replace CHRISTMAS50 → 50NY2027, CHRISTMAS60 / CHRISTMAS → 60NY2027, "Christmas offer" → "New Year offer", "Dec 31" / "December 31" → "31 January 2027". Save (the validator blocks banned words).
- [ ] 2. `lib/leads/text-info.ts`: change "New Year deal" → "New Year offer" on lines 661 and 707 (and "New Year:" on 662 → "New Year offer:" if it fits). Run `npx vitest run lib/leads/text-info.test.ts tests/unit/leads-text-info-route.test.ts`; if a segment-length test fails, revert that line and keep "deal".
- [ ] 3. Optional: update the two internal error messages (`lib/checkout.ts:158`, `scripts/media/daily-set.mjs:112`). Check no test asserts the old message text.
- [ ] 4. Only if the 21 Dec post is reused: update `scripts/social/week2-queue.mjs:11` and `scripts/social/week2-media.mjs:14` with the new code and end date, check prices against /pricing, re-render the image.
- [ ] 5. Media (`[media]` card for media-producer): update `media/ads/2026-12-meta-lead/render.mjs` and `media/print/render.mjs` / `clinic-bw.mjs` to 50NY2027 + 31 January 2027, re-render; ask the owner before replacing any live Meta ad.
- [ ] 6. Retell: paste the updated prompt (`docs/retell-bookfront-agent.md`) and knowledge base (`docs/retell-knowledge-base.md`) into the Bookfront agent and publish (owner step; external service).
- [ ] 7. Run `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Then `grep -rniE "christmas|dec(ember)? 31" lib/leads components/leads app/api/leads` should show only identifiers and comments.
- [ ] 8. Write `## Result` here.
