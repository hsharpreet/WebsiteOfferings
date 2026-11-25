# Run 29 (Grok): put the full cold-call script and playbook into the /leads dashboard (WEB-068)

- From: owner, 2026-11-25.

## Owner's words (for the record)
> We need the script in the Leads dashboard: how to call people, what to say, how to say sorry for whatever, and the research. Let's put it there.

## What HQ understood
The researched cold-call material (`docs/research/2026-11-25-cold-call-opening.md`) must be usable inside /leads while the owner is on a call. Update `lib/leads/offer.ts` (call script) and `lib/leads/playbook.ts` (playbook) and the /leads UI so the owner sees, for the lead they are looking at:
1. **Before the call:** a 3-line checklist (local time OK to call, DNCL exempt rule, what this lead's site/booking pointers are).
2. **Opening:** the two researched variants: owner picks up / staff picks up. Fill in the business name and the lead's pointer automatically.
3. **If they're busy with a client:** the short "sorry, I'll call back, when is better?" branch.
4. **Apologies and polite exits:** wrong person, bad time, not interested, "how did you get my number", asked to be taken off the list (what to say and to log it).
5. **Objections:** the researched answers, short.
6. **Booking the next step:** how to offer the demo / 15-minute call.
7. **Rules:** the accurate recording-notice rule and the CRTC/DNCL points from the research, in plain words.
Make it a collapsible panel beside or under the lead, readable on an iPad, large text, no wall of text: short lines the owner can read aloud.

## Hard rules
- Only the content from the research file and current prices from `lib/pricing.ts` (never type prices by hand). Use "2 calls at once" where AI calls are mentioned.
- /leads is internal: English only is fine.
- Don't change lead fetching, scoring, the pause switch, or the cron. Don't deploy. Never print secrets.
- Card WEB-068 to Review in `docs/BOARD.md`.

## Done means
- [x] All 7 parts present in /leads for each lead, with the business name filled in.
- [x] Tests for the script builder (name fill-in, owner vs staff variant, no hard-coded prices).
- [x] One screenshot of the panel at 1024 px (iPad) in `docs/test-reports/2026-11-25-leads-script/`.

## Steps
- [x] 1. Script builder in `lib/leads/offer.ts`: 7 parts, name and pointer filled in, prices from `lib/pricing.ts`.
- [x] 2. Playbook in `lib/leads/playbook.ts` uses the same words, including the recording rule.
- [x] 3. Collapsible panel on each lead in `/leads`.
- [x] 4. Tests: name fill-in, owner vs staff, no hard-coded prices.
- [x] 5. Screenshot at 1024 px. Lint, typecheck, test, build. Card to Review.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result`.

## Result

- **What changed:** `lib/leads/offer.ts` (`callBrief` / `callScript`), `lib/leads/playbook.ts`, `components/leads/LeadsView.tsx`, `app/globals.css`, `lib/leads/call-brief.test.ts`, `lib/leads/analyse.test.ts`, `lib/i18n/pricing-table.test.ts` (allow the call script to say the live "calls at once" number). Lead fetching, scoring, the pause switch, and the cron were not changed.
- **On the card:** seven collapsible parts. The shop name and that lead's pointer are filled in. Owner and staff openings differ. Busy, apologies (wrong person, bad time, not interested, how they got the number, take me off the list), objections, demo or 15-minute next step, and the rules. Say a call may be recorded only when you are recording. Prices and "2 calls at once" come from `lib/pricing.ts`.
- **Checked:** `npm run lint` 0 errors, `npm run typecheck` clean, `npm test` 377/377, `npm run build` green. Browser: the real panel at 1024 px, overflow 0. Screenshot: `docs/test-reports/2026-11-25-leads-script/panel-1024.png`. This dev process had the call list switched off (no password), so the shot uses the same panel component with a sample Calgary barber. On `/leads`, open a business and the script is under the offer.
- **Left:** not deployed. Notion sync skipped: Notion was not signed in. HQ reviews WEB-068 with the other Review cards, then deploys.
