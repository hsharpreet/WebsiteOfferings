# Info text: owner picked wording A (from Kimmi, no price list)
- From: owner via Telegram, 2026-12-02 20:17 UTC (msg 1178: "Text pick A"). Wording from HQ msg 1164, based on owner + wife's notes (msg 1162).
- Agent: backend-dev (small). Run AFTER r96 (same files).

## Owner's wording notes (msg 1162)
"It's not Harry from Bookfront; it's going to be Kimmi ... not to send the pricing, like the 1, 2, 3 option. Rather than options, just say: custom website booking system with text confirmations and AI receptionist that would answer and book calls on your behalf 24-7 ... '24-7' could be numbers with the X in it. No pricing in here. For pricing ... bookfront.ca/pricing ... call this number, reply STOP to opt out ... our exclusive coupons ... website pricing starts from $20 per month ... prepaid yearly ... first 100 customers, it's 60% off ... 50% off and 60% off, 7-day full refund."

## Approved text A (EN, 435 chars, 3 segments)
Hi, it's Kimmi from Bookfront. We build a custom website, online booking with text confirmations, and an AI receptionist that answers and books calls for you 24x7. Christmas deal for the first 100 businesses: CHRISTMAS60 = 60% off, websites from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime. 7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.

## Do
1. `lib/leads/text-info.ts`: the `all` text = text A above. "Kimmi" comes from the caller name field (default Kimmi), not hard-coded; "$20/mo" from `lib/pricing.ts` (CHRISTMAS60 basic monthly); phone, links, end-of-offer from constants. FR and ES translations in the same style, plain GSM-7 (no accented letters), ≤ 4 segments.
2. Single-interest texts (`website`, `booking`, `ai`) in the same A style, no price list: name, that service in one line, the two codes in one line ("from $20/mo" only for website/booking), 7-day full refund, pricing link, phone, STOP. ≤ 2 segments EN, ≤ 2 FR/ES. Keep the 4 interest buttons.
3. Update tests (caller name used, prices from constants, segment caps). Put all 12 texts with counts in `## Result`.

## Rules
No deploy, no real texts. Lint, typecheck, full tests. Update `docs/STATUS.md`, add `## Result` here.


## Result

### What changed
- `lib/leads/text-info.ts` — replaced the old numbered price-list copy with owner-approved wording A across all 4 interests (`website`, `booking`, `ai`, `all`) and 3 locales (`en`, `fr`, `es`, plain ASCII GSM-7 with zero accented letters):
  - Exported `DEFAULT_CALLER_NAME = "Kimmi"` and `infoTextCaller()` (uses the caller name field dynamically, defaults to `"Kimmi"` when blank/missing, folds diacritics to plain ASCII GSM-7, and caps length to 19 chars so every message stays within its segment cap).
  - Added `infoTextPricingLink()` and wired `websiteMonthlyPrepaid` (`PRICING.basicMonthlyLaunch` = `$20`), `promoCap` (`CHRISTMAS_CAP` = `100`), `offPercent`, `prepaidOffPercent`, `monthlyCode`, `prepaidCode`, `cancelDays`, `promoEnds`, `phone`, `pricingLink`, and `link` from constants (zero handwritten dollar amounts).
  - `all` EN matches approved Text A verbatim (435 chars, 3 GSM-7 segments); FR and ES follow the same A style within 4 GSM-7 segments.
  - Single-interest texts (`website`, `booking`, `ai`) follow the same A style with no price list (`from $20/mo` on `website`/`booking` only, omitted on `ai`), 7-day full refund, `bookfront.ca/pricing`, `403-713-1007`, and STOP, all within 2 GSM-7 segments in EN/FR/ES.
- `app/api/leads/text-info/route.ts` — passes `pricingLink()` and `body.caller` into `leadInfoMessage()`.
- `components/leads/LeadsView.tsx` — re-exports `DEFAULT_CALLER_NAME` from `lib/leads/text-info.ts`, keeps all 4 interest buttons, and passes `infoTextPricingLink()` and `callerName` into `leadInfoMessage()` so editing "Your name" updates the live SMS preview immediately.
- `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/leads-call-lists.test.ts` — updated and expanded tests covering exact EN Text A match, dynamic caller name (custom, blank fallback to Kimmi, accent folding), constant-driven prices/codes/cap/phone/links (and zero handwritten `$\d`), absence of price list, `from $20/mo` presence/exclusion rules, and plain ASCII GSM-7 segment caps across all 12 texts.
- `docs/STATUS.md`, `docs/BOARD.md` — recorded Run 97 under `WEB-110`.

### All 12 texts (default caller `Kimmi`, plain ASCII GSM-7)

