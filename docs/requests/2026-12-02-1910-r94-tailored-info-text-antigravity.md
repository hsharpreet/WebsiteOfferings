# Leads: tailored "Text them the info" per interest (Website / Booking / AI / All)
- From: owner via Telegram, 2026-12-02 19:07 UTC (msg 1154)
- Agent: frontend-dev + backend-dev (small)

## Owner's words
"If they're interested only in a website, or a website plus booking system, or an AI receptionist, or all of them, our message could change. It would save us on SMS tokens and keep it to one text, and it would be more directed and tailored."

## Do
Builds on WEB-110 (r90, r92, r92b) and WEB-114 (r93, two codes CHRISTMAS50 / CHRISTMAS60).
1. On each `/leads` card, in "After the call", next to the consent box: a 4-way choice "They want: Website · Website + Booking · AI receptionist · All" (EN/FR/ES), default "All". Show a live preview of the text and its segment count under the choice.
2. `lib/leads/text-info.ts`: `leadInfoMessage(locale, prices, interest)` with interest `website | booking | ai | all`.
   - Single-plan texts: who we are, that plan's regular price, CHRISTMAS50 monthly price (cancel anytime), CHRISTMAS60 one line, demo link, 403-713-1007, Reply STOP. Aim for **1 segment (≤160 GSM-7 chars) in EN**; hard cap 2 segments in every language. Use the shortest demo link from `lib/short-links.ts` if one fits.
   - `all`: the existing ≤4-segment text.
   - All prices from `lib/pricing.ts`; FR/ES plain GSM-7 (no accented letters).
3. `POST /api/leads/text-info` accepts `interest` (validated; default `all`) and records it on the lead's notes line ("Info text sent: website").
4. Tests: every interest × locale stays inside its cap; prices come from constants; invalid interest → 400; default is `all`.
5. Put all 12 texts (4 interests × EN/FR/ES) with character and segment counts in `## Result`.

## Rules
No deploy, no real texts, no migration change if avoidable (notes field is enough). Lint, typecheck, full tests. Update `docs/STATUS.md` and the WEB-110 spec, add `## Result` here.

## Result

### Files changed
- `lib/leads/text-info.ts` — added `InfoTextInterest` (`website | booking | ai | all`, default `all`), `INFO_TEXT_INTERESTS`, `INFO_TEXT_SINGLE_MAX_SEGMENTS = 2`, `infoTextMaxSegments()`, `isInfoInterest()`, `infoTextDemoLink()`, client-safe `infoTextSegments()`, regular plan prices in `InfoTextPrices` / `infoTextPrices()` (all from `lib/pricing.ts`), tailored single-plan copy in `leadInfoMessage(locale, prices, interest)`, and `Info text sent: <interest>` in `infoTextNoteLine()`. Note on demo link: `bookfront.ca/demos` (18 chars) is already shorter than a `lib/short-links.ts` `/b/<code>` link (21 chars for a 6-char code) and avoids needing DB migration `0006`, so `infoTextDemoLink()` uses `appBase()` + `/demos`.
- `app/api/leads/text-info/route.ts` — validates `interest` (omitted → `"all"`, invalid → `400 bad_interest` before any DB read or send), enforces per-interest GSM-7 segment cap (`2` single / `4` all), and appends `Info text sent: <interest>` to `lead.notes` (no DB migration change).
- `lib/i18n/leads-list.ts` — added EN/FR/ES copy for `textInterest`, `textInterests` (`website`, `booking`, `ai`, `all`), and `textPreviewMeta`.
- `components/leads/LeadsView.tsx` — added 4-way interest chip selector (`They want: Website · Website + Booking · AI receptionist · All`, default `All`) next to the consent checkbox inside `TextInfoBox`, live preview box showing the exact message text and GSM-7 character/segment count as interest or language changes, and sends `interest` to `POST /api/leads/text-info`.
- `app/globals.css` — added mobile-first styles for `.leads-text-top`, `.leads-text-interest`, `.leads-text-interest-chips`, and `.leads-text-preview` (44 px chip targets, `overflow-wrap: anywhere`, Bookfront light/dark tokens).
- `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/leads-call-lists.test.ts` — added tests covering all 12 interest × locale messages (GSM-7, plain ASCII in FR/ES, EN single-plan 1 segment ≤ 160 chars, single-plan hard cap 2 segments, `all` cap 4 segments, prices from constants), invalid interest → 400, default `all`, notes logging, live preview updates, and EN/FR/ES UI labels.
- `docs/specs/WEB-110-leads-text-info.md`, `docs/BOARD.md`, `docs/STATUS.md` — updated spec, board, and status.

### All 12 texts (4 interests × EN/FR/ES)

