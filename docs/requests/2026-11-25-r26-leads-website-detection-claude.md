# Run 26 (Claude): /leads says "no website" for businesses that have one. Fix the website check

- From: owner, 2026-11-25. Priority 2.

## Owner's words (for the record)
> If it's for the Leads dashboard where we look at the businesses and evaluate their website and give them some scores, we had issues doing that before. Sometimes there was a website and it would say "no website available," or in one case I found a very beautiful site for a pet store, but our analysis said their website is not available, or maybe it's not up to the mark. If we can fix that, that would be great.

## What HQ understood
In /leads, the analysis (`lib/leads/analyse.ts` and the code that fetches the site) sometimes says a business has **no website**, or that its site is **down or poor**, when it clearly has a good working site (example: a pet store with a beautiful site). Wrong pointers make the owner's calls sound uninformed. Find every cause and fix it.

## Do
1. Find the causes. Suspects (not verified): the Google listing has no website field although the business has a site; our fetch is blocked or times out (Cloudflare/bot protection, 403/429, no User-Agent, HEAD refused, http/https or www redirects, slow sites, TLS) and we treat that as "broken"; JS-built sites (Wix, Squarespace, Shopify) scored as empty or old because we read raw HTML; Facebook/Linktree/booking-app links mishandled.
2. Fix:
   - "Can't check" must never show as "no website" or "broken". Add a third state, e.g. "Couldn't check the site automatically: open it before you call". Say "broken" only for clear failures (DNS fails, 5xx after a retry, expired certificate).
   - Fetch with a normal browser User-Agent, use GET, follow redirects, try https and www, about 10 s timeout, one retry.
   - When Google lists no website, use a cheap fallback only if our current stack has one. Don't add a paid service; if one is needed, write it as an option in the Result.
   - Score modern builders fairly; don't call them "old" because the HTML is script-heavy.
3. Fix old wrong labels: a "Re-check site" button per lead, and a one-off script for all saved leads. Don't run it on live data; say how in the Result.
4. Tests: blocked (403), timeout, redirect, JS-only page, Facebook link, no listed site, a real working site.

## Hard rules
- Don't change the pause switch, cron schedule, or Google/Claude spend limits. Don't deploy. Never print secrets.
- /leads is internal: English is fine there.
- Card: `WEB-073 /leads website check: no false "no website" or "broken"` to Review.

## Done means
- [ ] Causes in the Result with evidence.
- [ ] "Couldn't check" state exists; the tests above pass.
- [ ] Re-check button + one-off script documented.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result`.

## Result
Card WEB-073 in Review. Not deployed. The re-label script has not been run.

**Causes found (from the code, not from live data):**
1. `fetchSite` (lib/leads/run.ts) sent a robot User-Agent ("BookfrontSiteCheck") first. Many hosts and Cloudflare refuse that, so the first answer was a block.
2. No https/www/http variants: a site that only answers on `www.` or on https failed, and a failed DNS lookup on the bare name read as "address no longer exists".
3. Any other 4xx (400, 405, 451...) or an empty body was labelled "broken". 500/502/504 were "broken" with no retry.
4. Any TLS or certificate error was labelled `ssl`; not only an expired certificate.
5. Script-built sites (Wix, Squarespace, Shopify, React/Next) have almost no words or links in raw HTML, so they got "very little text", "single page" and a weaker verdict (basic, no booking).
6. "No website" gave no hint to search first (Google's `websiteUri` is the only source we have).
   (A "could not read" flag already existed from an earlier fix for 401/403/406/429/503 and timeouts, but it was stored as verdict "basic".)

**Changed:**
- `lib/leads/fetch-site.ts` (new): browser UA, GET, redirects, 10 s timeout, listed address then https/www/http variants, one retry on blocks and 5xx. `run.ts` re-exports it.
- `lib/leads/analyse.ts`: new verdict `unchecked` ("Couldn't check the site automatically: open it before you call"). "Broken" only for DNS failure, expired certificate, 404/410, 500/501/502/504 after the retry and variants. Script-built pages with no readable text are `unchecked`; builders with some text are not penalised for thin text or one page. "No website" now reads "No website listed on Google" and tells the caller to search the name first.
- `lib/leads/offer.ts`, `app/globals.css`: records and card colour for the new verdict.
- Re-check: `POST /api/leads {action:"recheck", id}` plus a "Re-check site" button on each open lead card (needs the /leads login; 60 per hour; one Claude call at most). Status, notes and follow-up are kept.
- One-off: `scripts/recheck-leads.mjs` calls `POST /api/cron/leads?recheck=20&after=<id>` in batches. It targets leads labelled none, broken, social_only, unchecked and honours the pause switch. Run it yourself: `APP_URL=https://bookfront.ca CRON_SECRET=... node scripts/recheck-leads.mjs` (`--dry` first). Cost: up to one small Claude call per readable site.
- Tests: `lib/leads/fetch-site.test.ts` (15): real site, redirect, www/https fallback, retry, 403, Cloudflare page, timeout, bad vs expired certificate, DNS, 500, 503, private address, script-only page, Wix page, Facebook link, no listed site.

**Checked:** lint clean, `tsc --noEmit` clean, 356/356 tests, `npm run build` green.

**Left / options:**
- Deploy, then run the script (Harry's call; it spends Claude calls).
- Google lists no website but one exists: no free source in our stack. Options: Places Details has the same field; a paid search API (Brave/SerpAPI) could look the name up. Not added.
- Sites that need a real browser (JS-only) stay "couldn't check". Rendering them needs headless Chrome (extra cost/infra). Not added.
- Old saved rows show the old label until re-checked.
