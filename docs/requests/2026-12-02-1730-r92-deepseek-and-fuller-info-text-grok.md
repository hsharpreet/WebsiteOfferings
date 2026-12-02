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
