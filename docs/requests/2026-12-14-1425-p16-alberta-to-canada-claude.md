# P16 · "Alberta" → "Canada" in titles and marketing copy (Google shows "Online booking system for Alberta shops")
- From: owner (Telegram 14 Dec 14:19 UTC), word for word: "Today I did a Google search for "book front" and I found my result on the top ... The only concern I have is it says "Online booking system for Alberta shops" as a title on the Google search results, and we don't want to limit ourselves to Alberta only. Wherever you see Alberta, let's change it with Canada, unless it makes sense."

## Rule
Change Alberta → Canada (or "Canadian shops", "across Canada") wherever it describes WHO we serve or where we sell: page <title>s, meta descriptions, Open Graph/Twitter titles, JSON-LD areaServed, sitemap/robots text, hero lines, headings, ads/offer copy, email footers' marketing lines. KEEP Alberta where it is a fact: the company's legal home ("Tru Agentic AI Inc., an Alberta corporation"), Terms/Privacy governing law (Alberta courts/laws), GST/tax notes, demo shop addresses (Calgary, AB etc.), phone-number area info, and the AI receptionist's time zone. EN + FR (+ES). Check what Google will read: `app/layout.tsx` metadata, per-page `generateMetadata`, JSON-LD.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [x] 1. Grep every "Alberta"/"Albertan"/"AB" in app, components, lib (not tests), list each with keep/change in the Result, change the market ones. Update tests that assert the old titles. tsc, lint, vitest, build. Tick; `## Result` with the new home <title> and meta description. No deploy.

## Result
**New home `<title>`:** Bookfront — Websites, booking and reminders for Canadian shops
**New home meta description:** Custom websites with online booking, email reminders and an optional Custom AI Receptionist, built for barbers, salons and appointment businesses across Canada.

**Changed (market copy):** `lib/seo.ts`: home, /pricing, /services, /ai-receptionist, /what-you-get, /about, /demos and /request descriptions (these also feed Open Graph/Twitter); Organization and pricing JSON-LD `areaServed` is now Country: Canada (Alberta region removed). `lib/leads/lead-email-template.ts`: outbound email line now "small businesses across Canada".

**Kept (facts):** "Alberta time" labels (support hours, demo-shop booking, reminders, receptionist hours, admin); `/support` meta ("Alberta time, Monday to Friday"); Organization address AB; demo shop addresses and reviews; physiotherapy/dental FAQs (Alberta rules and insurance); site-builder draft copy (client's city); call-brief, playbook and offer call scripts (internal; "here in Alberta" for non-Calgary shops); tests and code comments. There is no "Alberta" text in `app/**`. Google's old title ("Online booking system for Alberta shops") is no longer in the code, so it is probably a stale crawl and should refresh after redeploy and recrawl.

**Checked:** tsc clean, lint 0 errors, vitest 1,327/1,327, build green. No tests asserted the old strings. Not deployed.
**Left:** deploy, then request re-indexing of the home page in Search Console. SEO metadata is English only, so no FR/ES change was needed.
