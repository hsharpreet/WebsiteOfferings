# Status

_Last updated: 2026-11-26 by Claude (run 44, pricing review, docs only)._

**Run 44 (Claude):** Pricing review, docs only, no price or code changes. Ran `founder:pricing-strategy` twice: `founder/pricing-strategy.md` (regular) and `founder/pricing-strategy-christmas.md` (CHRISTMAS effective prices). Summary in `docs/research/2026-11-26-pricing-review.md`. Regular prices mostly right (Booking $130/mo is the weak spot vs $24 to $35 apps); CHRISTMAS is good for launch, too deep on setup, fine on monthly. Open for the owner: D-012 to D-016 in `docs/DECISIONS.md`. Biggest unknown: Harry's real build hours per site. Notion sync done (Build Updates Log and Decisions pages; Live Status page not rewritten).

**Run 42 (Antigravity):** WEB-081 (spec + Phase 1, view only) is in Review, not deployed. Wrote `docs/specs/WEB-081-admin-portal.md` (WEB-081 wins over WEB-009 for the admin portal shell; tenant publishing stays deferred as Phase 3). Built private `/admin` protected by the existing `/leads` password cookie (`LEADS_PASSWORD` / `bf_leads`, disallowed in `/robots.txt`), read-only `/api/admin` and `/api/admin/customers/[id]` (`no-store`, read-only server-side Stripe lookups, no secrets exposed, no money moves), 5 insights tiles (sign-ups week/month, MRR estimate, texts sent vs included, demo-shop bookings, leads called), shared `DailyPauseSwitch` reused by `/leads` and `/admin`, customer list with canonical new plan names + `BF-…` + Stripe payment/next-charge fields, customer detail timeline (order, onboarding, payments, outbound texts, Twilio/VoIP.ms inbound replies, opt-outs; outbound sign-up texts and `/api/sms/twilio` now best-effort log to `sms_log`), and a pure Terms-based refund calculator (`lib/admin/refund.ts` + unit tests for day 0/6/7/8, mid-cycle, overages, 3-month & 12-month CHRISTMAS prepaid) with line-by-line working, disabled Phase 2 refund button, and "Refund in Stripe dashboard" link. Lint 0, typecheck clean, 457 tests, build green (56 routes), headless Chrome verified 0 px overflow at 1280 & 380 px (`docs/test-reports/2026-11-26-admin-portal/`). Left: Phase 2 live Stripe refund button awaits owner approval.

**Run 43 (Grok):** WEB-083 is in Review, not deployed. `/sitemap.xml` lists the 15 public marketing pages. `/robots.txt` allows those and disallows `/leads`, `/onboarding`, `/clients`, `/api/`, `/b/`, `/d/`, `/s/`. Indexing is by request host: only `bookfront.ca` and `www.bookfront.ca` (canonical stays `https://bookfront.ca`). A host containing `bookfront-test`, or any other host, gets `Disallow: /` and `X-Robots-Tag: noindex, nofollow`. EN/FR/ES share one URL (`localStorage` key `bookfront_locale`); no hreflang. Recommend `/fr` and `/es` later; not built. JSON-LD on `/` and `/pricing` uses `lib/pricing.ts` (setup 500/1000/2000, monthly 50/130/450 CAD). Validator.schema.org on 2026-11-26: 0 errors. Lint 0, typecheck clean, 428 tests, build green (53 routes). Not on bookfront.ca until the next deploy. After that, the owner adds the Domain property in Search Console, submits `https://bookfront.ca/sitemap.xml`, and requests indexing of the home page (click-by-click in the request Result). Notion sync skipped: Notion was not signed in.

