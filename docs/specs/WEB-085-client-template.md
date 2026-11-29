# WEB-085 Client template + delivery playbook

_Run 48, 2026-11-27 (Claude). Plan and spec only; no app code yet. Playbook files: `docs/playbook/` (LEARNINGS, INTAKE, DELIVERY, OWNER-ACTIONS). Owner moves the card to Ready._

**Goal:** when the first client of each plan pays, Harry can go from the intake answers to a live site (and booking, and AI phone line) in the hours he estimated: Website 4–8 h, + Booking 8–16 h, AI up to 24 h. Most of that time should be review and setup, not typing a site by hand.

## What exists today (verified in the repo, 2026-11-27)

- A client site is a TypeScript object of type `TenantSite` (`lib/site/types.ts`), one file per shop (`lib/clients/royal-fades.ts` is the model), registered in `lib/site/get-site.ts` and rendered at `/s/<slug>` by `app/(tenant)/s/[slug]/page.tsx`. Two looks: animated (`TenantSitePage`, palette class by `kind`) and plain (`SimpleSitePage`, `TenantSite.simple`, own accent/tint/ink, `booking: false` = call/email/directions instead of booking).
- Adding a client therefore **needs a deploy** today. `sites.content` (Supabase) is only a shape in `docs/04-data-model.md`; WEB-010 (wire Supabase) and WEB-009/WEB-081 Phase 3 (create tenant and publish from `/admin`) are not done. The spec below does the manual-but-fast path first and keeps the data shape ready for that.
- `/s/<slug>` pages are `noindex` (`generateMetadata`). No hostname-to-slug routing exists (`proxy.ts` only sets the SEO header).
- The tenant booking sheet (`components/booking/BookingSheet.tsx`) has no save route. The only real booking flow is the demo shop (Cal.com + `app/api/demo-shop/*`, texts through `lib/sms.ts`).
- `/onboarding` collects business, team, hours, services, languages, domain preference, notes (`lib/onboarding-details.ts`). It does not collect logo, photos, colours, phone, booking rules, closed dates (see `INTAKE.md`).
- Retell: one live agent for Bookfront's own line; a Royal Fades demo knowledge base exists (`docs/retell-royal-fades-agent.md`). `ai_lines` table with `max_concurrent` (migrations 0008, 0010). `app/api/retell/*` routes exist.

## Data shape

Input: one `intake.json` per client = `OnboardingDetails` (`lib/onboarding-details.ts`) + the gap fields from `INTAKE.md` (logo, photos, palette id, phone, closed dates, booking rules, tagline, reviews, Cal.com URL, sender number).
Output: a `TenantSite` (same types, no new schema). Later the same object is stored as `sites.content` v1 + `services`/`staff`/`hours` rows (WEB-010), so nothing is thrown away.
New optional fields on `TenantSite` (types only, step 3): `palette?: PaletteId`, `bookingUrl?: string` (Cal.com link), `phoneE164?: string`, `indexable?: boolean`, `smsSenderName?: string`.

## Config-only vs custom work

| Part | Config only (from intake) | Needs custom work |
|---|---|---|
| Name, wordmark, address, phone, hours, closed dates, services, prices, team | ✅ | |
| Palette (one of the presets in `INTAKE.md` §2) | ✅ | Brand colours that fail 4.5:1: darken button (minutes) |
| Hero, about, FAQ, service blurbs | AI draft from intake (Claude Haiku), Harry reviews | Strong tone or story: Harry edits |
| Logo, photos | ✅ upload to `public/clients/<slug>/` (git) | Logo redraw, photo editing: out of scope, quote as Custom |
| Languages | EN/FR/ES template words (`simple.lang`) | Second language = a twin site (Paws Pantry has `paws-pantry-fr.ts`); +30 min |
| Booking (B, AI) | Cal.com event per service/staff, link in site (step 10) | Multi-staff round-robin or deposits: custom |
| Texts | Sender number per shop (D-008) | Number purchase + verification: owner |
| AI phone line | Retell agent from a knowledge-base template (step 14) | Unusual call flows: custom, up to the 24 h |
| Scroll scene / video / unique layout | | Custom request (D-003), may cost extra |

