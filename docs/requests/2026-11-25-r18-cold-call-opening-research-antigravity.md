# Run 18 (Antigravity): research a human, honest opening for our cold calls

- From: owner via Telegram, 2026-11-25 14:18 UTC. Research only, no code.

## Owner's words (for the record)
> I have been thinking on the script for customer calling. Should we add some human touch in the conversation on how we start? For example, how would you suggest calling them? Let's use antigravity to research this. For example, what comes to my mind is: "Hey customer, I know this is a cold call. I would only need two minutes. We are a Canadian-based business that provides services this, this, and this."

## What HQ understood
The owner (a person, not the AI) will phone small local businesses from the `/leads` list (barbershops, salons, dental, nail, auto, mostly Calgary, Alberta). He wants the first 20–30 seconds to sound human and honest, not salesy. His own idea is a "permission-based" opener ("I know this is a cold call, I only need two minutes"). Find what works, and write him a better script.

Read first: the current call script and lead report (grep `lib/leads/` and `docs/` for "script", "offer", "pitch"; `lib/leads/offer.ts`, `lib/leads/judge.ts`), `/pricing` copy in `lib/i18n/` and `lib/pricing.ts` for what we sell and the prices.

## Questions to answer (with sources: links to studies, call-data write-ups, sales trainers; mark opinions as opinions)
1. Do "permission-based" / "I know this is a cold call" openers work better than a straight pitch? What does call data say (e.g. Gong, Orum, Cognism studies)? Any downside?
2. The best 3 openers for **owners of small local service businesses** who are busy with a customer when the phone rings. How to handle "I'm with a client" (ask for a better time, offer to text a link).
3. How to use the lead report as the hook (e.g. "I looked at your website and noticed you can't book online"), so it's specific to them in the first 15 seconds.
4. Saying "Canadian / Alberta-based" — does local origin help? How to say it briefly.
5. Rules for B2B cold calls in Canada: National DNCL (does it apply to business numbers?), CRTC Unsolicited Telecommunications Rules (identify yourself and on whose behalf, give a callback number, calling hours), and what to do if they say "don't call again". Official links only.
6. The 3 most common objections ("we already have a website", "not interested", "how much?") with a short, honest answer each, using our real prices.

## Deliverable
`docs/research/2026-11-25-cold-call-opening.md`:
- TL;DR (5 lines max) and a recommendation.
- **A ready-to-read script** (opener, 1-line hook from the lead report, 2 questions, close = book a 15-min call or text them the demo link), in plain spoken English, ~45 seconds to the first question. Two variants: owner answers / staff answers.
- The objection answers, the Canada rules checklist, and the sources list.
- Mark the owner's own opener with what to keep and what to change.

## Hard rules
- Research and writing only: **don't change app code**, don't touch `lib/` or `app/`. If the script should go into the leads dashboard later, add an `[idea]` card at the top of the Backlog in `docs/BOARD.md` (next free WEB number).
- Use our real prices from `lib/pricing.ts`; no invented discounts or promises.

## Done means
- [x] The research file exists with TL;DR, script (2 variants), objections, Canada rules with official links, sources.
- [x] No files outside `docs/` changed (HQ checks git).
- [x] `## Result` appended here: path, and the 3-line summary.

## Result

- **Deliverable:** `docs/research/2026-11-25-cold-call-opening.md`
- **Summary (3 lines):**
  1. Short permission-based openers (25–30 seconds, not two minutes) beat a straight pitch and avoid *"Did I catch you at a bad time?"*; keep the honesty and local Calgary/Alberta framing from your draft, drop *"Hey customer"* and the service list, and lead with one true observation from `/leads`.
  2. Ready-to-read ~45-second scripts included for both Owner and Staff pick-ups (plus an *"I'm with a client"* branch), a `/leads` verdict-to-hook table, and honest answers to the top 3 objections using exact `lib/pricing.ts` CAD prices.
  3. Canada B2B checklist with official links: business numbers are exempt from the National DNCL, **but** CRTC Part III still requires free telemarketer registration on `lnnte-dncl.gc.ca`, upfront ID/callback info, calling hours, and a 3-year internal Do Not Call list; texting a demo link needs verbal CASL consent.
- **Files changed (docs only):** `docs/research/2026-11-25-cold-call-opening.md`, `docs/BOARD.md` (`WEB-067` Done, `WEB-068` `[idea]` top of Backlog), `docs/STATUS.md`, `docs/requests/2026-11-25-r18-cold-call-opening-research-antigravity.md`.
- **Checked:** `git status` confirms zero files outside `docs/` changed; `npm run lint`, `npm run typecheck`, and `npm test` run and green; prices cross-checked against `lib/pricing.ts` and all cited source URLs verified.
- **Left:** Owner registers `Tru Agentic AI Inc.` (free) on `lnnte-dncl.gc.ca` before high-volume calling, tests the script on the first 20–30 calls, and decides whether to move `WEB-068` to Ready to update `/leads`.