**Run 41 (Antigravity):** WEB-029 (part 1) is in Review, not deployed. Added Prettier config (`.prettierrc.json`, `.prettierignore`, `npm run format:check`; codebase not reformatted), Playwright smoke suite (`npm run smoke` with `BASE_URL`, default `http://localhost:3000`, phone `375×812` and desktop `1280×800` checking `/`, `/pricing`, `/request`, `/what-you-get`, `/terms`, `/demo-shop` + `/pricing` plan names), dynamic `GET /api/health` (`{ ok: true, version, db }`, `no-store`, no secrets/writes, 2 s read-only Supabase anon check + 4 unit tests), and GitHub Actions CI (`.github/workflows/ci.yml`: lint, typecheck, test, build on push/PR; `origin` remote is `https://github.com/hsharpreet/WebsiteOfferings`). Left for later: Sentry, uptime check, RLS test suite, double-booking constraint test. Lint 0, typecheck clean, 417 tests, build green (51 routes), `npm run smoke` 12/12 passed against `https://bookfront-test.truagenticai.com` (screenshots in `docs/test-reports/smoke/`).

**Run 40 (Grok):** WEB-078 is in Review, not deployed. The Meta pixel stays off until the owner sets `NEXT_PUBLIC_META_PIXEL_ID` and the site is rebuilt. The banner now has three choices (EN/FR/ES): Essential only, Analytics only, Analytics and ads. The pixel loads only on the third, and only on bookfront.ca. Events: PageView, ViewContent on /pricing, Lead when /request step 1 continues, InitiateCheckout on the way to Stripe, Purchase on the thank-you page and /onboarding (amount in CAD, Checkout session id, no name, email, or phone). Privacy names the Meta Pixel. Old banner choices are asked again. Lint 0, typecheck clean, 413 tests, build green (50 routes). Browser: banner at 380 and 1280, EN/FR/ES, no Facebook request on localhost. Conversions API is WEB-082 in the Backlog. Notion sync skipped: Notion was not signed in.

**Run 39 (Grok):** WEB-030 is in Review, not deployed. CHRISTMAS is accepted through 31 Dec 2026, 23:59:59 America/Edmonton (`COUPON_ENDS_MS` in `lib/pricing.ts`). After that, checkout returns `code_ended` and does not call Stripe. The offer bar and the /pricing promo line hide. Message: "This code has ended." (FR "Ce code est terminé.", ES "Este código ha terminado."). Lint 0, typecheck clean, 398 tests, build green (50 routes). No price changes. The home teaser and the green launch prices on /pricing still show. On 1 Jan 2027 the owner expires Stripe coupons `CHRISTMAS-SETUP-60`, `CHRISTMAS-12M-60`, `CHRISTMAS-2026`, and old `CHRISTMAS-60` if present (live and test). No promotion code. Leave `Early2027`. Notion sync skipped: Notion was not signed in.

**Run 38 (Claude):** Fixed the welcome email after the r37 rename. `orderedKinds()` in `lib/signup-notify.ts` decides website vs AI from the order text, case-insensitively, for old and new names. Tests added; vitest (392), lint, tsc and build all pass. Notion sync skipped: not attempted in this unattended run (shell approvals were limited).

**Run 36 (Grok, docs only):** The owner chose Zoho Mail Free. Steps are in `docs/research/2026-11-26-zoho-and-meta-setup.md`. Free is still offered (5 users, 5 GB, one domain, no IMAP) only on the US, EU or India data centre, so the signup country has to be United States. A `zoho-verification` TXT for the US data centre is already on bookfront.ca. HQ can read the inbox and Sent on the free plan after Zoho Mail MCP is connected. IMAP cannot. A Facebook Page named Bookfront is required for Ads Manager. Keep the existing Instagram account, switch it to a Business professional account, and link it to that Page. Nobody signed up. DNS was not changed. Notion sync skipped: Notion was not signed in.

**Run 35 (Claude):** /pricing: "Recommended" badge removed, each plan card now has a "Best for" line (EN/FR/ES). No price changes. Lint, typecheck, tests, build pass. Screenshots not taken (no dev server in the unattended run); check 375 px by eye. Notion sync skipped: Bash/approval limits in this unattended run; not attempted.

