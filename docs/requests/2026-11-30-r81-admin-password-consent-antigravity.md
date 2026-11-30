# Run 81 (Antigravity): separate admin password, admin fully hidden until login, two-button cookie choice
- From: owner via Telegram 2026-11-30 (msg 834)
- Agent: backend-dev + frontend-dev (security-sensitive — HQ reviews the diff line by line)

Owner's words: "Why do we have this [admin] page open without any password? … if you are logged into the leads, you are logged into the admin without the password. I want to make sure this is not just asking for a password, but everything is hidden behind it and nobody can access it. Can we separate the passwords for admin and leads? Keep the same password for leads, but change it for admin?" And: "When we ask for privacy, we say essential only, analytics only, analytics and ads. Can we split it into essential only and accept, rather than saying analytics only? Unless it's recommended by Google."

## Today (read first)
`lib/leads/auth.ts` (LEADS_PASSWORD → HMAC cookie `bf_leads`), `app/api/admin/route.ts` (admin reuses `bf_leads`), `app/admin/page.tsx`, `components/legal/ConsentBanner.tsx`, `lib/consent*.ts`, `lib/i18n/consent.ts`, `lib/i18n/legal.ts`, Meta pixel gating (WEB-078), `.env.example`, CLAUDE.md.

## 1. Admin gets its own password
- New env `ADMIN_PASSWORD` (≥ 12 chars) and its own cookie `bf_admin` (HMAC with a different label, e.g. "bookfront-admin-v1"; httpOnly, Secure, SameSite=Strict, path `/`, 8-hour max age). `/leads` keeps `LEADS_PASSWORD` + `bf_leads` exactly as now. A `bf_leads` cookie must NOT open admin, and `bf_admin` must not open leads.
- If `ADMIN_PASSWORD` is not set, `/admin` and `/api/admin` are OFF (404/“not configured”), never falling back to LEADS_PASSWORD.
- Login rate limit stays (per IP). Constant-time compare stays.
- Add `ADMIN_PASSWORD=` to `.env.example` with a comment. Never print or log the value.

## 2. Nothing visible before login
- `/admin` checks the cookie **on the server** (server component reading cookies) and, without a valid `bf_admin`, renders only the password form: no headings with numbers, no customer names, no refund calculator, no client-side code that fetches data. All admin JSON routes (every `/api/admin*` path) return 401 without `bf_admin`. `noindex, nofollow`, `Cache-Control: no-store` on the page and API.
- Add tests: no cookie → only the form (no data markup); `bf_leads` cookie → still only the form; correct `bf_admin` → data; wrong password → 401; ADMIN_PASSWORD unset → off.

## 3. Cookie choice: two buttons
Change the banner to **"Accept all"** and **"Essential only"** (equal size and prominence — a rule in Canada/Quebec Law 25 and for Google Consent Mode v2), plus a small **"Choose"** link that opens the existing detailed options (analytics / ads) for people who want them. "Accept all" = analytics + ads granted; "Essential only" = both denied. Keep Google Consent Mode v2 signals and the Meta pixel gating exactly as they work now. EN, FR and ES together (owner rule: every text change in all three). Update `lib/i18n/legal.ts` / privacy wording if it describes the old three buttons.

## Done means
`npm run lint`, `npm run typecheck`, `npm test` all pass (paste the counts). New tests for 1–3. Note in the Result: the owner must add `ADMIN_PASSWORD` on the server (HQ will give him the steps). Update `docs/STATUS.md`, `docs/BOARD.md` (WEB-081 stays in Review with a note), and the Result below.

## Result

### What changed

**1. Separate admin password & cookie isolation (`ADMIN_PASSWORD` / `bf_admin`)**
- `lib/admin/auth.ts` (new): dedicated admin auth module requiring `ADMIN_PASSWORD` (≥ 12 chars), domain-separated HMAC label `"bookfront-admin-v1"`, cookie `bf_admin` (`httpOnly: true`, `secure: true`, `sameSite: "strict"`, `path: "/"`, `maxAge: 28800` / 8 hours), constant-time `timingSafeEqual` compare, never falls back to `LEADS_PASSWORD` and never logs/prints secrets.
- `app/api/admin/route.ts`, `app/api/admin/customers/[id]/route.ts`, and `app/api/admin/daily/route.ts` (new, for the shared pause switch on `/admin` without touching `/api/leads/daily`): all return `404 { error: "not_configured" }` when `ADMIN_PASSWORD` is unset or `< 12` chars, `401 { error: "unauthorised" }` without a valid `bf_admin` cookie (explicitly rejecting `bf_leads`), keep per-IP login rate limiting (`6 / 10 min`), and send `Cache-Control: no-store` + `X-Robots-Tag: noindex, nofollow`.
- `/leads` (`lib/leads/auth.ts`, `app/api/leads/route.ts`, `app/api/leads/daily/route.ts`) remains unchanged on `LEADS_PASSWORD` + `bf_leads`; `bf_admin` cannot open `/leads` routes.
- `lib/leads/daily-pause.ts` & `components/leads/DailyPauseSwitch.tsx`: added optional `updatedBy` (`"admin portal"` from `/api/admin/daily`) and optional `endpoint` prop (default `"/api/leads/daily"` for `/leads`, `"/api/admin/daily"` for `/admin`).
- `.env.example` & `docs/04-data-model.md`: documented `ADMIN_PASSWORD=` and the updated admin routes.

