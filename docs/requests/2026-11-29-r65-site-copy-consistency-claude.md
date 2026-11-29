# Run 65 (Claude): site copy consistency — texts consent, phone numbers (build only, no deploy)
- From: HQ review of Run 63 (call guides). The writer found mismatches on the live site (2026-11-28). Toll-free reviewers and callers compare our pages, so they must agree.
- Agent: Frontend dev

## Do
1. **Texts consent (must fix):** the AI receptionist page FAQ says callers agree to booking texts by booking; `/messaging` and the booking form say consent is an **optional, unticked** checkbox. Make the AI receptionist FAQ (EN/FR/ES) match `/messaging` and `lib/booking/sms-consent.ts` exactly: texts only with opt-in; the AI receptionist's own call flow consent follows whatever `/messaging` states for the 855 line. Don't invent new legal claims; reuse sentences from `/messaging` / `lib/i18n/legal.ts`.
2. **Phone numbers:** home shows (855) 772-2650, pricing shows 403-713-1007. Find each number's role in code and docs (`lib/pricing.ts`, `lib/calcom-text.ts`, `lib/i18n/*`, `docs/22-call-cheat-sheet.md`, `docs/STATUS.md`). If the two roles are intentional (e.g. sales line vs AI receptionist demo line), **label each clearly** wherever shown ("Call our AI receptionist demo: …", "Talk to us: …") so nobody sees two unexplained numbers. If one is stale, replace it everywhere with the current one. Put the numbers in one constants file if they aren't already. Explain what you found in the Result.
3. **"Alberta-built" vs the Laval, QC footer:** don't change this; just list every place each appears (file + line) in the Result. HQ asks the owner.
4. Tests for the changed strings (EN/FR/ES), `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- **No deploy** (HQ deploys TEST, then live only with the owner's OK). No Twilio/Retell/Cal.com console changes. EN/FR/ES together. Don't touch prices.
- Update `docs/STATUS.md` and the Result below.

## Result
