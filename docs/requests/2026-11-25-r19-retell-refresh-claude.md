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

## Result

Done, docs only (nothing sent to Retell, no `lib/` or `app/` change, not deployed).

**Files:** `docs/retell-bookfront-agent.md` (header, new OFFICE HOURS block, PRICES, LIMITS), `docs/retell-knowledge-base.md` (rewritten), new `docs/retell-publish-2026-11-25.md` (block 1 = exact global prompt, block 2 = exact KB text), `docs/STATUS.md`. Both headers now say "Last updated 2026-11-25, matches `lib/pricing.ts` at commit 27abcd5. Ready to publish."

**Numbers, old → new.** Every total was recomputed from `lib/pricing.ts` (`computeQuote` maths by hand: 40% of setup + 12 x 40% of monthly). All of these were already right, so none changed: website $500/$50, $440 today, $35 yr 2; booking $1,000/$130, $1,024, $91; AI $2,000/$450, $2,960, $315; website + AI $1,800/$410, $2,688, $287; booking + AI $2,250/$490, $3,252, $343; packs $5 / $29; 100 AI minutes and 100 texts free in the 7-day refund; 200 + 100 bonus minutes; 500 texts, +300 per extra member; 2 calls at once (already 2 after run 20, see below).
Changed or added:
- .ca domain in the KB: "$5 a month, or $2 a month in the Christmas year" → "from $5 a month, CHRISTMAS does not apply" (`EXTRAS.managedDomainMonthly`, `discounted: false`).
- CHRISTMAS scope: "60% off" → "60% off setup and monthly fees; never packs, priority build or domains" (prompt + KB).
- Added: priority build $249 / about 2 business days, CHRISTMAS never applies (was missing). Added: extra team member $50 setup + $20/mo in the prompt (was KB only). Standard delivery 5 to 10 business days, counted from payment and details, Mon to Fri excluding Canadian holidays.
- Wording: "answers at any hour" / "booking at any hour" → "on the hours you choose" (site copy). "Animated design" → "animations and hero video" (custom pricing, matches `/pricing`). "extra callers are forwarded" → "extra caller waits a few seconds and is forwarded" (matches /pricing FAQ).
- Added to KB: office hours line, /what-you-get link, details-form step in "How it works", hosting/security/backups, Maps pin and tap-to-call, carrier verification up to about 4 weeks, refund reply time (2 business days, 5 to 10 to show), Stripe receipts.
- No Premium AI checkbox is mentioned anywhere; Premium stays "custom pricing, never a number".

**OFFICE HOURS (D-011 B):** added to section 2 right after OPENING, with your exact closed line, once, outside Mon to Fri 9 to 5 Alberta time via `{{current_time_America/Regina}}`; never hangs up; silent about hours in-hours unless asked; never says 24/7.

**Calls at once:** the request said "keep 5", but `lib/pricing.ts` (`simultaneousCalls: 2`), `/pricing` ("2 calls at once") and run 20 / WEB-069 all say 2, and the prompt already said 2. Code wins, so it stays 2 ("do not say 5"). HQ: confirm that is right.

**Contradictions on the site, not resolved, for HQ:**
1. Office hours (Mon to Fri 9 to 5) are not stated on any public page; Support only says "reply within one business day, Monday to Friday, Alberta time". The agent now says the hours, so consider putting them on Contact.
2. Home teaser says "Websites from $20/mo" while the cheapest listed plan is $50/mo ($20 is only the extra-team-member fee). The agent quotes $50; it never says $20.
3. `lib/i18n/intake.ts` still has dictionary text for a "Premium AI model" add-on (`addPremium`, `premiumUp`); looks unused since run 14 removed the checkbox, but worth a check.
4. `/pricing` FAQ names the AI models (GPT 5.4 mini, Claude 5.5 Sonnet); the agent is told not to discuss how it works, so it will not repeat that.
5. Replies: email "within 1 business day" vs refund requests "within 2 business days". Both are in the KB as written; not a conflict, only so the agent keeps them apart.

**Checked:** read `lib/pricing.ts`, `lib/i18n/{pricing-table,what-you-get,pages,intake,support}.ts`; recomputed all totals; git diff limited to `docs/`. No code touched, so lint/typecheck/tests were not run. Test calls (section 5 of the agent file) are for HQ after publishing; add one after-hours call (Saturday) to confirm the closed line plays once and booking still works.
**Left:** HQ publishes block 1 and block 2 via API; tick D-011 as applied. Notion sync: see STATUS.
