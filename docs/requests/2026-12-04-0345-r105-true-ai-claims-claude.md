# r105 Make every AI receptionist claim true (D-025 = A)
- From: owner via Telegram 2026-12-04 03:40 UTC (Tg 1341): "D-025 We have to say same things in the ad as we have on the website, which means I'm going to go with your recommendation to reword to match the real limits. Always."
- Card: WEB-125 (new). Decision: `docs/DECISIONS.md` D-025 = A.
## Do
1. Find every claim that overstates the AI receptionist across the site, in EN, FR and ES: at least `lib/i18n/pages.ts` ("Never miss a call again", "Answers every call on the hours you choose", "Always on") and `lib/i18n/portal.ts` ("answers every call"), plus any others you find (grep "every call", "never miss", "always", "24/7", "24x7", "unlimited", "any number of calls"; also `components/`, `app/`, the Retell/phone agent prompt files if they are in the repo, info SMS templates in `lib/leads/text-info.ts`).
2. Reword to the real limits: 2 calls at once per line; answers during the hours the shop chooses; the plan's minutes (from `lib/pricing.ts`). Keep it punchy, e.g. "Stop missing calls while you work", "Answers while you're busy, 2 calls at once", "On during the hours you choose". If "24x7" stays anywhere, it must be true for the product (check `lib/pricing.ts` / AI page copy); if unsure, list it in the Result for HQ instead of changing it.
3. Translate every change into FR and ES together (owner rule).
4. Add the same rule to `docs/media/AD-RULES.md` and `docs/media/DAILY-MEDIA.md`: ads, posts, texts and the site must make the same true claims.
## Checks
lint, `npx tsc --noEmit`, `npm test`, `npm run build`. Table in the Result: page · old line · new line (EN). No deploy (HQ deploys after the owner says release).

## Result
Done 2026-12-03 (unattended, Claude). WEB-125 is in Review. Not deployed, no texts sent.

### Changed lines (EN; FR and ES changed to match)
| Page | Old line | New line |
|---|---|---|
| `/ai-receptionist` headline | Never miss a call again | Answers while you're busy, 2 calls at once |
| `/ai-receptionist` What it does | Answers every call on the hours you choose (in the copy file; a search found no page that shows this list today) | Answers calls during the hours you choose, up to 2 at once |
| `/ai-receptionist` comparison intro | It catches the calls you can't get to. | It helps with calls you can't get to. |
| `/ai-receptionist` Busy times | Answers while you are with a client | Up to 2 calls at once, even while you are with a client |
| `/ai-receptionist` Sick days and holidays | Always on | On during the hours you choose |
| Home line | ...a Custom AI Receptionist that answers every call. | ...a Custom AI Receptionist that answers on the hours you choose, 2 calls at once. |
| Info text, AI only | AI receptionist that answers and books calls 24x7, from $180/mo. | AI receptionist books calls in hours you set, from $180/mo. |
| Info text, all services | ...and an AI receptionist that answers and books calls 24x7. | ...and an AI receptionist that books calls in hours you set. |

- FR only: "On répond toujours à vos appels" (minutes FAQ) is now "Vos appels continuent d'être pris".
- FR info texts: "reserve a vos heures" (AI only); "repond et reserve a vos heures" (all). ES: "contesta y agenda en su horario".
- The 2 comes from `AI_RECEPTIONIST.simultaneousCalls`. Plan minutes were already on the AI page from `lib/pricing.ts`.

### Choices made
- **"24x7" removed, including from the owner-approved r104 opener.** The site says "on the hours you choose" and dropped 24/7 earlier (WEB-063), so the texts did not match it. The new wording is short enough to keep 2 texts (single) and 3 texts (all).
- Used "Answers while you're busy, 2 calls at once" rather than "Stop missing calls", which still promises a result.
- Done in the main session as a copy change; no subagents or qa-tester run.

### Files
`lib/i18n/pages.ts`, `lib/i18n/portal.ts`, `lib/leads/text-info.ts`; tests `lib/i18n/copy-consistency.test.ts` (new guard against the old phrases), `lib/i18n/pricing-table.test.ts` (the 2-calls number is now allowed in pages and portal copy), `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`; `docs/media/AD-RULES.md`, `DAILY-MEDIA.md`, `daily-queue.md` (topic 3 captions); `scripts/media/daily-set.mjs` (comment only); BOARD, STATUS, DECISIONS.

### Checks
`npm run lint` clean · `npx tsc --noEmit` clean · `npm test` 951 passed · `npm run build` passed. The tests confirm info-text part counts and GSM-7.

### Not checked (permission denied in this unattended run)
- Look at 380 px and 1280 px: the headline and Home line are longer. Look before release.
- Frames of `public/videos/ai-call.mp4` and `demo-sites.mp4`. A text search of `media/home-videos` sources found "Takes 2 calls at once" and "Booked. You never put the clippers down."; no "every call" or "24/7".
- `daily-set.mjs --check` was not re-run after the caption edits.

### For HQ
- The board shows the r104 info texts live since 2026-12-04 01:00 UTC, so live texts still say "24x7", and the live site keeps the old lines, until this is released.
1. **D-026 (open):** the page says the third caller is forwarded to the shop phone. The repo records that switch as off.
2. Minutes FAQ says "Your calls keep being answered" after the minutes run out. Confirm that is what happens when no pack has been bought.
3. Left as is, because it is about online booking and not the AI: daily topic 2 "Online booking 24/7" / "day or night", and "Book in a minute... Day or night" on some demo shops. The main site copy dropped 24/7 in WEB-063, so decide before posting topic 2.
4. Old ad renders say "5 calls at once" (`media/ad-vertical`) or "20 calls at once" (`media/bookfront-ai-demo`). Do not post them; noted in AD-RULES.
5. The live Retell agent prompt was not opened or changed. The repo copies showed no matching claim in the search.
