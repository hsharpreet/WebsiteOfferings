# DeepSeek as the cheap AI for leads + fuller "Text them the info" message
- From: owner via Telegram, 2026-12-02 17:14 UTC (msgs 1123, 1124)
- Agent: backend-dev (small)

## Owner's words
"I believe I already have DeepSeek account and I put $5 in it ... we scrape the businesses, we look at their website, or we have Claude API being used, so I think we may have replaced that with DeepSeek because it's much cheaper. So, let's create a placeholder for that and suggest me the usage."
"What happened to our discussion on sending the SMS to the customer if they are interested in knowing our services? That SMS language need to have almost every single thing, what we offer, what are the pricing, what are the promotions, etc."

## Do
### Part 1: DeepSeek placeholder and provider switch (default stays Claude)
1. `.env.example`: add `DEEPSEEK_API_KEY=` and `LEADS_AI_PROVIDER=` (`claude` | `deepseek`, default `claude`) and `COPY_AI_PROVIDER=` (same) with one-line comments. No real key anywhere in git.
2. `lib/leads/judge.ts` (website scoring of public business pages) and `lib/site/draft-copy.ts` (draft site copy): when the provider is `deepseek` and `DEEPSEEK_API_KEY` is set, call DeepSeek's OpenAI-compatible chat endpoint (`https://api.deepseek.com/chat/completions`, model `deepseek-chat`, JSON output where the code already expects JSON). Otherwise keep the Claude path unchanged. If DeepSeek errors or returns bad JSON, fall back to Claude once and log it.
3. Never send customer or paying-shop personal data to DeepSeek. Leads (public business websites) and draft copy are fine. Say this in a comment at each call site.
4. Small helper `lib/ai/deepseek.ts` (one function, fetch only, no new package) + `getDeepseekBalance()` that calls `GET https://api.deepseek.com/user/balance`. Tests with mocked fetch: provider switch, fallback to Claude, no key means Claude, balance parse.

### Part 2: fuller info text (WEB-110)
5. Rewrite the three drafts in `WEB-110` so the text covers everything: who we are, all three plans with today's prices, the Christmas promotion and end date, live in days, cancel anytime, demo link, our phone 403-713-1007, Reply STOP. Allow up to **4 GSM-7 segments** (612 characters max) instead of 3. Prices come from `lib/pricing.ts` only. EN, FR and ES (no accented letters that force Unicode). HQ's starting draft, adjust numbers to the constants:
   "Harry from Bookfront, Calgary. 1) Custom website: $20/mo + $200 setup. 2) Website with online booking, text confirmations and reminders: $52/mo + $400 setup. 3) AI receptionist that answers calls and books 24/7: $180/mo + $800 setup. Christmas deal: 60% off when the year is paid up front, until Dec 31. Live in days. Cancel anytime, unused time refunded. Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out."
6. Update the length test to ≤ 4 segments. Put the final EN/FR/ES texts in `## Result`.

## Rules
No deploy, no real texts, no real API calls in tests. Lint, typecheck, full tests. Update `docs/STATUS.md`, add `## Result` here.

## Result

*(Added in r92b; r92 completed the implementation and `docs/STATUS.md` / `docs/BOARD.md` updates, and r92b fixed the FR/ES end date localization in `lib/leads/text-info.ts`.)*

Built. Default AI stays Claude. Nothing was switched on, texted, or deployed. Card `WEB-113` is in Review alongside `WEB-110`.

