# ES · Spanish text for the 14 Dec UI changes (idle slot, low priority)
- From: HQ (standing owner rule 7 Dec: Spanish is low priority, idle slots only). No owner request today.
## Steps
- [x] 1. In lib/i18n/*.ts, find ES entries that are still English copies of the EN text added 14 Dec (hero sub-line, "Get an AI receptionist" button, AI product tile on home, "Details"/"Hide details", phone demo labels, Royal Fades booking page labels, footer "Canadian business", demo caption). Translate them to natural Latin American Spanish, same meaning, no new claims, prices unchanged. List each key changed in the Result. Run `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`. No deploy.
## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only the four commands above.

## Result
- Only the Spanish `home.after` block in `lib/i18n/pages.ts` was still English. The other ES strings (Details/Hide details, hearDemo, footerCanada, Royal Fades caption) were already Spanish.
- Keys translated (ES `home.after`): heroTitleA, heroTitleB, heroLead, sign, signOpen, fromSetup, cadNote, heroCta, heroCtaAi, demoCaption, demoCaptionBoth, plansTitle, ourPick, basicItems, bookingItems, chooseBasic, chooseBooking, setupOnce, sampleCall, sampleAi, sampleCaller, aiLead, meetIt, aiName, aiItems, aiChoose, notIncluded, showcaseTitle, showcaseLead, tryDemo, seeDemos, sampleNote, stepsTitle, stepPick, stepTell, stepPay, howItWorks, closeTitle, closeRefund, talkToPerson.
- Prices, numbers and claims unchanged. "Stillwater Massage Studio" kept as a proper name. Used "usted".
- Checked: tsc clean, lint 0 errors (3 old warnings in media/), vitest 1345 pass, build OK. No deploy.
- Left: a native speaker could skim the tone. Changes are uncommitted; the hooks checkpoint them.
