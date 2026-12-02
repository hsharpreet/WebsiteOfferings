# 23. Paid services, credits and alerts

_Written 2026-11-20. Which outside service does what, who pays it, what happens when its credit
runs out, and whether anyone is told. The interactive version is the "Bookfront project guide"
artifact. Today **nothing alerts Harry automatically** when a service fails: errors only go to the
server logs (`docker logs bookfront`). `SENTRY_DSN` is empty._

| Service | Used for | How it is paid | If credit or payment runs out | Alert today |
|---|---|---|---|---|
| Anthropic (Claude API) `ANTHROPIC_API_KEY` | `/leads` website scoring (`lib/leads/judge.ts`) and site-copy drafts (`scripts/draft-copy.mjs`). About $0.001 a business page | Prepaid credits, console.anthropic.com → Billing | The AI read is skipped; the business is still added with the automatic website check. The draft script stops unless DeepSeek is switched on and succeeds | None (log line `[leads] AI check failed`) |
| DeepSeek `DEEPSEEK_API_KEY` | Optional cheaper stand-in. Off unless the matching switch is `deepseek`. **Use it first for `/leads`** (`LEADS_AI_PROVIDER=deepseek`): public business home pages only, the job that runs every weekday. **Second, optional:** one draft per new shop (`COPY_AI_PROVIDER=deepseek`). A failure or bad JSON uses Claude once. Do not send booking customers, appointment notes, call transcripts, or card data | Prepaid balance at platform.deepseek.com. The owner added $5 on 2026-12-02. That covers hundreds of page reads before a top-up | That job uses Claude if `ANTHROPIC_API_KEY` is set. If not, the lead card keeps the automatic check and the draft script stops | None. `getDeepseekBalance()` in `lib/ai/deepseek.ts` reads `GET /user/balance`. No screen shows it yet |
| Google Cloud: Places API (New) `GOOGLE_PLACES_API_KEY` | `/leads` finds businesses (`lib/leads/run.ts`, up to 8 searches a run); `/api/places/autocomplete` on the order form | Billing account with a card; monthly free allowance | Searches fail: the daily run adds no businesses; address suggestions on the order form stop (typing still works) | None (log `[cron] leads failed`). Set a budget in Google Cloud Billing → Budgets & alerts |
| OpenAI `gpt-5.2` (in n8n, not the app) | truagenticai.com **Insights**: workflow `TruInsightsPub001`, Mondays 9 AM Toronto. Reads 10 AI news feeds, writes a briefing, saves a WordPress draft, emails Harry | Prepaid credits, platform.openai.com → Billing | The run stops at "Write briefing": no draft and **no email** that Monday | None. The failed run shows in n8n → Executions. No error workflow is set |
| Retell | The AI phone line (855) 772-2650; later each shop's AI receptionist | Pay as you go, by call minute | The AI stops answering calls | Retell billing emails only, if turned on in Retell |
| Twilio | Reminder and confirmation texts (toll-free number) | Prepaid balance | Texts fail (logged in `sms_log`); bookings still work | Turn on auto-recharge and low-balance email in Twilio Billing |
| Resend | All emails from hello@bookfront.ca | Free plan: 3,000 a month, 100 a day | Emails over the limit are refused (welcome, "New customer", reminders) | Resend emails when near the limit |
| Stripe | Checkout and monthly billing | Takes a fee from each payment; no credit | — | Stripe emails failed payments and disputes |
| Supabase | Database | Free plan | Over 500 MB or heavy use: asked to upgrade | Supabase emails |
| Hostinger VPS | Runs bookfront.ca, the test site, n8n, cron jobs | Plan renewal | Everything stops | Hostinger renewal emails |
| Google Analytics, Cal.com, n8n (self-hosted) | Visit stats, booking calls with Harry, sign-up sheet + Insights | Free | — | — |

## Do today (no code, 15 minutes)
1. Anthropic console → Billing: turn on **auto-reload** (e.g. top up $10 when below $5).
2. OpenAI platform → Billing: turn on **auto recharge** and an email usage alert.
3. Google Cloud → Billing → **Budgets & alerts**: a $10 monthly budget with emails at 50/90/100%.
4. Twilio → Billing: **auto-recharge** and low-balance email. Retell → Billing: the same if offered.

## Later (parking lot)
A daily health check on the server that tries each key (Claude, Places, OpenAI, Twilio, Retell,
Resend) and emails Harry only when one fails, plus an n8n error workflow for the Insights run.
