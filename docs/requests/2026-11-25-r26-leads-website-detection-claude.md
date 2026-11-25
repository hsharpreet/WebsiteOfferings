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