**Run 34 (Grok, docs only):** WEB-080 is in the Backlog. Start with Google Workspace Business Starter, 1 user, CA$9.20/user/month on a 1-year term (about CA$110/year before tax). hello@, support@ and billing@ are free aliases. If the mail must sit in Canada, Zoho Mail Lite on the Canada data centre is C$1.25/user/month instead. Setup, the DNS that leaves Resend working, and the comparison are in `docs/research/2026-11-25-business-email.md`. Nobody signed up. DNS was not changed.

**Run 33 (Claude):** Migration `0011_leads_verdict_unchecked.sql` must be applied BEFORE deploying WEB-073 (the old check rejected "unchecked"); a test now guards verdicts vs migrations. WEB-079 in Review: customers get booking/reschedule/cancel emails (EN/FR/ES, manage link, .ics). Not deployed. Notion sync skipped: Bash/approval limits in this unattended run; not attempted.

**Run 32 (Grok):** WEB-076 is in Review. The brand kit in the new colours is `media/brand-kit/`. The mark is the current B and BOOKFRONT. wordmark, recoloured. Light lockups use ink `#14110E` and wine `#9D3459`. Dark lockups use cream `#F6F0E6` and brass `#C4A265`. Stripe: icon `stripe-icon.png`, logo `stripe-logo.png`, brand colour `#9D3459`, accent colour `#F6F0E6`, in both live and test. Steps are in `media/brand-kit/BRAND.md`. `public/brand/` was not changed. Nothing was uploaded to Stripe. Preview: `media/brand-kit/preview.png` (1200×1308).

**Run 31 (Grok, docs only):** First campaign plan for the 9:16 ad is `docs/media/ad-launch-plan.md`. Start on Meta (Instagram Reels + Facebook Reels), Calgary and Chestermere, age 25–64 as a limit, English, $20 CAD/day, $280 spending cap, 14 days, caption A (no price). TikTok is second. YouTube Shorts is third. WEB-077 is in the Backlog for the owner to run. WEB-075 was already the VoIP research card, so this card is WEB-077. No ad account and no spend. Pixel follow-up is WEB-078 (not built).

**Run 30 (Antigravity, docs only):** WEB-075 Done (`docs/research/2026-11-25-calling-setup.md`). Answered the owner's VoIP.ms calling setup question: why only the Mac rang (one registration per sub-account), 7-step Recommended setup (2 free sub-accounts on `vancouver1.voip.ms` + Ring Group + Voicemail-to-email on Busy/Unreachable/No Answer), iPad/Mac app comparison (Telephone/Linphone on Mac for 1-click `/leads` `tel:` links; VoIP.ms Softphone Free or Acrobits Groundwire C$12.99 one-time on iPad for push + CallKit; personal Android left off), Canadian CNAM expectations, call recording options + Canada rule link, and headset tip. No app code changed.

**Run 29 (Grok):** WEB-068 in Review (not deployed). Each open lead on `/leads` has a collapsible call script: before-call checklist, owner and staff openings (shop name and pointer filled in), busy-with-a-client, apologies, objections, the demo or 15-minute next step, and the recording / DNCL rules. The Playbook tab uses the same words. Prices and "2 calls at once" come from `lib/pricing.ts`. Say the call may be recorded only when you are actually recording. Lint 0, typecheck clean, 377 tests, build green. Screenshot at 1024 px: `docs/test-reports/2026-11-25-leads-script/panel-1024.png`.

**Run 37 (Claude):** products renamed in EN/FR/ES: "Custom Website" and "Custom Website + Booking" (FR "Site Web sur mesure", ES "Sitio web a medida", with "+ réservation"/"+ reservas"); plan 1 "Best for" updated. NOT verified: Bash was denied, so lint, typecheck, tests and `npm run build` were never run. Run them first. Notion sync skipped: no Bash/approval in this session, run not verified.

