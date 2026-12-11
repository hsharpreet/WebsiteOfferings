# F1 · Security fixes H1 + M1 + L3 (booking texts) from the 11 Dec review
- From: HQ, 2026-12-11. Review: `docs/reviews/2026-12-11-security-booking-email.md`. H1 must be fixed before booking texts go live.

## Steps
- [ ] 1. H1: limit texts per booking and per destination number. Moves via `/api/m/[token]`: at most 3 per token per 24 h (429 after, booking unchanged). Around the booking sender: a daily cap per destination phone (e.g. 6 texts/24 h, reminders included) so no single number can be flooded. Prefer a stored count (survives restart) if it fits without a new migration; if a migration is needed, write `0017_*` + runbook, do not apply, and keep an in-memory cap meanwhile. Tests: 4th move refused; 7th text to one number not sent; normal flow (confirm + 2 reminders + review) still sends.
- [ ] 2. M1: only use the client's first name in texts if it matches `/^[\p{L}'’-]{1,30}$/u`; otherwise greet without a name. L3: a JSON body that is not an object → 400 on `/api/book` and `/api/m/[token]`. Tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy. Keep text wording unchanged except the no-name greeting. Stop and write Result if near the $2 cap.
