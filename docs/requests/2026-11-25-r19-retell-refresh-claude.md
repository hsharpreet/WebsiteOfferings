# Run 19 (Claude): bring the sales agent's prompt and knowledge base up to date, add the "closed but still books" line

- From: owner via Telegram, 2026-11-25 14:18 UTC. Docs only; HQ publishes to Retell by API afterwards.

## Owner's words (for the record)
> #5 I would say that we will go with option B because that means it's always on, but with a clear message on the hours of operations and saying that we are closed but I can still book you in.
> #12 yes, always Keep it up to date as we make any changes.

## What HQ understood
The Retell sales agent on (855) 772-2650 (conversation flow `conversation_flow_a19a2e701548`, global prompt = section 2 of `docs/retell-bookfront-agent.md` + knowledge-base facts) still has old facts. Since the WEB-054 draft (2026-11-24), runs 9, 9b, 14, 16 and 17 changed the site (domain "from $5/mo" not discounted, no Premium AI checkbox, "hours you choose" instead of 24/7, team members, priority build, "What you get and when" page, etc.). D-011 is decided: **B**.

1. Re-derive every price and fact in section 2 of `docs/retell-bookfront-agent.md` and in `docs/retell-knowledge-base.md` from **`lib/pricing.ts`** and the current page copy (`lib/i18n/`, `/pricing`, `/request`, `/what-you-get`, Terms). The code wins. List every number you changed in the Result (old → new).
2. Add an **OFFICE HOURS** block to section 2 (D-011 B): office hours are Monday to Friday, 9 AM to 5 PM Alberta time (use `{{current_time_America/Regina}}`, already in the prompt). Outside those hours, right after the opening line, say once: "Our office is closed right now. Our hours are Monday to Friday, 9 to 5 Alberta time. I can still answer your questions and book you a free 15-minute call with Harry." Then carry on normally. Never hang up because it is after hours. During hours, say nothing about hours unless asked.
3. Keep the "calls at once" line as it is today (5 per business) unless `/pricing` says otherwise now; it may change after the owner's answer on item 4.
4. Update the header notes of both files: "Last updated 2026-11-25, matches lib/pricing.ts at commit <sha>. Ready to publish."
5. Write `docs/retell-publish-2026-11-25.md`: the exact final global prompt text (one fenced block, ready to paste) and the exact knowledge-base text, so HQ can send them by API without editing.

## Hard rules
- **Docs only.** Don't call the Retell API, don't change `lib/` or `app/`, don't deploy.
- No invented features, prices or promises. No "24/7". No per-minute rate.
- If something on the site contradicts itself, don't pick: list it in the Result for HQ.

## Done means
- [ ] Every price in both files matches `lib/pricing.ts` (show the old → new list).
- [ ] OFFICE HOURS block added as above.
- [ ] `docs/retell-publish-2026-11-25.md` has the final prompt + KB text.
- [ ] Only files under `docs/` changed (HQ checks git). `## Result` appended.
