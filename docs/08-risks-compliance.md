# 8. Risks and compliance

_The $199 figures below are the original plan. Current prices are in `lib/pricing.ts`. The 7-day refund is the rule in force (ADR 0021). A lawyer has not read the Terms._

The legal items are a checklist to review with a lawyer before launch, not legal advice.

| Risk | Why it matters | Mitigation |
|---|---|---|
| Harry is the bottleneck | Done-for-you means every new customer needs Harry's time | Cap intake volume at ~5 new sites/week; raise price if demand exceeds capacity |
| 2-day turnaround missed | Customer expects site in 2 days; Harry is busy | Intake confirmation email sets "2 business days" expectation, not 2 calendar days; admin panel shows age of each request |
| Revision scope creep | "$50/month with changes" sounds unlimited to some customers | Written policy in ToS: 2 minor text/image changes/month; redesign = new onboarding fee |
| Onboarding fee chargebacks | Customer disputes $199 after site is live | Non-refundable policy in ToS; email record of request + delivery; Stripe Radar for fraud |
| Retell/Twilio outage | AI receptionist goes down; shop misses calls | Fallback voicemail with callback promise; SLA in ToS ("best effort") |
| CASL | Commercial emails/texts need consent, sender ID, unsubscribe | Transactional only by default; intake form consent checkbox; unsubscribe in footer |
| Privacy (Alberta PIPA, PIPEDA) | We store client names, phones, emails for shops | Minimum data; privacy policy; processing clause in ToS; delete on cancellation |
| SMS sender rules | Carriers filter unregistered business texting | Register number + use case early; plain templates |
| AI calls (CRTC) | Callers should know it is an AI and that calls may be recorded | Opening disclosure in Retell prompt; recording toggle; human transfer option |
| Single VPS | One failure takes every site down | Cloudflare cache; DB off-box; rebuild script tested monthly |
| Crossed-out pricing (Competition Act) | Ordinary-price claims that were never real | List $50 as the current price; use "founding rate" framing, not crossed-out higher price |
| Solo-founder support load | 50 shops can mean daily questions | Support playbook, FAQ on portal, office hours not a phone line; revision system is async |
