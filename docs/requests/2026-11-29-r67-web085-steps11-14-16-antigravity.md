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