**Next step:** Deploy WEB-081 (Phase 1 `/admin`), WEB-083, WEB-029, WEB-078, WEB-030 (and review WEB-081 Phase 2 live Stripe refund button with owner before building step 7 in `docs/specs/WEB-081-admin-portal.md`). After deploy, in Google Search Console add the bookfront.ca Domain property (use the existing TXT if it matches), submit https://bookfront.ca/sitemap.xml, and request indexing of the home page (steps in the run 43 Result). Owner copies the Dataset ID from Meta Events Manager into `NEXT_PUBLIC_META_PIXEL_ID` on the server and rebuilds (WEB-078 stays off until then). Owner applies migration 0011 (SQL in _HQ/PENDING-FOR-OWNER.md), then HQ runs scripts/recheck-leads.mjs; owner sets the Twilio inbound webhook. On 1 Jan 2027 the owner expires the Stripe coupons listed on the WEB-030 card. Deployed test + live 2026-11-25 22:30 UTC: WEB-072, 073, 012, 074, 068, 079 (backup /opt/bookfront.bak-20261125-2226, image bookfront:before-20261125-2226).

**Run 28 (Antigravity):** WEB-074 in Review (not deployed). On `/request` step 1, `"What's included"` and `"See the demos"` (plus expanded details) now sit outside the tile box directly underneath the selected tile, one set visible at a time, with reserved height and a 180 ms ease-out fade/slide (`prefers-reduced-motion` instant). Lint 0/0, typecheck clean, 372/372 tests, build green, headless Chrome verified 0.00 px tile/footer shift across 1280 & 380 px (light & dark, EN/FR/ES), 9 screenshots in `docs/test-reports/2026-11-25-tile-links/`.

**Run 27 (Claude):** WEB-012 in Review (not deployed). Sign-up thank-you text with request number (BF-XXXXXX) from the Twilio toll-free number, opt-in only, once per sign-up, after the webhook answers. New inbound webhook `/api/sms/twilio` (signature-checked) emails replies to the owner. Owner must set the Twilio incoming-message URL (see the request file Result). Notion synced (Live Status and Build Updates Log).

**Run 26 (Claude):** WEB-073 in Review. /leads website check no longer says "no website" or "broken" for sites it simply could not read: new third state "Couldn't check the site automatically: open it before you call". Details in the request file's Result. Not deployed; the one-off re-label script has NOT been run on live data. Notion sync skipped: Notion tools not used in this unattended session.

**Run 25 (Claude):** WEB-072 in Review. Demo-shop booking now answers once the row is saved; the text and owner email run after the response (`runAfterResponse` in `lib/demo-shop/service.ts`, uses Next `after()`). Same for confirm, cancel and reschedule. 8 s timeouts added to VoIP.ms, Twilio and Resend fetches. Not deployed. Notion sync skipped: not attempted, the unattended session could not run the sync steps.

**Run 24 (Grok, 2026-11-25):** Re-rendered the home AI clip and the 9:16 ad so they say 2 calls at once. `public/videos/ai-call.mp4` is 720×1280, 30 fps, 31.900 s, with audio. `media/ad-vertical/renders/ad-9x16.mp4` is 1080×1920, 30 fps, 22.000 s, with audio. Stills: `media/home-videos/renders/frames/ai-30-2calls.jpg`, `ai-30b-2calls.jpg`, and `media/ad-vertical/renders/frames/f-2calls.jpg`. Not deployed. The ad is not running.

**Run 23 (Antigravity, 2026-11-25):** WEB-071 full site consistency pass complete and in Review (not deployed). Lint 0 errors / 0 warnings, typecheck clean, 338/338 tests, build green (49 routes), 204 headless Chrome checks (17 public pages × EN/FR/ES × light/dark × 380/1280 px: 0 overflow, 0 broken links across 29 links, identical header/footer everywhere), 22 screenshots in `docs/test-reports/2026-11-25-consistency/`.
**Run 22 (Claude, 2026-11-25):** WEB-070 VoIP.ms reply fix built (`lib/sms.ts` multipart), docs 23/24 updated, in Review, not deployed. Notion sync skipped: not run in this unattended session.

