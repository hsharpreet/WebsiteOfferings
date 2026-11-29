# Run 67 (Antigravity): WEB-085 steps 11, 14, 16 — hostname routing, booking button, per-shop webhook names
- From: HQ queue. WEB-085 in Ready; steps 5–7 PASS in Run 66 (`docs/requests/2026-11-29-r66-web085-steps5-7-claude.md`). These three steps need no owner input. Engine is Antigravity because Claude's 5-hour usage is near the switch threshold.
- Agent: lead (proxy.ts is root config) + frontend-dev + backend-dev

## Read first
- `docs/specs/WEB-085-client-template.md` steps 11, 14, 16 (do exactly those; tick them when done).
- `proxy.ts`, `lib/site/get-site.ts`, `lib/site/types.ts`, `components/site/MobileBookBar.tsx`, `components/site/SiteHeader.tsx`, `app/api/calcom/webhook/route.ts`, `lib/calcom-text.ts`, `lib/seo.ts` (Run 66 noindex rules must keep working).

## Do
1. **Step 11:** `proxy.ts` rewrites `<slug>.bookfront.ca` → `/s/<slug>` for **known** slugs only; unknown subdomains get the normal 404. Put host parsing in `lib/site/host.ts` with unit tests (reserved: `www`, `test`, `bookfront-test`; apex `bookfront.ca` untouched; ports and uppercase handled). Non-live hosts keep `X-Robots-Tag: noindex`.
2. **Step 14:** `TenantSite.bookingUrl` → header "Book" button and `MobileBookBar` open the client's Cal.com link in a new tab (`rel="noopener"`); if absent, today's call/directions fallback. EN/FR/ES labels. Tests for both cases.
3. **Step 16:** the Cal.com webhook picks the shop name and sender per event owner or slug from a config map (data in `lib/calcom-text.ts`), so texts say the right shop's name. Tests with a second shop. Don't change the live 855 behaviour for Bookfront's own events; no sender numbers in git.
4. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Tick steps 11, 14, 16 in the spec; STATUS "Next step".

## Hard rules
- **No deploy, no DNS, no Cal.com/Twilio console changes, no live texts.** EN/FR/ES together. 380 px first for the button changes.
- Update `docs/STATUS.md` and the Result below.

## Result

Done, not deployed, no DNS / Cal.com / Twilio changes, no live texts.

**Changed**
- **Step 11 (hostname routing):**
  - `lib/site/host.ts` + `lib/site/host.test.ts`: host normalization (uppercase, ports, trailing dots, comma-separated `X-Forwarded-Host`), `extractTenantSubdomain` (reserved: `www`, `test`, `bookfront-test`; apex `bookfront.ca` untouched; multi-level/invalid/lookalike hosts ignored), and `resolveHostRoute`.
  - `proxy.ts` + `tests/unit/proxy.test.ts`: rewrites `<known-slug>.bookfront.ca/` → `/s/<slug>` (preserving query params), rewrites unknown subdomains to `/not-found` (normal Next.js 404, never Bookfront's homepage), leaves apex and reserved hosts untouched, and keeps `X-Robots-Tag: noindex, nofollow` on all non-live / preview / unknown / test hosts (only paid `indexable: true` subdomains on a live env omit `X-Robots-Tag`).
- **Step 14 (`bookingUrl` wired):**
  - `lib/i18n/chrome.ts`: added EN/FR/ES `call` ("Call" / "Appeler" / "Llamar") and `directions` ("Directions" / "Itinéraire" / "Cómo llegar") alongside `book` ("Book" / "Réserver" / "Reservar").
  - `lib/site/booking-action.ts` + `lib/site/booking-action.test.ts`: validates http(s) `bookingUrl` (rejects unsafe schemes), builds `tel:` and Google Maps directions fallback URLs, and resolves `booking_url` vs `demo_sheet` vs `fallback`.
  - `components/site/SiteHeader.tsx`, `components/site/MobileBookBar.tsx`, `components/site/SimpleSitePage.tsx`, and `tests/unit/site-booking-buttons.test.ts`: header "Book" button and `MobileBookBar` (plus `SimpleSitePage` booking CTAs) open `site.bookingUrl` in a new tab (`target="_blank" rel="noopener"`) with 44 px (`h-11`) mobile tap targets; when `bookingUrl` is absent on a client site, header falls back to Call (or Directions) and `MobileBookBar` falls back to equal-width Call + Directions (380 px friendly in EN/FR/ES); demo sites without `bookingUrl` keep the interactive `BookingSheet`.
- **Step 16 (per-shop Cal.com webhook):**
  - `lib/calcom-text.ts` + `lib/calcom-text.test.ts`: added `CalShopConfig`, `CLIENT_CAL_SHOPS` data map, optional server-only `CALCOM_SHOP_MAP` parser (rejects raw numbers in `senderEnvVar`), `findCalOwners`, `resolveCalShop` (matches client shops by event owner or slug before Bookfront's default slug), EN/FR/ES client-shop appointment texts starting with `<shopName>:`, and `no_sender` guard so a client shop without its sender env var never falls back to Bookfront's 855 number. Bookfront's own 855 call events keep their exact wording, 2-arg `send`, and `calcom_<event>` log kind.
  - `lib/sms.ts`: added optional `fromOverride` to `sendSms` (explicit override never falls back to `TWILIO_FROM_NUMBER`).
  - `lib/calcom-text-server.ts`, `app/api/calcom/webhook/route.ts`: wired `getCalShops()`, `resolveSender`, and per-shop `from`.
  - `.env.example`: documented optional `CALCOM_SHOP_MAP` (env var names only, no numbers).
- **Docs:** ticked steps 11, 14, 16 in `docs/specs/WEB-085-client-template.md`; updated `docs/STATUS.md` and `docs/BOARD.md`.

**Checked**
- `npm run lint` — 0 errors, 0 warnings.
- `npm run typecheck` — clean (`next typegen && tsc --noEmit`).
- `npm test` — 67 files, 685 tests passed (+34 new tests covering host parsing, proxy rewrites/noindex, EN/FR/ES bookingUrl + fallback logic and SSR markup, and multi-shop Cal.com webhook routing/formatting/sender guard).
- `npm run build` — green (69 routes + Proxy).

**What's left**
- Browser visual check at 380 px for `SiteHeader` and `MobileBookBar` (no dev server run here).
- Deploy (test then live) and owner wildcard DNS `*.bookfront.ca` (step 12) when ready for subdomains.
- Next WEB-085 steps: step 8 (`scripts/draft-copy.mjs`, paid Haiku call), step 18 (reminders per shop), step 19 (`scripts/new-retell-kb.mjs`), step 21 (`ai_lines` shop lookup), plus owner steps.

**HQ review (2026-11-29): PASS.** HQ re-ran: 685/685 tests, lint ok, typecheck ok. Live 855 wording unchanged; client shops without a sender never fall back to 855. Open: 380 px browser check of header/MobileBookBar on a client page (HQ with next dev).