**2. `/admin` completely hidden before login (server-side gate)**
- `components/admin/AdminLoginForm.tsx` (new): isolated client password form with zero imports of `AdminView`, `RefundCalculator`, `DailyPauseSwitch`, or any data-fetching `useEffect`; calls `POST /api/admin` and `router.refresh()` on success.
- `app/admin/page.tsx`: async Server Component (`AdminGate` inside `<Suspense fallback={null}>`) calling `connection()`, returning `notFound()` (404) when `ADMIN_PASSWORD` is not configured, verifying `bf_admin` from `cookies()` on the server, rendering **only** `<AdminLoginForm />` when unauthenticated or holding only `bf_leads`, and loading `loadAdminOverview()` on the server before rendering `<AdminView />` only when `bf_admin` is valid.
- `components/admin/AdminView.tsx`: accepts server-loaded `initial` overview, drops client login/mount-fetch logic, uses `<DailyPauseSwitch endpoint="/api/admin/daily" />`, and triggers `router.refresh()` on sign-out or 401/404.
- `proxy.ts` & `next.config.ts`: enforce `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow` on `/admin`, `/admin/*`, `/api/admin`, and `/api/admin/*` even on live `bookfront.ca`.

**3. Two-button equal-prominence cookie banner + Choose panel (EN / FR / ES)**
- `lib/i18n/consent.ts`, `components/legal/ConsentBanner.tsx`, `app/globals.css`: replaced the three-button row with two equal-size, equal-prominence buttons (**Essential only** / **Accept all**, FR **Essentiels seulement** / **Tout accepter**, ES **Solo esenciales** / **Aceptar todo**, identical button classes in a symmetric 2-column grid) plus a small **Choose** (**Choisir** / **Elegir**) toggle that expands unchecked Analytics and Ads (Meta Pixel) checkboxes and a **Save choices** button. GA4 (`components/legal/Analytics.tsx`) and Meta Pixel (`components/legal/MetaPixel.tsx`, `lib/meta-pixel.ts`) gating are unchanged.
- `lib/i18n/legal.ts`: updated the Privacy → Cookies / Témoins paragraph in EN, FR, and ES to match the two buttons and Choose options.

### How it was checked
- `npm run lint` — **0 errors, 0 warnings**
- `npm run typecheck` — **clean** (`next typegen && tsc --noEmit`)
- `npm test` — **75 test files, 764 tests passed** (+3 test files, +21 tests):
  - `lib/admin/auth.test.ts` (new): unset/<12-char password off, never falls back to `LEADS_PASSWORD`, distinct cookie/HMAC isolation even when passwords match, tampered token rejection
  - `tests/unit/admin-route.test.ts` (updated): 404 when unset/short, 401 for missing or `bf_leads` cookie across `/api/admin`, `/api/admin/customers/[id]`, `/api/admin/daily`, `bf_admin` rejected on `/api/leads/daily`, `Set-Cookie` attributes (`HttpOnly`, `Secure`, `SameSite=Strict`, `Max-Age=28800`), per-IP rate limit 429, logout clear, `no-store` + `noindex, nofollow`, no secret leakage
  - `tests/unit/admin-page.test.ts` (new): server component `AdminGate` off when unset, only password form (zero data markup / zero `loadAdminOverview` calls) with no cookie or `bf_leads` cookie, full dashboard with valid `bf_admin`, `noindex, nofollow` metadata, static isolation check on `AdminLoginForm.tsx`
  - `tests/unit/proxy.test.ts` & `tests/unit/embed-headers.test.ts` (updated): `/admin` & `/api/admin*` headers (`noindex, nofollow`, `Cache-Control: no-store`)
  - `tests/unit/consent-banner.test.ts` (new): two equal-prominence buttons, `Essential only` denies both & keeps Meta Pixel off, `Accept all` grants both & enables Meta Pixel, `Choose` defaults both checkboxes off and saves granular Analytics-only choice keeping Meta Pixel off, EN/FR/ES copy & Privacy Cookies wording
- `npm run build` — **green** (70 routes + Proxy)

### What's left / Owner action required
- **Owner must add `ADMIN_PASSWORD`** (at least 12 characters, different from `LEADS_PASSWORD`) to the server environment before `/admin` turns on (until set, `/admin` and `/api/admin*` intentionally return 404). HQ will send the exact steps.
- HQ reviews this security-sensitive diff line by line, verifies the banner at 380 px & desktop, and deploys to TEST then live.
- `WEB-081` remains in **Review** (Phase 2 live Stripe refund button still awaits owner approval).

HQ review (2026-11-30): **PASS**. Read lib/admin/auth.ts, app/admin/page.tsx, all 3 /api/admin routes (bf_admin only, off when unset, no fallback). Re-ran: lint 0, typecheck clean, 764/764 tests. Deployed TEST (backup /opt/bookfront-test.bak-<date>, image bookfront:test-before-<date>); smoke 16 passed / 2 skipped; /admin shows only 'not found' and /api/admin 404 until ADMIN_PASSWORD is set. LIVE waits for owner OK + ADMIN_PASSWORD on the server.

LIVE 2026-11-30 16:24 (owner 'Approved live', Tg 892): commit a421c76, tag deploy-live-20261130-1624, backup /opt/bookfront.bak-live-20261130-1624 + image bookfront:before-20261130-1624, smoke 16 passed. Rollback: docker tag bookfront:before-20261130-1624 bookfront:latest && cd /opt/bookfront && docker compose up -d --no-build
