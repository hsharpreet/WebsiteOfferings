# ES · Spanish text for the 14 Dec UI changes (idle slot, low priority)
- From: HQ (standing owner rule 7 Dec: Spanish is low priority, idle slots only). No owner request today.
## Steps
- [ ] 1. In lib/i18n/*.ts, find ES entries that are still English copies of the EN text added 14 Dec (hero sub-line, "Get an AI receptionist" button, AI product tile on home, "Details"/"Hide details", phone demo labels, Royal Fades booking page labels, footer "Canadian business", demo caption). Translate them to natural Latin American Spanish, same meaning, no new claims, prices unchanged. List each key changed in the Result. Run `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`. No deploy.
## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only the four commands above.
