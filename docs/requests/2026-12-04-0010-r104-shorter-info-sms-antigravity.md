# r104 Shorter, easier-to-read info texts (all 12: EN/FR/ES × website / booking / AI / all)
- From: owner via Telegram, 2026-12-03 23:34 UTC (Tg 1282). Card: WEB-123. Builds on r103 (clean split with (1/N) labels, HQ PASS, not yet live) — ship together.
## Owner's words
"Let's make it three, not just because it's cheaper, but because it's easier to read. We don't want it too long. Trim the text messages, all versions. Remember we have different versions: website-only client, website plus booking system, and the last one is AI receptionist. Let's look at all the SMS wordings and make them easier to read."
## Targets (after r103 splitting, labels included)
- Single-interest texts (website, booking, AI): **2 texts** max.
- "All services": **3 texts** max. Owner-approved start for EN "all" (option B): "Hi, it's Kimmi from Bookfront. We build custom websites, online booking with text confirmations, and an AI receptionist that answers and books calls 24x7."
- Short sentences, one idea each, plain words; each text should read well on its own.
## Must keep (facts from `lib/pricing.ts`, never invent)
Caller name + Bookfront · what that plan does · the right price "from" line for that plan · Christmas codes CHRISTMAS50 (50% off monthly, cancel anytime) / CHRISTMAS60 (60% off, year prepaid), first 100 businesses · 7-day full refund · bookfront.ca/pricing (+ /demos where it fits) · 403-713-1007 · "Reply STOP to opt out" (FR/ES equivalents) whole in the last text. Plain GSM-7 characters only (no accents/curly quotes — keep the existing ASCII rule). FR = Canadian French, ES = Latin American Spanish.
## Deliver
Update the 12 templates in `lib/leads/text-info.ts` + tests (each template's part count meets the target; STOP last; GSM-7 only). Put all 12 final texts, split exactly as sent with (k/N), in the `## Result` so HQ and the owner can read them. Lint, typecheck, tests, build. No deploy, no real texts. STATUS, WEB-123 to Review.


## Result

### What changed
- `lib/leads/text-info.ts`: Rewrote all 12 EN/FR/ES × (`website`, `booking`, `ai`, `all`) info SMS templates into short, one-idea sentences designed for clean sentence-boundary splitting with `splitInfoText()` (labels included, plain ASCII GSM-7 only, `<= 160` septets per part). Added `bookingMonthlyPrepaid` (`money(PRICING.monthlyLaunch)` = `$52`) and `aiMonthlyPrepaid` (`money(launchPrice(AI_TILE.monthly, 60))` = `$180`) to `InfoTextPrices` / `infoTextPrices()` alongside `websiteMonthlyPrepaid` (`$20`) so every plan shows its own accurate "from" price with zero handwritten dollar amounts. Added `INFO_TEXT_SINGLE_MAX_PARTS = 2`, `INFO_TEXT_ALL_MAX_PARTS = 3`, and `infoTextMaxParts()`. Every template keeps dynamic caller name + Bookfront, plan summary, plan-specific "from" price, `CHRISTMAS60` (60% off year prepaid) + `CHRISTMAS50` (50% off monthly, cancel anytime), first `100` businesses, `7`-day full refund, `bookfront.ca/pricing` (+ `bookfront.ca/demos` on all-services), `403-713-1007`, and localized EN/FR/ES STOP opt-out whole in the last text.
- `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/leads-call-lists.test.ts`: Updated tests to assert exact r104 part counts (`2` for all 9 single-interest templates, `3` for all 3 "all" templates), owner-approved Option B start for EN "all", accurate per-plan "from" prices (`$20` / `$52` / `$180`), plain ASCII GSM-7 `<= 160` per part, and STOP whole in the last part only.

### All 12 final texts (exact split as sent with `(k/N)`, default caller `Kimmi`)

#### 1. Website only — EN (`2 texts`, 287 GSM-7 chars)
- `[140/160]` `(1/2) Hi, it's Kimmi from Bookfront. Custom website for your business, from $20/mo. Christmas deal, first 100 businesses. 7-day full refund.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% off year prepaid. CHRISTMAS50: 50% off monthly, cancel anytime. Pricing: bookfront.ca/pricing Call 403-713-1007. Reply STOP to opt out.`

#### 2. Website only — FR (`2 texts`, 292 GSM-7 chars)
- `[145/160]` `(1/2) Bonjour, c'est Kimmi de Bookfront. Site web sur mesure des $20/mois. Offre de Noel, 100 premieres entreprises. Remboursement total 7 jours.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% rabais, an prepaye. CHRISTMAS50: 50% mensuel, annulez en tout temps. bookfront.ca/pricing Tel 403-713-1007. Repondez STOP pour arreter.`

#### 3. Website only — ES (`2 texts`, 282 GSM-7 chars)
- `[135/160]` `(1/2) Hola, soy Kimmi de Bookfront. Sitio web a medida desde $20/mes. Oferta de Navidad, primeros 100 negocios. Reembolso total 7 dias.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% menos, pago anual. CHRISTMAS50: 50% mensual, cancele cuando quiera. bookfront.ca/pricing Tel 403-713-1007. Responda STOP para cancelar.`

#### 4. Website + Booking — EN (`2 texts`, 300 GSM-7 chars)
- `[153/160]` `(1/2) Hi, it's Kimmi from Bookfront. Custom website, online booking & text confirmations from $52/mo. Christmas: first 100 businesses. 7-day full refund.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% off year prepaid. CHRISTMAS50: 50% off monthly, cancel anytime. Pricing: bookfront.ca/pricing Call 403-713-1007. Reply STOP to opt out.`

#### 5. Website + Booking — FR (`2 texts`, 298 GSM-7 chars)
- `[151/160]` `(1/2) Bonjour, c'est Kimmi de Bookfront. Site web, reservation en ligne et textos des $52/mois. 100 premieres entreprises. Remboursement total 7 jours.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% rabais, an prepaye. CHRISTMAS50: 50% mensuel, annulez en tout temps. bookfront.ca/pricing Tel 403-713-1007. Repondez STOP pour arreter.`

#### 6. Website + Booking — ES (`2 texts`, 298 GSM-7 chars)
- `[151/160]` `(1/2) Hola, soy Kimmi de Bookfront. Sitio web, reservas en linea y textos de confirmacion desde $52/mes. Primeros 100 negocios. Reembolso total 7 dias.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% menos, pago anual. CHRISTMAS50: 50% mensual, cancele cuando quiera. bookfront.ca/pricing Tel 403-713-1007. Responda STOP para cancelar.`

#### 7. AI Receptionist — EN (`2 texts`, 300 GSM-7 chars)
- `[153/160]` `(1/2) Hi, it's Kimmi from Bookfront. AI receptionist that answers and books calls 24x7, from $180/mo. Christmas: first 100 businesses. 7-day full refund.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% off year prepaid. CHRISTMAS50: 50% off monthly, cancel anytime. Pricing: bookfront.ca/pricing Call 403-713-1007. Reply STOP to opt out.`

#### 8. AI Receptionist — FR (`2 texts`, 300 GSM-7 chars)
- `[153/160]` `(1/2) Bonjour, c'est Kimmi de Bookfront. Receptionniste IA: repond et reserve 24x7 des $180/mois. 100 premieres entreprises. Remboursement total 7 jours.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% rabais, an prepaye. CHRISTMAS50: 50% mensuel, annulez en tout temps. bookfront.ca/pricing Tel 403-713-1007. Repondez STOP pour arreter.`

#### 9. AI Receptionist — ES (`2 texts`, 299 GSM-7 chars)
- `[152/160]` `(1/2) Hola, soy Kimmi de Bookfront. Recepcionista IA que contesta y agenda llamadas 24x7, desde $180/mes. Primeros 100 negocios. Reembolso total 7 dias.`
- `[158/160]` `(2/2) CHRISTMAS60: 60% menos, pago anual. CHRISTMAS50: 50% mensual, cancele cuando quiera. bookfront.ca/pricing Tel 403-713-1007. Responda STOP para cancelar.`

#### 10. All services — EN (`3 texts`, 412 GSM-7 chars)
- `[160/160]` `(1/3) Hi, it's Kimmi from Bookfront. We build custom websites, online booking with text confirmations, and an AI receptionist that answers and books calls 24x7.`
- `[146/160]` `(2/3) Christmas deal, first 100 businesses: websites from $20/mo. CHRISTMAS60: 60% off year prepaid. CHRISTMAS50: 50% off monthly, cancel anytime.`
- `[122/160]` `(3/3) 7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.`

#### 11. All services — FR (`3 texts`, 430 GSM-7 chars)
- `[144/160]` `(1/3) Bonjour, c'est Kimmi de Bookfront. Sites web sur mesure, reservation en ligne avec textos et receptionniste IA qui repond et reserve 24x7.`
- `[157/160]` `(2/3) Offre de Noel, 100 premieres entreprises: sites des $20/mois. CHRISTMAS60: 60% de rabais (an prepaye). CHRISTMAS50: 50% mensuel, annulez en tout temps.`
- `[145/160]` `(3/3) Remboursement complet 7 jours. Tarifs: bookfront.ca/pricing Demos: bookfront.ca/demos Tel 403-713-1007. Repondez STOP pour vous desabonner.`

#### 12. All services — ES (`3 texts`, 422 GSM-7 chars)
- `[149/160]` `(1/3) Hola, soy Kimmi de Bookfront. Creamos sitios web a medida, reservas en linea con textos y recepcionista IA que contesta y agenda llamadas 24x7.`
- `[155/160]` `(2/3) Oferta de Navidad, primeros 100 negocios: sitios desde $20/mes. CHRISTMAS60: 60% menos (pago anual). CHRISTMAS50: 50% mensual, cancele cuando quiera.`
- `[134/160]` `(3/3) Reembolso total 7 dias. Precios: bookfront.ca/pricing Demos: bookfront.ca/demos Llame 403-713-1007. Responda STOP para cancelar.`

### How it was checked
- `npm run lint` — 0 errors, 0 warnings
- `npx tsc --noEmit` — clean
- `npm test` — **945 passed (91 files)**
- `npm run build` — green (83 static pages + Proxy)
- No deploy, no real SMS sent, no DB migration needed.

### What's left
- `WEB-123` moved to **Review** in `docs/BOARD.md` and logged in `docs/STATUS.md`. Ready for HQ and owner review of the 12 final texts; ship together with `WEB-122` only with owner OK.