## Where things stand

- bookfront.ca has been live since 2026-11-14. HQ deployed on 2026-11-25 at 15:51 UTC. That deploy included WEB-049, WEB-050, WEB-051, WEB-053, WEB-061, WEB-062, WEB-063, WEB-065 and WEB-066.
- Live prices follow `lib/pricing.ts`: website $500 then $50/mo; with booking $1,000 then $130/mo; Custom AI Receptionist $2,000 then $450/mo; extra team member $50 then $20/mo; packs are 100 texts for $5 and 100 minutes for $29; a .ca domain is from $5/mo and is never discounted; priority build is $249 flat. CHRISTMAS is 60% off setup and monthly fees only when 12 months are paid up front (to 31 Dec 2026). Year 2 paid up front is 30% off. There is no price lock. Home says "Websites from $20/mo". The full table is on `/pricing` only.
- Checkout is on. A real card was proven on 2026-11-15 and refunded. Stripe Managed Payments is off. No GST is charged until the owner registers. On 2026-11-25 HQ pointed the extra-minutes Stripe price at $29.
- Sign-up is 3 steps: Plan, Contact, Pay. Build details are on `/onboarding`. `/what-you-get` is up. The welcome email links Terms, the refund policy and `/what-you-get`.
- `/demo-shop`: 15-minute call texts use Twilio. The 30-minute section texts use VoIP.ms. `VOIPMS_DID` is set on the live server (on since 2026-11-25).
- The dark home videos from WEB-063 went out with that deploy. Run 24 replaced `public/videos/ai-call.mp4` in the repo so the calendar says 2 calls. That file is not on bookfront.ca until the next deploy. The 9:16 ad is not running.
- The leads pause switch shipped with WEB-066. Migration `0009` had not been applied when the card was built. Until HQ runs it, the switch cannot pause the weekday job.
- WEB-062 (the call cap, then set at 5) is in the 15:51 deploy. The live Retell agent was not changed. `AI_CONCURRENCY_APPLY_RETELL` stays off until HQ sets the two webhook URLs.
- Not on bookfront.ca: WEB-069 sets the cap to 2 and is still in Review. The repo's `/pricing` says 2. The live page may still say 5. Migration `0010` is not applied. Retell drafts that say 2 calls, and the closed-but-still-books line (D-011 B), are not published (WEB-054).
- The light/dark theme (WEB-052), the contact form (WEB-045, WEB-046, WEB-047) and the demos and leads price tabs (WEB-055, WEB-056, WEB-057) were already on main before 15:51, so this pass treats them as live with that pull. HQ did not name those cards in the deploy note.
- Waiting on the owner: upload the new brand kit to Stripe, live and test (`media/brand-kit/BRAND.md`). Publish the Retell drafts with HQ (WEB-054). D-001 (prices against cheap rivals) is open. D-010 is open: the VoIP.ms demo texts are live, and WEB-058 still needs a new paid Retell agent. D-008 is decided: the owner emailed VoIP.ms on 2026-11-25; paying shops stay off VoIP.ms until they reply.
- Waiting on HQ: run migrations `0008` (if it is missing), `0009` and `0010`, then deploy WEB-069. The home clip and the 9:16 ad now say 2 calls (run 24). The ad is not running. Archive the Premium AI product in Stripe if it should be hidden (`docs/18-stripe-go-live.md`).
- Customers have no login. A lawyer has not read the Terms. WEB-030 (Review, not deployed) stops code CHRISTMAS at 31 Dec 2026, 23:59:59 America/Edmonton. The home teaser and the green launch prices on /pricing still mention the offer after that.
- Test site: https://bookfront-test.truagenticai.com (container `bookfront_test`, Stripe test mode). It is a separate deploy from bookfront.ca. This pass did not check whether that container already has WEB-069.

