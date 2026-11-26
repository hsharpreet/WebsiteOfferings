# Run 43 (Grok): SEO basics: sitemap.xml, robots.txt, page metadata, structured data, language tags

- From: owner via Telegram, 2026-11-26 ("F Yes!").

## Owner's words
> I have heard if you want your website to be ranking on Google search engine optimisation, you need to have a site.xml file and all the pages inside your web app. I just wanted to confirm with you whether we have done that, or is this something that was said 20 years ago and there are new approaches to do?

## What HQ found
`https://bookfront.ca/sitemap.xml` and `/robots.txt` both return 404. The homepage has no robots `noindex` (good). A `google-site-verification` TXT already exists on the domain.

## Do (Next.js App Router built-ins)
1. **`app/sitemap.ts`**: public marketing pages only:
   - include `/`, `/pricing`, `/services`, `/ai-receptionist`, `/what-you-get`, `/about`, `/offer`, `/demos`, `/demo-shop`, `/messaging`, `/support`, `/request`, `/terms`, `/privacy`, `/refund`. Check each exists and is public; adjust the list.
   - exclude `/leads`, `/onboarding`, `/clients`, `/api`, `/b/*`, `/d/*`, tenant routes, and anything admin or token-based.
   - Base URL from env (`NEXT_PUBLIC_APP_URL` or the existing equivalent), defaulting to `https://bookfront.ca`.
   - On the test site (`bookfront-test…`), robots must **disallow everything** and the pages should be `noindex`, so the test copy never competes. Decide by host or env; note how in the Result.
2. **`app/robots.ts`**: allow the public pages, disallow the private paths above, and point to the sitemap.
3. **Languages:** find out how EN/FR/ES are served (URL, cookie or query). If each language has its own URL, add `alternates.languages` (hreflang) plus `x-default` in metadata and in the sitemap. If language is cookie-only (same URL), say so in the Result and recommend (don't build) the change needed for Google to index FR/ES. Keep it short.
4. **Metadata audit:** each public page gets:
   - a unique `title` and `description` (EN, FR and ES if metadata is localised);
   - a canonical URL;
   - Open Graph and Twitter card tags using the brand image in `media/brand-kit/` or an existing OG image.
   Keep it natural and local: Alberta / Canada, barbers, salons, appointment businesses.
5. **Structured data (JSON-LD):** `Organization` + `WebSite` on the home page. Prices come from `lib/pricing.ts` (never hard-coded); add `Service` or `Product` with `Offer` on /pricing only if it's accurate. Business name "Bookfront"; no fake reviews or ratings.
6. **Owner steps (in the Result):** Google Search Console, written click by click and checked against Google's current help pages (link + checked date):
   - add the property (Domain property, using the existing TXT if it matches);
   - submit `https://bookfront.ca/sitemap.xml`;
   - request indexing of the home page.

## Hard rules
- No visible layout or copy changes, except metadata. EN/FR/ES together where text is localised.
- Run lint, typecheck, tests and `npm run build`. Add tests for sitemap/robots: private paths excluded, test host disallowed. If you can't run commands, say so plainly.

## Done means
- [ ] `/sitemap.xml` and `/robots.txt` build correctly (paste a short excerpt in the Result).
- [ ] Each public page has a unique title, description and canonical.
- [ ] JSON-LD validates: say which tool or check you used.
- [ ] Search Console steps are in the Result. All checks pass. Fill in `## Result` below.
