# 8. Risks and compliance

The largest risk is commercial, not technical: barbers already have Booksy, Fresha and Square. The legal items are a checklist to review with a lawyer before launch, not legal advice.

| Risk | Why it matters | Mitigation |
|---|---|---|
| Entrenched booking apps | Switching means moving clients and habits | Lead with the website + own-your-customers angle; client list import; target shops with no site |
| Self-serve quality | Thin wizard => generic sites that do not sell | Strong defaults, stock photo sets per theme, AI copy rules, Harry reviews first 50 sites |
| Single VPS | One failure takes every site down | Cloudflare cache; DB off-box; rebuild script tested monthly; managed hosting at ~100 shops |
| Crossed-out pricing | Competition Act restricts ordinary-price claims never really charged | Capped founding price; show $79 as list only once actually sold at $79 |
| CASL | Commercial emails/texts need consent, sender ID, unsubscribe | Confirmations + reminders only by default; marketing blasts are later and opt-in |
| Privacy (Alberta PIPA, PIPEDA) | We process client names and phones for shops | Minimum data, privacy policy, processing clause in terms, breach process, delete on cancellation |
| SMS sender rules | Carriers filter unregistered business texting | Register number + use case early; plain templates; per-tenant and per-number caps |
| AI calls (phase 2) | Callers should know it is an AI and that calls are recorded | Opening line discloses both; recording toggle; easy human transfer |
| Solo-founder support load | 50 shops can mean daily questions | Support playbook, in-app help per wizard step, office hours not a phone line |
| Payment disputes | Surprise trial conversions create chargebacks | Email 3 days before trial ends; one-click cancel in Stripe portal |