## Recent runs

- 2026-11-26 (run 43, grok): WEB-083 in Review. Sitemap, robots, unique page metadata, Open Graph image `/og.png`, JSON-LD on `/` and `/pricing`. Test host is noindex. Not deployed. Notion sync skipped: Notion was not signed in.
- Checked: lint 0, typecheck clean, 428 tests (11 in `lib/seo.test.ts`), build green (53 routes). Local `next start`: live host sitemap and robots, test host `Disallow: /` plus `X-Robots-Tag`, schema.org validator 0 errors.
- Left: deploy, then Search Console (Domain property, submit sitemap, request indexing of the home page). FR/ES still share the English URL.

- 2026-11-26 (run 41, Antigravity): WEB-029 (part 1) in Review. Added Prettier config + `format:check` (no repo-wide reformat), Playwright smoke test (`npm run smoke`, phone 375×812 + desktop 1280×800, `BASE_URL`), `GET /api/health` (no secrets/writes, 2 s read-only Supabase ping), and GitHub Actions CI (`.github/workflows/ci.yml`). Not deployed.
- Checked: lint 0, typecheck clean, 417 tests, build green (51 routes), `npm run smoke` 12/12 passed against `https://bookfront-test.truagenticai.com` (`docs/test-reports/smoke/phone-pricing.png`, `desktop-pricing.png`).
- Left: Sentry, uptime check, RLS test suite, double-booking constraint test; push branch to trigger GitHub Actions CI and deploy `/api/health`.

- 2026-11-26 (run 40, grok): WEB-078 in Review. Meta pixel is coded and off until the owner sets `NEXT_PUBLIC_META_PIXEL_ID` and rebuilds. Marketing is a separate banner choice. WEB-082 (Conversions API) is in the Backlog. Not deployed.
- Checked: lint 0, typecheck clean, 413 tests, build green (50 routes). Browser: consent bar at 380 and 1280, EN/FR/ES, no Facebook call on localhost.
- Left: owner copies the Dataset ID (steps in the request Result) into the server env and rebuilds.

- 2026-11-26 (run 36, grok): Docs only. Zoho Mail Free and Meta setup steps are `docs/research/2026-11-26-zoho-and-meta-setup.md`. Owner's choice is Zoho Free, not the Google recommendation from run 34. WEB-080 stays in the Backlog until he finishes signup. No signup. DNS not changed.
- Checked: lint 0, typecheck clean, 386 tests. No application files changed.
- Left: owner follows Part A (country United States), then Part B (Page, portfolio, Instagram Business, ad account, spending limit, Claude Code connector). Do not turn an ad on until the limit is saved.

- 2026-11-25 (run 34, grok): Docs only. Mailbox recommendation is `docs/research/2026-11-25-business-email.md`. Start with Google Workspace Business Starter, 1 user, CA$9.20/user/month. WEB-080 is in the Backlog. No signup. DNS not changed.
- Left: owner follows the setup steps when he wants the mailbox. Zoho Mail Lite (Canada, C$1.25/user/month) is the in-Canada alternative.

- 2026-11-25 (run 32, grok): WEB-076 in Review. Brand kit at `media/brand-kit/` in the new colours, with Stripe-ready files and `BRAND.md`. Preview checked at 1200×1308. `public/brand/` untouched. Not uploaded to Stripe. Notion sync skipped: Notion tools were not signed in.
- Checked: lint clean, typecheck clean, 377/377 tests. No application files changed.
- 2026-11-25 (run 31, grok): Docs only. First ad plan is `docs/media/ad-launch-plan.md`. Meta first, $20 CAD/day, $280 cap, 14 days, Calgary and Chestermere, caption A. WEB-077 Backlog. WEB-078 is the pixel follow-up, not built. No spend.
- Checked: lint 0, typecheck clean, 377/377 tests. No application files changed.
- Left: owner follows the "Do this first" box when he wants to spend. Do not run caption B unless code CHRISTMAS will stop on 31 December 2026.