| Interest | Locale | Chars | Segments | Encoding | Text |
|---|---|---:|---:|---|---|
| `website` | EN | 152 | 1 | GSM-7 | `Bookfront: Custom Website $500 setup+$50/mo. CHRISTMAS50 $250+$25/mo, cancel anytime. CHRISTMAS60 60% off yr. bookfront.ca/demos 403-713-1007 Reply STOP` |
| `website` | FR | 216 | 2 | GSM-7 | `Bookfront Calgary: Site sur mesure $500 mise en place + $50/mois. CHRISTMAS50: $250+$25/mois (annulez en tout temps). CHRISTMAS60: 60% rabais paye a l'annee. Demos: bookfront.ca/demos Tel 403-713-1007. Repondez STOP.` |
| `website` | ES | 210 | 2 | GSM-7 | `Bookfront Calgary: Sitio a medida $500 configuracion + $50/mes. CHRISTMAS50: $250+$25/mes (cancele cuando quiera). CHRISTMAS60: 60% menos pagado anual. Demos: bookfront.ca/demos Tel 403-713-1007. Responda STOP.` |
| `booking` | EN | 156 | 1 | GSM-7 | `Bookfront: Website+Booking $1,000 setup+$130/mo. CHRISTMAS50 $500+$65/mo, cancel anytime. CHRISTMAS60 60% off yr. bookfront.ca/demos 403-713-1007 Reply STOP` |
| `booking` | FR | 222 | 2 | GSM-7 | `Bookfront Calgary: Site + reservation $1,000 mise en place + $130/mois. CHRISTMAS50: $500+$65/mois (annulez en tout temps). CHRISTMAS60: 60% rabais paye a l'annee. Demos: bookfront.ca/demos Tel 403-713-1007. Repondez STOP.` |
| `booking` | ES | 215 | 2 | GSM-7 | `Bookfront Calgary: Sitio + reservas $1,000 configuracion + $130/mes. CHRISTMAS50: $500+$65/mes (cancele cuando quiera). CHRISTMAS60: 60% menos pagado anual. Demos: bookfront.ca/demos Tel 403-713-1007. Responda STOP.` |
| `ai` | EN | 159 | 1 | GSM-7 | `Bookfront: AI Receptionist $2,000 setup+$450/mo. CHRISTMAS50 $1,000+$225/mo, cancel anytime. CHRISTMAS60 60% off yr. bookfront.ca/demos 403-713-1007 Reply STOP` |
| `ai` | FR | 224 | 2 | GSM-7 | `Bookfront Calgary: Receptionniste IA $2,000 mise en place + $450/mois. CHRISTMAS50: $1,000+$225/mois (annulez en tout temps). CHRISTMAS60: 60% rabais paye a l'annee. Demos: bookfront.ca/demos Tel 403-713-1007. Repondez STOP.` |
| `ai` | ES | 218 | 2 | GSM-7 | `Bookfront Calgary: Recepcionista IA $2,000 configuracion + $450/mes. CHRISTMAS50: $1,000+$225/mes (cancele cuando quiera). CHRISTMAS60: 60% menos pagado anual. Demos: bookfront.ca/demos Tel 403-713-1007. Responda STOP.` |
| `all` | EN | 489 | 4 | GSM-7 | `Harry from Bookfront, Calgary. 1) Custom website: $25/mo + $250 setup. 2) Website with online booking, text confirmations and reminders: $65/mo + $500 setup. 3) AI receptionist that answers calls and books: $225/mo + $1,000 setup. Christmas deal (until 31 December 2026): 50% off monthly with CHRISTMAS50 (cancel anytime), or 60% off with CHRISTMAS60 paid yearly. Live in days. 7-day full refund; setup kept after 7 days. Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.` |
| `all` | FR | 545 | 4 | GSM-7 | `Harry de Bookfront, Calgary. 1) Site sur mesure: $25/mois + $250 mise en place. 2) Site avec reservation en ligne, textos et rappels: $65/mois + $500 mise en place. 3) Receptionniste IA qui repond et reserve: $225/mois + $1,000 mise en place. Noel (jusqu'au 31 decembre 2026): 50% mensuel avec CHRISTMAS50 (annulez en tout temps), ou 60% avec CHRISTMAS60 paye a l'annee. En ligne en quelques jours. Remboursement complet 7 jours; mise en place gardee apres 7 jours. Demos: bookfront.ca/demos Tel 403-713-1007. Repondez STOP pour vous desabonner.` |
| `all` | ES | 528 | 4 | GSM-7 | `Harry de Bookfront, Calgary. 1) Sitio a medida: $25/mes + $250 configuracion. 2) Sitio con reserva en linea, textos y recordatorios: $65/mes + $500 configuracion. 3) Recepcionista IA que contesta y reserva: $225/mes + $1,000 configuracion. Navidad (hasta el 31 de diciembre de 2026): 50% mensual con CHRISTMAS50 (cancele cuando quiera), o 60% con CHRISTMAS60 pagado anual. En linea en unos dias. Reembolso total 7 dias; configuracion guardada tras 7 dias. Demos: bookfront.ca/demos Tel 403-713-1007. Responda STOP para cancelar.` |

### How it was checked
- `npm run lint` — 0 errors, 0 warnings.
- `npx tsc --noEmit` — clean.
- `npm test` — 874 passed (85 files), including all 30 tests across `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, and `tests/unit/leads-call-lists.test.ts` (jsdom UI interaction + live preview + EN/FR/ES).
- `npm run build` — green (81 static pages + Proxy).
- No real texts sent, no deploy, no database migration added.

### What's left
- Review the 12 text drafts above (especially the 1-segment EN single-plan wording).
- Before turning on live texting: apply existing migration `0014_leads_text_consent.sql`, deploy, and set `LEADS_TEXT_INFO_ENABLED=1` once drafts are approved.
