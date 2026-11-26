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
- [x] `/sitemap.xml` and `/robots.txt` build correctly (paste a short excerpt in the Result).
- [x] Each public page has a unique title, description and canonical.
- [x] JSON-LD validates: say which tool or check you used.
- [x] Search Console steps are in the Result. All checks pass. Fill in `## Result` below.

## Result

A sitemap is still how Google finds pages. Bookfront did not have one (both URLs 404'd). It does now, in the repo. It is not on bookfront.ca until the next deploy.

### What changed

- `lib/seo.ts`, `lib/seo.test.ts`: public list, index decision, metadata, sitemap, robots, JSON-LD.
- `app/sitemap.ts`, `app/robots.ts`: dynamic from the request host (`connection()` + `headers()`).
- `proxy.ts`: on a non-indexable host, sets `X-Robots-Tag: noindex, nofollow`. Production HTML stays static and cacheable (no header).
- Public pages (`app/page.tsx`, `app/pricing`, `services`, `ai-receptionist`, `what-you-get`, `about`, `offer`, `demos`, `demo-shop`, `messaging`, `support`, `request`, `terms`, `privacy`, `refund`): metadata only. Home and pricing also emit JSON-LD. Visible copy unchanged.
- `app/layout.tsx`: `metadataBase` and default Open Graph / Twitter.
- `app/onboarding/page.tsx`, `app/request/success/page.tsx`, `app/(tenant)/s/[slug]/page.tsx`: `noindex`.
- `public/og.png`: copy of `media/brand-kit/icon-1024-on-light-solid.png` (solid cream, so social previews do not turn the mark black).
- `.env.example`: comment only. No new env var.

### How indexing is decided

Indexable only when the request host is `bookfront.ca` or `www.bookfront.ca`. A hostname containing `bookfront-test`, or any other host (localhost, an IP), is not. If `NEXT_PUBLIC_APP_URL` is set to a non-production host, that is not indexable either. When the env var is unset, the default origin is `https://bookfront.ca`. Canonicals and live sitemap URLs are always `https://bookfront.ca` (www is allowed, but it does not become the canonical).

The HTML `<meta name="robots">` is baked at build as `index, follow`. On the test host the proxy header is `noindex, nofollow`. Google applies the stricter rule (checked 2026-11-26, https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag). `robots.txt` on the test host is `Disallow: /` only (no equal-length `Allow: /`, which would win). Do not point the test sitemap at the live one.

### robots.txt (Host: bookfront.ca, local production server)

```
User-Agent: *
Allow: /
Disallow: /leads
Disallow: /onboarding
Disallow: /clients
Disallow: /api/
Disallow: /b/
Disallow: /d/
Disallow: /s/

Sitemap: https://bookfront.ca/sitemap.xml
```

`www.bookfront.ca` returns the same body (sitemap still the apex). Host `bookfront-test.truagenticai.com`:

```
User-Agent: *
Disallow: /

Sitemap: https://bookfront-test.truagenticai.com/sitemap.xml
```

That response also sends `x-robots-tag: noindex, nofollow`. The test sitemap is an empty urlset.

### sitemap.xml

Fifteen URLs, no `lastmod`: `/` (weekly, priority 1), `/pricing` (weekly, 0.8), `/request` (monthly, 0.8), and monthly 0.6 for `/services`, `/ai-receptionist`, `/what-you-get`, `/about`, `/offer`, `/demos`, `/demo-shop`, `/messaging`, `/support`, `/terms`, `/privacy`, `/refund`. Left out: `/request/success` (noindex, not disallowed, so Google can see the tag), `/leads`, `/onboarding`, `/clients`, `/api/`, `/b/`, `/d/`, `/s/`.

### Titles, descriptions, canonicals

English only. Metadata is not localised. Each public page has its own title and description, canonical `https://bookfront.ca<path>`, Open Graph and Twitter `summary_large_image` pointing at `https://bookfront.ca/og.png` (1024×1024, alt Bookfront, locale `en_CA`). Live home title: "Bookfront — Websites, booking and reminders for Alberta shops". Pricing title: "Pricing — Bookfront". `/og.png` returned HTTP 200, `image/png`, 33232 bytes.

### Languages

EN/FR/ES use the same URL. The choice is `localStorage` key `bookfront_locale` (`lib/i18n/context.tsx`). The server HTML is `lang="en-CA"`. No hreflang was added. Google only sees English. To index French and Spanish later, serve `/fr` and `/es` (path prefixes), add hreflang plus `x-default` to English, and list those URLs in the sitemap. Not built.

### JSON-LD

Checked 2026-11-26 with https://validator.schema.org/validate (POST of the rendered HTML). Home and pricing: HTTP 200, error count 0. Rich Results Test needs a public URL, so it was not used (this is not deployed).

Home: `Organization` + `WebSite` in one `@graph`. Name Bookfront, legal name from `PRICING.legalName`, Alberta and Canada, no street address, no reviews or ratings, no search box. Pricing: three `Service` nodes, regular CAD prices from `lib/pricing.ts` (not the CHRISTMAS prepaid-year prices). Each has two offers: one-time setup and a monthly fee. Rendered amounts: 500 and 50; 1,000 and 130; 2,000 and 450. Currency CAD. No `aggregateRating`.

### Checks

`npm run lint` exit 0. `npm run typecheck` exit 0. `npm test` 42 files, 428 tests passed (11 in `lib/seo.test.ts`: private prefixes excluded, test host disallowed, unique titles, prices match `lib/pricing.ts`). `npm run build` exit 0, 53 routes. Then `next start` and curl with `Host: bookfront.ca`, `www.bookfront.ca`, and the test host.

### What's left

Not deployed. Do not submit the test-site sitemap. Notion sync skipped: Notion was not signed in.

### Google Search Console (after this code is on bookfront.ca)

Checked 2026-11-26.

**1. Add the property**

Help: https://support.google.com/webmasters/answer/34592 and DNS verification https://support.google.com/webmasters/answer/9008080#domain_name_verification

1. Open https://search.google.com/search-console/welcome (or the property selector if you already have an account).
2. Click **+ Add property**.
3. Choose **Domain** (not URL-prefix).
4. Enter `bookfront.ca` with no `https` and no `www`. www is included.
5. Domain properties verify only by DNS. Search Console shows a TXT record (sometimes a CNAME).
6. bookfront.ca already has a `google-site-verification` TXT. Leave the SPF and Zoho TXT records. If the value Search Console shows matches the existing TXT, click **Verify**. Do not add a duplicate and do not delete the existing record.
7. If it does not match: choose **Any DNS provider** if Hostinger is not listed. Add a TXT. Host / Name blank or `@`. Value is the string Search Console gives you. Keep the old TXT until Verify succeeds.
8. Click **Verify**. Manual DNS can take minutes, or up to 2–3 days. If it fails, wait and click Verify again. Keep the TXT after success, or verification expires.

**2. Submit the sitemap**

Help: https://support.google.com/webmasters/answer/7451001

1. After the deploy, open https://search.google.com/search-console/sitemaps. You need owner permission.
2. Confirm the property is the `bookfront.ca` domain property.
3. Paste `https://bookfront.ca/sitemap.xml`. If the box wants only a path, enter `sitemap.xml`.
4. Click **Submit**. Status should become Success. Crawling the URLs takes time and is not guaranteed.
5. Do not submit the test-site sitemap.

**3. Request indexing of the home page**

Help: https://support.google.com/webmasters/answer/9012289

1. After the deploy, paste `https://bookfront.ca` in the inspection bar at the top and press Enter. The URL must belong to the current property.
2. Optional: **Test live URL**.
3. Click **Request indexing**. If the live test says the page is indexable, it joins the queue. That is not a guarantee. It often takes a day or longer. There is a daily quota.
4. Do this for the home page only. The sitemap covers the other public pages.
