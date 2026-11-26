# WEB-083 SEO basics

Public marketing pages only. No visible layout or copy changes. Prices in structured data come from `lib/pricing.ts`.

Language is `localStorage` key `bookfront_locale` on the same URL (see `lib/i18n/context.tsx`). Do not add hreflang. Recommend separate URLs later; do not build them.

Indexing: `bookfront.ca` and `www.bookfront.ca` only. A host containing `bookfront-test`, or any other host, is `noindex` and `Disallow: /`. Decided from the request host (and from `NEXT_PUBLIC_APP_URL` when it is set). Default origin `https://bookfront.ca`.

## Steps

- [x] Shared rules in `lib/seo.ts` (public paths, private paths, index decision, metadata, JSON-LD)
- [x] `app/sitemap.ts` and `app/robots.ts`
- [x] Test host: `X-Robots-Tag: noindex` and robots disallow everything
- [x] Unique title, description, canonical, Open Graph and Twitter on each public page
- [x] Organization + WebSite JSON-LD on `/`; Service + Offer JSON-LD on `/pricing`
- [x] Tests: private paths excluded, test host disallowed, prices match `lib/pricing.ts`
- [x] Lint, typecheck, unit tests, build