| Interest | Locale | Chars / Septets | Segments (cap) | Text |
|---|---|---:|---:|---|
| `all` | EN | 435 | 3 (≤ 4) | `Hi, it's Kimmi from Bookfront. We build a custom website, online booking with text confirmations, and an AI receptionist that answers and books calls for you 24x7. Christmas deal for the first 100 businesses: CHRISTMAS60 = 60% off, websites from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime. 7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.` |
| `all` | FR | 502 | 4 (≤ 4) | `Bonjour, c'est Kimmi de Bookfront. Nous creons un site web sur mesure, la reservation en ligne avec textos de confirmation, et une receptionniste IA qui repond et reserve vos appels 24x7. Offre de Noel pour les 100 premieres entreprises: CHRISTMAS60 = 60% de rabais, sites des $20/mois (an prepaye), ou CHRISTMAS50 = 50% de rabais mensuel, annulez en tout temps. Remboursement complet 7 jours. Tarifs: bookfront.ca/pricing Demos: bookfront.ca/demos Tel 403-713-1007. Repondez STOP pour vous desabonner.` |
| `all` | ES | 472 | 4 (≤ 4) | `Hola, soy Kimmi de Bookfront. Creamos un sitio web a medida, reservas en linea con textos de confirmacion y una recepcionista IA que contesta y agenda llamadas por usted 24x7. Oferta de Navidad para los primeros 100 negocios: CHRISTMAS60 = 60% menos, sitios desde $20/mes (pago anual), o CHRISTMAS50 = 50% menos mensual, cancele cuando quiera. Reembolso total 7 dias. Precios: bookfront.ca/pricing Demos: bookfront.ca/demos Llame 403-713-1007. Responda STOP para cancelar.` |
| `website` | EN | 267 | 2 (≤ 2) | `Hi, it's Kimmi from Bookfront. We build a custom website for your business. CHRISTMAS60 = 60% off, from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime. 7-day full refund. Pricing: bookfront.ca/pricing Call 403-713-1007. Reply STOP to opt out.` |
| `website` | FR | 276 | 2 (≤ 2) | `Bonjour, c'est Kimmi de Bookfront. Site web sur mesure pour votre entreprise. CHRISTMAS60 = 60% rabais, des $20/mois (an prepaye), ou CHRISTMAS50 = 50% mensuel, annulez en tout temps. Remboursement complet 7 jours. Tarifs: bookfront.ca/pricing Tel 403-713-1007. Repondez STOP.` |
| `website` | ES | 259 | 2 (≤ 2) | `Hola, soy Kimmi de Bookfront. Sitio web a medida para su negocio. CHRISTMAS60 = 60% menos, desde $20/mes (pago anual), o CHRISTMAS50 = 50% mensual, cancele cuando quiera. Reembolso total 7 dias. Precios: bookfront.ca/pricing Llame 403-713-1007. Responda STOP.` |
| `booking` | EN | 292 | 2 (≤ 2) | `Hi, it's Kimmi from Bookfront. We build a custom website with online booking and text confirmations. CHRISTMAS60 = 60% off, from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime. 7-day full refund. Pricing: bookfront.ca/pricing Call 403-713-1007. Reply STOP to opt out.` |
| `booking` | FR | 291 | 2 (≤ 2) | `Bonjour, c'est Kimmi de Bookfront. Site web, reservation en ligne et textos de confirmation. CHRISTMAS60 = 60% rabais, des $20/mois (an prepaye), ou CHRISTMAS50 = 50% mensuel, annulez en tout temps. Remboursement complet 7 jours. Tarifs: bookfront.ca/pricing Tel 403-713-1007. Repondez STOP.` |
| `booking` | ES | 281 | 2 (≤ 2) | `Hola, soy Kimmi de Bookfront. Sitio web con reservas en linea y textos de confirmacion. CHRISTMAS60 = 60% menos, desde $20/mes (pago anual), o CHRISTMAS50 = 50% mensual, cancele cuando quiera. Reembolso total 7 dias. Precios: bookfront.ca/pricing Llame 403-713-1007. Responda STOP.` |
| `ai` | EN | 280 | 2 (≤ 2) | `Hi, it's Kimmi from Bookfront. We build an AI receptionist that answers and books calls for you 24x7. CHRISTMAS60 = 60% off (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime. 7-day full refund. Pricing: bookfront.ca/pricing Call 403-713-1007. Reply STOP to opt out.` |
| `ai` | FR | 276 | 2 (≤ 2) | `Bonjour, c'est Kimmi de Bookfront. Receptionniste IA qui repond et reserve vos appels 24x7. CHRISTMAS60 = 60% rabais (an prepaye), ou CHRISTMAS50 = 50% mensuel, annulez en tout temps. Remboursement complet 7 jours. Tarifs: bookfront.ca/pricing Tel 403-713-1007. Repondez STOP.` |
| `ai` | ES | 262 | 2 (≤ 2) | `Hola, soy Kimmi de Bookfront. Recepcionista IA que contesta y agenda llamadas 24x7. CHRISTMAS60 = 60% menos (pago anual), o CHRISTMAS50 = 50% mensual, cancele cuando quiera. Reembolso total 7 dias. Precios: bookfront.ca/pricing Llame 403-713-1007. Responda STOP.` |

### How it was checked
- `npm run lint` — 0 errors, 0 warnings.
- `npx tsc --noEmit` — clean.
- `npm test` — **895 passed (87 files)** (up from 892; all 43 leads text-info unit, API route, and UI tests green).

### What's left
- Not deployed, no real texts sent.
- HQ reviews the 12 final texts above, deploys with `WEB-115`/`WEB-116`, and switches `LEADS_TEXT_INFO_ENABLED=1` when ready.
