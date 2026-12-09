# J3 · WEB-138 step 4: texts replay uses the real review text
- From: HQ job list. Run after J1.

## Steps
- [ ] 1. `/messaging` "How the texts work" replay (`lib/booking/texts-demo.ts`, `components/after-hours/TextsReplay.tsx`): build the after-visit text with the real J1 template (demo shop, demo review link `g.page/r/...` style), remove the "planned, not sent yet" label. EN + FR.
- [ ] 2. Update tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy. Stop and write Result if near the $2 cap.