- 2026-11-25 (run 30, Antigravity): Research only. WEB-075 is Done (`docs/research/2026-11-25-calling-setup.md`). Explained why only the Mac rang on VoIP.ms, wrote the 7-step setup for MacBook Pro + iPad Pro (2 sub-accounts, Vancouver POP, Ring Group, Voicemail-to-email failovers, no personal Android), compared iPad/Mac apps (push, CallKit, prices, `tel:` link limits), Canadian CNAM, call recording + Canada rule link, and headset tip. No app code changed.
- Left: owner runs the 7-step VoIP.ms portal setup (~10 min) and picks free VoIP.ms Softphone vs paid Groundwire (C$12.99 one-time) on iPad.

- 2026-11-25 (run 29, grok): WEB-068 put the cold-call script on each `/leads` card and in the Playbook tab. Not deployed.
- Checked: lint 0, typecheck clean, 377 tests, build green. Panel screenshot at 1024 px in `docs/test-reports/2026-11-25-leads-script/`.
- Left: HQ deploys with the other Review cards. Notion sync skipped: Notion tools were not signed in.

- 2026-11-25 (run 23, Antigravity): WEB-071 full site consistency pass. Traced all remaining hard-coded numbers to `lib/pricing.ts`; updated Home teaser & mobile bar to "Websites from $20/mo with CHRISTMAS" + "Paid for the year; $50/mo after" with localized end dates (EN/FR/ES); added Alberta office hours (Mon–Fri 9 AM–5 PM) to `/about` and `/support` (EN/FR/ES); fixed stale `/support` cancellation copy; aligned FR/ES privacy demo-shop text and EN/FR/ES naming; removed unused Premium AI strings from `lib/i18n/intake.ts`; unified `OfferBar` + `PortalNav` + `PortalFooter` across all 17 public pages; fixed Spanish 380 px offer-bar truncation and `#contact` scroll-margin; resolved all 5 lint warnings.
- Checked: lint 0 errors / 0 warnings, typecheck clean, 338/338 tests, build green (49 routes), 204 headless Chrome checks (0 overflow, 29/29 internal links OK, 0 header/footer mismatches), 22 screenshots in `docs/test-reports/2026-11-25-consistency/`.
- Left: not deployed; goes to test then live with WEB-069 and WEB-070.

- 2026-11-25 (run 20, grok): WEB-069 set the per-business cap to 2 in `lib/pricing.ts`. `/pricing` says 2 in English, French and Spanish. Migration `0010` only changes the column default and was not applied.
- Checked: lint 0 errors, typecheck clean, 336/336 tests, build green (49 routes). Browser: `/pricing` at 380 px and 1280 px, overflow 0.
- Left: not deployed. HQ runs `0008` if needed, then `0010`. Retell drafts were not published. Run 24 later re-rendered the videos that said 5 calls.

- 2026-11-25 (run 19, claude): Docs only. Retell prompt and knowledge base were re-derived from `lib/pricing.ts`, including the D-011 B office-hours line. New file: `docs/retell-publish-2026-11-25.md`.
- Checked: nothing was sent to Retell. The request Result lists site lines that still disagreed.
- Left: HQ publishes with the owner. The draft says 2 calls; the 15:51 live site may still say 5.

- 2026-11-25 (run 18, Antigravity): Research only. WEB-067 is Done. The note is `docs/research/2026-11-25-cold-call-opening.md`. Follow-up idea WEB-068 was in the Backlog. Run 29 built it.