## Where it deploys

1. **Now:** `https://bookfront.ca/s/<slug>` (works the day the code is deployed; add `indexable` so a live client is not `noindex`). Good enough for the very first client and for a demo link.
2. **Next:** `https://<slug>.bookfront.ca` (free subdomain, the default in `domainPreference`): wildcard DNS `*.bookfront.ca` on Cloudflare plus a host-to-slug rewrite in `proxy.ts`. Touches DNS: owner approves.
3. **Client's own domain** (`www.theirshop.ca`): Cloudflare for SaaS custom hostname (CLAUDE.md stack) or the client points a CNAME at us. Needs the client's registrar login or a managed domain we buy. Same rewrite as above.
Booking and AI do not depend on the domain; they work from step 1.

## How booking plugs in (assumption, decision D-018)

Launch default: **Cal.com per client** (a free or team account holds one event type per service; the site's Book button links to it, plain link, no embed, as in ADR 0013). The existing Cal.com webhook (`app/api/calcom/webhook/route.ts`, WEB-084) texts the booker. Gaps to close: map the Cal.com event owner to the shop name and sender number; make Phone required on each event. The in-house engine (`lib/booking`, GiST constraint) is the long-term route and is not wired to the tenant sheet yet. Alternative if the owner prefers it: finish the in-house route (WEB-010 + tenant booking API) first, which is several more days. Open: D-018.

## How AI plugs in

Retell agent per client: prompt + knowledge base generated from the same intake (`docs/retell-royal-fades-agent.md` is the template), tools = that client's Cal.com event, a phone number bought for the client (VoIP.ms or Twilio, owner buys), forward-to number = the shop's phone for overflow (3rd simultaneous call, ADR 0026), `ai_lines` row with `max_concurrent = 2`. Test calls before go-live. See `OWNER-ACTIONS.md` for costs.

## Steps

Highest priority first. Each is 15–30 minutes unless marked. **(O)** = needs the owner. Owner: who edits (CLAUDE.md map; `lib/clients/**` and `scripts/**` are not in the map, so the lead owns them).

### Phase 1: a Custom Website client live fastest
- [ ] 1. **(O, 10 min) Answer D-018** and approve the plan (move card to Ready). Without D-018 only Phase 1 and the Website plan are unblocked. (`docs/DECISIONS.md`)
- [x] 2. Intake file: `lib/site/intake.ts` defines `ClientIntake` (OnboardingDetails + gap fields) and `parseIntake()` that validates and fills defaults, with unit tests. (frontend-dev, qa-tester; `lib/site/intake.ts`, `lib/site/intake.test.ts`)
- [x] 3. Types: add the optional `TenantSite` fields (`palette`, `bookingUrl`, `phoneE164`, `indexable`, `smsSenderName`); no behaviour change. (frontend-dev; `lib/site/types.ts`)
- [x] 4. Palette presets: `lib/site/palettes.ts` with the combos from `INTAKE.md` §2 mapped to `SimpleLook` (`accent`, `tint`, `ink`); a test fails any preset under 4.5:1 using `lib/site/contrast.ts`. (frontend-dev; `lib/site/palettes.ts`, test)
- [x] 5. (Run 66) Generator: `scripts/new-client.mjs <intake.json>` writes `lib/clients/<slug>.ts` (the `TenantSite`) and prints the two lines to add to `lib/site/get-site.ts`. Starts from the `simple` look for Website plan, the animated look for Booking if the type has a theme. (lead; `scripts/new-client.mjs`)
- [x] 6. (Run 66; sharp used only if present, else originals copied) Assets: copy `public/clients/<slug>/logo.*` and photos, generate sized images; document the folder rule in `docs/playbook/DELIVERY.md`. (frontend-dev; `public/clients/**` is new, lead approves)
- [x] 7. (Run 66; `tenantMetadata` in `lib/seo.ts`, sitemap/robots take `tenantSlugs`) Indexing: honour `TenantSite.indexable` in `generateMetadata` and `app/sitemap.ts`/`robots.ts` so a paid client's site can be found on Google; keep `noindex` while in preview. (frontend-dev, backend-dev check robots; `app/(tenant)/s/[slug]/page.tsx`)
- [x] 8. (Run 68) Copy draft: `scripts/draft-copy.mjs <intake.json> [--client lib/clients/<slug>.ts] [--dry-run] [--force]` + `lib/site/draft-copy.ts` (`DraftCopy` types in `lib/site/types.ts`) calls Claude Haiku (`ANTHROPIC_COPY_MODEL`, default `claude-haiku-5-5`, via `@anthropic-ai/sdk` JSON schema) for EN/FR/ES hero, 60–90 word about, 3–5 FAQ, and per-service blurbs with Canadian spelling and strict validation (rejects missing languages, invented prices/years/awards, over-length); writes a marked `draftCopy` block and never overwrites reviewed copy without `--force`. Uses existing `ANTHROPIC_API_KEY`; no new env var. Mocked tests in `lib/site/draft-copy.test.ts`; usage in `docs/playbook/DELIVERY.md`. (lead)
- [ ] 9. **(O) Build the first Website client** end to end with steps 2–8 and the real intake; owner checks the preview at 380 px and approves. Log the real hours in `docs/playbook/DELIVERY.md` (needed to judge D-012). (lead + frontend-dev)
- [ ] 10. Deploy: test site first, then live, smoke test, per `docs/16-deploy.md`. Client site live at `bookfront.ca/s/<slug>`. (HQ/lead; **O** approves the live deploy)

### Phase 2: free subdomain and own domain
- [x] 11. (Run 67) Hostname routing: `proxy.ts` rewrites `<slug>.bookfront.ca` to `/s/<slug>` for known slugs; unknown subdomains rewrite to `/not-found` (normal 404); unit tests for host parsing (reserved: `www`, `test`, `bookfront-test`, apex untouched, ports/uppercase) and proxy noindex rules. (lead, since `proxy.ts` is root config; `proxy.ts`, `lib/site/host.ts`, `lib/site/host.test.ts`, `tests/unit/proxy.test.ts`)
- [ ] 12. **(O) DNS:** add wildcard `*.bookfront.ca` on Cloudflare and confirm SSL (touches DNS: owner does or approves). 15 min.
- [x] 13. (Run 71) Own domain runbook in `docs/playbook/DELIVERY.md`: Cloudflare for SaaS custom hostname or a client CNAME to `customers.bookfront.ca` / `<slug>.bookfront.ca`, certificate check (hostname status and certificate status both Active), canonical `https://bookfront.ca/s/<slug>`, what the owner and the client click, how to verify, how to roll back. **(O)** / **(Client)** mark every DNS step. Cloudflare docs read 2026-11-28. No DNS was changed. The app still does not route a custom host; the runbook says to keep sending `bookfront.ca/s/<slug>` until a visit shows the shop. (lead)

### Phase 3: Booking client (Website + Booking)
- [x] 14. (Run 67) `bookingUrl` wired: header "Book" button and `MobileBookBar` (plus `SimpleSitePage`) open the client's Cal.com link in a new tab (`rel="noopener"`); if absent on a client site, call/directions fallback (demos keep the interactive `BookingSheet`). EN/FR/ES labels (`lib/i18n/chrome.ts`), 44 px mobile tap targets. Tests in `lib/site/booking-action.test.ts` and `tests/unit/site-booking-buttons.test.ts`. (frontend-dev; `components/site/MobileBookBar.tsx`, `SiteHeader.tsx`, `SimpleSitePage.tsx`, `lib/site/booking-action.ts`)
- [ ] 15. **(O) Cal.com for the client:** create the account/team seat, one event per service (duration and buffer from intake), Phone required, connect their Google Calendar, copy the event link into the intake. 30 to 60 min per client.
- [x] 16. (Run 67) Webhook per shop: `app/api/calcom/webhook/route.ts` uses `getCalShops()` (`lib/calcom-text.ts`) to resolve shop name and `senderEnvVar` by Cal.com event owner or slug (`CLIENT_CAL_SHOPS` + optional `CALCOM_SHOP_MAP`, no numbers in git; live 855 Bookfront call events unchanged; missing client sender skips as `no_sender` instead of falling back to 855); tests with a second shop in `lib/calcom-text.test.ts`. (backend-dev)
- [ ] 17. **(O) Texts sender:** per D-008, buy and verify one number in the shop's name (Twilio toll-free per shop, or VoIP.ms only after their written yes). Store `smsSenderName` and the number in server config, never in git. Verification can take days: start on payment day.
- [x] 18. (Run 70) Reminders per shop: `app/api/cron/reminders/route.ts` passes `reminderShopFromEnv` into `runBookingReminders`. A client shop is matched by site slug on the same Cal.com map as step 16 (`senderEnvVar`, no numbers in git). A missing sender, the 855 env var, or a sender equal to `TWILIO_FROM_NUMBER` is skipped and never falls back to Bookfront's 855. Demo-shop reminders are unchanged. Tests with two shops in `lib/booking/reminder-shop.test.ts`. (backend-dev)

### Phase 4: AI receptionist client
- [x] 19. (Run 70) Knowledge-base generator: `scripts/new-retell-kb.mjs <intake.json> [--out file] [--stdout]` plus `lib/retell/kb.ts` emit a Retell prompt and knowledge base from the intake (facts, hours, services, booking policy, guardrails, D-011 closed-hours lines in EN/FR/ES, America/Edmonton). Prints and, unless `--stdout`, writes `docs/playbook/generated/<slug>-retell-kb.md` (gitignored). No Retell API call. Tests in `lib/retell/kb.test.ts`. (lead)
- [ ] 20. **(O) Retell agent + number:** create the agent from the generated text, attach the client's Cal.com tools and the bought number, set the overflow forward and the 10-minute limit. 45 to 90 min the first time.
- [x] 21. (Run 70) `ai_lines` lookup (migration 0008/0010 columns, `max_concurrent = 2`) on `app/api/retell/inbound/route.ts`: a call or text is matched by the number that was dialled (`findShop`, phone only). The response names that shop. An unknown number, including Bookfront's own line, stays the empty passthrough body. Texts do not take a call slot. Tests with two shops in `tests/unit/retell-concurrency-route.test.ts`. (backend-dev)
- [x] 22. (Run 71) Test-call script, ten calls: book, move (reschedule), cancel, wrong number, after hours (closed hours), French, Spanish, a second caller while busy, a third call while two are busy, price and address. `node scripts/test-call-sheet.mjs <slug>` prints the sheet from the intake or `lib/clients/<slug>.ts`, with a pass line for each call and a results table. Saved example: `docs/test-reports/ai-test-calls/sample-salon.md`. Tests in `lib/site/test-call-sheet.test.ts`. No call is placed. (**O** makes the calls)
- [ ] 23. Go-live: publish the agent, forward or port the shop number, send the "how to reach us" email. (**O**)

### Phase 5: stop deploying per client (later, depends on WEB-010)
- [ ] 24. Read `TenantSite` from Supabase (`sites.content`) behind the same `getSite()` signature; script imports `intake.json` instead of writing a TS file. (backend-dev; part of WEB-010/WEB-009)
- [ ] 25. `/admin` "Create tenant from sign-up, edit content, publish" (WEB-081 Phase 3 step 8). (frontend-dev + backend-dev)

## Definition of done for this card
- Steps 2–10 done and one real Website client is live. Steps 14–18 for the first Booking client; 19–23 for the first AI client.
- `npm run lint`, `npx tsc --noEmit`, `npm test` pass; new pages checked at 380 px; no new env var without `.env.example`.
- Real hours logged per plan in `DELIVERY.md`.

## Risks
- **Per-client deploy** is fine for the first 5 clients (about 10 minutes each) but does not scale; phase 5 removes it.
- **Texts:** VoIP.ms terms forbid automation without their written yes (D-008); a toll-free verification takes days. Start it on payment day.
- **Cal.com costs and limits per seat are not verified here.** Check cal.com/pricing before buying.
- **Palette combos beyond the five built ones are proposals**; they must pass the contrast test (step 4) and a look at 380 px.
