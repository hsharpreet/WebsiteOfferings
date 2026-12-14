# P16 · "Alberta" → "Canada" in titles and marketing copy (Google shows "Online booking system for Alberta shops")
- From: owner (Telegram 14 Dec 14:19 UTC), word for word: "Today I did a Google search for "book front" and I found my result on the top ... The only concern I have is it says "Online booking system for Alberta shops" as a title on the Google search results, and we don't want to limit ourselves to Alberta only. Wherever you see Alberta, let's change it with Canada, unless it makes sense."

## Rule
Change Alberta → Canada (or "Canadian shops", "across Canada") wherever it describes WHO we serve or where we sell: page <title>s, meta descriptions, Open Graph/Twitter titles, JSON-LD areaServed, sitemap/robots text, hero lines, headings, ads/offer copy, email footers' marketing lines. KEEP Alberta where it is a fact: the company's legal home ("Tru Agentic AI Inc., an Alberta corporation"), Terms/Privacy governing law (Alberta courts/laws), GST/tax notes, demo shop addresses (Calgary, AB etc.), phone-number area info, and the AI receptionist's time zone. EN + FR (+ES). Check what Google will read: `app/layout.tsx` metadata, per-page `generateMetadata`, JSON-LD.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [ ] 1. Grep every "Alberta"/"Albertan"/"AB" in app, components, lib (not tests), list each with keep/change in the Result, change the market ones. Update tests that assert the old titles. tsc, lint, vitest, build. Tick; `## Result` with the new home <title> and meta description. No deploy.
