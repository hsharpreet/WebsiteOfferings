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
