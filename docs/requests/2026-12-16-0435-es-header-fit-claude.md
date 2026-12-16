# ES · Spanish header: menu overlaps "Idioma" at laptop widths; "How it works" untranslated
- From: HQ, found 15 Dec while checking P25 on the test site in Spanish (screenshot _HQ/private/shots/bowl2-1100.png). Owner (Tg 2273): Spanish is the lowest priority, done last. This is that last item.
- Seen at 1100 px in Spanish: "Contáctenos" runs into the "Idioma" button; "How it works" shows in English in the header (and the hero caption "Probar la demo de reservas →" overlaps the caption line below it at 1280).

## Steps
- [x] 1. Translate the header's "How it works" (and its dropdown items if English) for ES (and check FR has it). In Spanish (and French), make the header fit on one line from 1100 px up with no overlap: shorter labels where natural (e.g. "Contacto" instead of "Contáctenos", "Cómo funciona"), and/or slightly tighter gaps for long locales only. English stays exactly as now. Fix the "Probar la demo de reservas →" caption overlap under the phone in ES/FR (allow it to wrap without covering the caption line). tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Result (15 Dec)
- `lib/i18n/pages.ts`: ES header "How it works" → "Cómo funciona", "Contáctenos" → "Contacto" (header and phone menu only). Dropdown items were already Spanish; FR already had "Comment ça marche".
- `app/styles/after-hours/base.css`: FR/ES only, 1100–1239 px: smaller nav and wordmark, tighter gaps.
- `app/styles/after-hours/home.css`: FR/ES only, from 720 px: caption under the hero keeps clear of the demo link's column.
- English is unchanged.
- Checked: tsc clean, lint 0 errors (3 old warnings in media/), vitest 1,415 passed, build OK.
- Left: not seen in a browser (no browser allowed in this run), so the fit is estimated from the CSS. Check FR and ES at 1100, 1240 and 1280 px after deploy. Not deployed.
- Noticed, not changed: the ES phone header button still says "Build" (a test expects it).
