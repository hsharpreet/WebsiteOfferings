# Run 15 (Grok, research only): can a Retell AI receptionist work only during business hours?

- From: owner via Telegram, 2026-11-25 05:52 UTC. Restated: "Is there a way to limit the hours on Retell so the agent only works within working hours? If so, we can try it on our own Bookfront AI agent too." Context: our customers are appointment businesses (barbers, nail salons, dental, auto), not 24/7 emergency services.

## Questions (official Retell docs/changelog links for every claim; checked date)
1. Does Retell have a built-in business-hours / schedule setting per agent or per phone number? 
2. If not, the options and their cost/effort, e.g.: (a) our inbound webhook (`app/api/retell/inbound/route.ts`, built in run 12) choosing per call by Alberta time: let the agent answer, or send the call to the shop's phone / voicemail; (b) a conversation-flow branch on `{{current_time}}` (does Retell provide a current-time dynamic variable, and in which time zone?) that says "We're closed, we open at …, I can still book you"; (c) phone-number fallback / forwarding settings.
3. What happens to an unanswered after-hours call in each option (voicemail? does it still cost Retell minutes?).
4. Recommendation for Bookfront shops, and for our own (855) 772-2650 sales line. Note the trade-off: many appointment shops get bookings from after-hours calls; "hours you choose" (the shop picks: always on, or business hours only) may be the best product.

## Rules
Research only: no code, no Retell changes. Write `docs/research/2026-11-25-retell-business-hours.md`. Append a `## Result` here with the short answer.

## Result

Retell cannot limit an agent to business hours by itself. Wrote `docs/research/2026-11-25-retell-business-hours.md`. Logged D-011. Marked WEB-064 done on the board. Updated `docs/STATUS.md` (next step is still the test-site deploy).

No app code and no Retell change. Checked: `npm run lint` (0 errors, 5 pre-existing warnings), `npm run typecheck` (clean), `npm test` (313/313). Notion was not updated (connector needs a sign-in).

Left: you answer D-011 if you want the sales line to say it is closed and still book, on the same publish as the new prices. Shop "hours you choose" waits until you ask for it.
