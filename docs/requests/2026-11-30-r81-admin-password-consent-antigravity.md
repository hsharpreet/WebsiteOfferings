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
