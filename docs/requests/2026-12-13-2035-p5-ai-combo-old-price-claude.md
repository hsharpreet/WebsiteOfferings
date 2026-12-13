# P5 · AI Receptionist combined price: keep the old AI-with-website price (after P4)
- From: owner (terminal, 13 Dec 2026), answer to HQ: "Keep the old AI-with-website price". Meaning: when the AI Receptionist is ordered together with Website and/or Booking, the AI part is $1,300 setup + $360/mo (as before P3). The extra 10% bundle discount applies ONLY to Website + Booking, never to the AI part. AI alone stays $2,000 + $450. Nobody pays more than before.
- Read the `## Result` of docs/requests/2026-12-13-2025-p4-pricing-verify-fix-claude.md first (P4 must be finished).

## How to work
- Files: Read / Grep / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build` (exactly; no sed, python or `cd … &&`).

## Steps
- [ ] 1. `lib/pricing.ts` + `lib/checkout.ts` + checkout route: restore the AI-with-website/booking price ($1,300 + $360) for the AI line whenever Website or Booking is also ticked; 10% bundle only on Website + Booking lines. Update Start My Order summary, /pricing AI card text ("$1,300 + $360/mo with a website or booking"), AI knowledge text, EN + FR. Tests: AI alone, Website + AI, Booking + AI, all three, Website + Booking, with no code / 50% / 60%. 0 failures, tsc, lint, build. Tick; `## Result` with the final price table. No deploy.