### Files changed (r92)
- `.env.example` — added empty `DEEPSEEK_API_KEY`, `LEADS_AI_PROVIDER`, and `COPY_AI_PROVIDER` with comments (no secrets in git).
- `lib/ai/deepseek.ts`, `lib/ai/deepseek.test.ts` — fetch-only DeepSeek chat helper (`https://api.deepseek.com/chat/completions`, `deepseek-chat`, JSON mode) and `getDeepseekBalance()` (`GET https://api.deepseek.com/user/balance`), plus mocked-fetch unit tests (provider switch, no-key fallback, balance parsing).
- `lib/leads/judge.ts`, `lib/leads/judge.test.ts` — optional DeepSeek provider for scoring public business pages when `LEADS_AI_PROVIDER=deepseek` and `DEEPSEEK_API_KEY` is set, with single fallback to Claude on error or bad JSON; explicit comment restricting usage to public pages only.
- `lib/site/draft-copy.ts`, `lib/site/draft-copy.test.ts`, `scripts/draft-copy.mjs` — optional DeepSeek provider for unreviewed site-copy drafts when `COPY_AI_PROVIDER=deepseek` and `DEEPSEEK_API_KEY` is set, with single fallback to Claude on error or bad JSON; explicit comment prohibiting paying-shop customer or card data.
- `lib/leads/text-info.ts`, `lib/leads/text-info.test.ts`, `app/api/leads/text-info/route.ts`, `tests/unit/leads-text-info-route.test.ts` — expanded the sales info text (`WEB-110`) to all three plans at CHRISTMAS year-up-front prices from `lib/pricing.ts`, promo end date, live in days, cancel anytime, demo link, `403-713-1007`, and `STOP`, raised cap to 4 GSM-7 segments (612 septets). *(r92b added `formatPromoEnds` so FR/ES print localized GSM-7 dates instead of `"31 December 2026"`.)*
- `docs/23-services-credits-alerts.md`, `docs/playbook/DELIVERY.md`, `docs/specs/WEB-110-leads-text-info.md`, `docs/BOARD.md`, `docs/STATUS.md` — documented the DeepSeek switches, balance check, and 4-segment info text.

### Final EN / FR / ES texts (GSM-7 only, max 4 segments; prices from `lib/pricing.ts`, localized dates from r92b)

- **EN** (458 characters, 3 GSM-7 segments):
  `Harry from Bookfront, Calgary. 1) Custom website: $20/mo + $200 setup. 2) Website with online booking, text confirmations and reminders: $52/mo + $400 setup. 3) AI receptionist that answers calls and books 24/7: $180/mo + $800 setup. Christmas deal: 60% off when the year is paid up front, until 31 December 2026. Live in days. Cancel anytime, unused time refunded. Setup kept after 7 days. Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.`

- **FR** (538 characters, 4 GSM-7 segments):
  `Harry de Bookfront, Calgary. 1) Site sur mesure: $20/mois + mise en place $200. 2) Site avec reservation en ligne, textos de confirmation et rappels: $52/mois + mise en place $400. 3) Receptionniste IA qui repond et reserve 24/7: $180/mois + mise en place $800. Noel: 60% de rabais si l'annee est payee d'avance, jusqu'au 31 decembre 2026. En ligne en quelques jours. Annulation en tout temps, temps non utilise rembourse. Mise en place gardee apres 7 jours. Demos: bookfront.ca/demos Tel 403-713-1007. Repondez STOP pour vous desabonner.`

- **ES** (557 characters, 4 GSM-7 segments):
  `Harry de Bookfront, Calgary. 1) Sitio a medida: $20/mes + puesta en marcha $200. 2) Sitio con reserva en linea, textos de confirmacion y recordatorios: $52/mes + puesta en marcha $400. 3) Recepcionista IA que contesta y reserva 24/7: $180/mes + puesta en marcha $800. Navidad: 60% de descuento si el ano se paga por adelantado, hasta el 31 de diciembre de 2026. En linea en unos dias. Cancele cuando quiera, tiempo no usado reembolsado. Puesta en marcha se conserva despues de 7 dias. Demos: bookfront.ca/demos Tel 403-713-1007. Responda STOP para cancelar.`

### Env vars to set (when ready)
- `DEEPSEEK_API_KEY` — owner's DeepSeek API key (server only; leave unset to stay on Claude).
- `LEADS_AI_PROVIDER=deepseek` — turns DeepSeek on for `/leads` public website scoring first (highest daily volume; suggested first step). Leave empty or `claude` to stay on Claude.
- `COPY_AI_PROVIDER=deepseek` — optional; leave empty (`claude`) for site-copy drafts until `/leads` page reads look good.
- `LEADS_TEXT_INFO_ENABLED=1` — (from `WEB-110`, alongside existing `VOIPMS_*` keys) leave unset until HQ approves the three texts above and migration `0014_leads_text_consent.sql` is applied.

### How it was checked
Checked in r92b after the date fix: `npm run lint` (0 errors), `npx tsc --noEmit` (clean), `npm test` (858 passed across 85 files, including mocked DeepSeek tests and EN/FR/ES SMS segment and date tests). No live API calls, no live texts, not deployed.