- 2026-11-25 (run 17, grok): WEB-066 added the leads pause switch and a new `/messaging` opt-in screenshot. Migration `0009` was written and not applied. `/messaging` now describes `/request` step 2.
- Checked: lint 0 errors, typecheck clean, 335/335 tests, build green (49 routes). Screenshots in `docs/test-reports/2026-11-25-leads-pause/`.
- Left: the code went live at 15:51 UTC. HQ still runs `0009`, then turns the weekday cron back on.

- 2026-11-25 (run 16, Antigravity): WEB-065 added the team-member note on `/onboarding`, Terms and refund links in the welcome email, and `/what-you-get` in English, French and Spanish.
- Checked: lint 0 errors, typecheck clean, 317/317 tests, build green (48 routes). Screenshots in `docs/test-reports/2026-11-25-order-followups/`.
- Left: live since the 15:51 UTC deploy.

Older entries: see `git log -p docs/STATUS.md`.

## Environments

| Thing | State |
|---|---|
| bookfront.ca | Live since 2026-11-14. Latest deploy 2026-11-25 15:51 UTC (WEB-049, 050, 051, 053, 061, 062, 063, 065, 066). VPS `/opt/bookfront`, container `bookfront`. Deploy: `git pull && docker compose up -d --build`. Rollback images: `bookfront:before-2026-11-23`, `bookfront:before-2026-11-20`, `bookfront:before-2026-11-19`, `bookfront:before-2026-11-15`, `bookfront:before-golive-2026-11-14`. The commit hash of the 15:51 deploy is not in this file. |
| Test site | https://bookfront-test.truagenticai.com (container `bookfront_test`, image `bookfront:test`, source in `/opt/bookfront-test`, Stripe test mode). Redeploy: copy the source, `docker build -t bookfront:test /opt/bookfront-test`, `/root/deploy_test_v2.sh` |
| Prices | Live site has the 2026-11-25 pricing deploy. Source of truth: `lib/pricing.ts`. Call sheet: `docs/22-call-cheat-sheet.md`. The cap of 2 calls (WEB-069) is in the repo and was not in the 15:51 deploy. |
| Stripe | Managed Payments is off. We are the seller. No GST until the owner registers. Extra-minutes price ID points at $29 as of 2026-11-25. The AI tile uses the existing $1,500/$400 and phone-bookings $500/$50 prices. |
| VoIP.ms | `VOIPMS_DID` is set on the live server as of 2026-11-25. Demo 15-minute texts use Twilio. Demo 30-minute texts use VoIP.ms. |
| Emails | From hello@bookfront.ca (Resend). To us: "New customer: …" on payment, then again with the build details. To the customer: welcome on payment, then "we have your details". A third n8n email can still duplicate ours from a Gmail address. |
| Sign-up records | Email, Google Sheet "Bookfront sign-ups" (n8n), table `signups` |
| Call list | `/leads` (password env `LEADS_PASSWORD`). Pause switch is in the 15:51 deploy and needs migration `0009` before it can pause the weekday job. Guide: `docs/20-leads.md` |
| Analytics | Google Analytics 4 is on (`G-EPWLW6BHQG`), only after "Analytics only" or "Analytics and ads", only on bookfront.ca. Meta Pixel (WEB-078) is in the repo and stays off until `NEXT_PUBLIC_META_PIXEL_ID` is set at build time. It loads only after "Analytics and ads" |
| Phone line | (855) 772-2650 answers. Drafts for the next publish are in `docs/retell-publish-2026-11-25.md`. They are not published. |
| Home videos | Repo `public/videos/ai-call.mp4` is the run 24 cut (720×1280, 31.900 s, "Takes 2 calls at once"). The live site still has the WEB-063 file until the next deploy. `demo-sites` was not changed. |
| Ads | Not running. Latest vertical cut: `media/ad-vertical/renders/ad-9x16.mp4` (run 24, 1080×1920, 22 s, says 2 calls at once). |
| Twilio texts | The approved toll-free use stays as in `docs/19-twilio-toll-free-resubmission.md`. The 30-minute demo sample uses the 403 number, not this toll-free number. |
