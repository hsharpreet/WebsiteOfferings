# Moving Bookfront's `403-713-1007` Outgoing & SMS Line to a New Calgary `587` Number

_24 December 2026 (unattended, Antigravity). Plan and research only — no DID ordered, no code or server config changed. All USD vendor prices converted at the Bank of Canada daily rate for 23 December 2026 (latest business day): **1 USD = 1.4377 CAD**._

## Short Answer

1. **Pick `587-885-3001` first** (keep **`587-885-3003`** as your immediate backup). Both sit in the Calgary rate centre (`587-885`, wholesale carrier **ISP Telecom Inc.**) and neither appears on any public web directory or spam forum today. Run the 5-minute pre-buy lookup below on **both** numbers first; if `3001` is clean, order it and place 3 test calls to mobile phones **before** changing any public setting. If `3001` flashes any recycled name or spam warning, drop it (~C$1.22 test cost) and order `587-885-3003`.
2. **Swap all at once on the site, keep `403` silently forwarding for 60 days:** Once the new `587` DID passes live test calls, replace `403-713-1007` everywhere in one coordinated pass so prospects never see two different local numbers on the website and in follow-up texts/emails. Leave `403-713-1007` attached to the same VoIP.ms Ring Group, Voicemail, and SMS inbox during the transition (**US$0.85/mo ≈ C$1.22/mo**, zero per-minute PSTN forwarding double-billing).
3. **Owner release rule + CRTC 60-day floor:** Do **not** release `403-713-1007` in VoIP.ms until **every box in Section 1 is ticked**, **at least 60 days** have passed since the last outbound cold call, email, or video posted with `403-713-1007` (CRTC Telemarketing callback-validity rule), and VoIP.ms call/SMS logs show zero real prospect traffic on `403`.

---

## 1. Where `403-713-1007` Lives Today & Ordered Migration Checklist

### Repo & External Audit Summary

- **Single code constant controls the live marketing site, `/leads` SMS, `/leads` emails, and `/leads` call script:** `PRICING.contactPhoneDisplay` (`"403-713-1007"`) and `PRICING.contactPhoneHref` (`"tel:+14037131007"`) in `lib/pricing.ts:172-173` automatically feed:
  - **Marketing pages:** `components/portal/HomeView.tsx:308` (Home contact link), `components/portal/PricingTable.tsx:91` (`/pricing` *"Call us"* button), and `components/portal/AboutView.tsx:82` (`/about#contact`).
  - **`/leads` info SMS templates (all 12 EN/FR/ES variants):** `lib/leads/text-info.ts:516` (`phone: PRICING.contactPhoneDisplay`, sent by `app/api/leads/text-info/route.ts:210` → `sendSmsVoipms` in `lib/sms.ts:108`). Formatting `"587-885-3001"` is 12 ASCII characters — identical length to `"403-713-1007"`, so all 12 GSM-7 SMS segment counts stay exact (`<= 160` chars per part).
  - **`/leads` info email (plain text + HTML):** `lib/leads/info-email.ts:69` (`Questions? Reply to this email or call ${PRICING.contactPhoneDisplay}.`).
  - **`/leads` call-guide drawer:** `lib/leads/offer.ts:516-517`.
- **Two hardcoded demo/artwork places in the web app:** `lib/clients/royal-fades.ts:153` (`phone: "(403) 713-1007"` on `/s/royal-fades` and `/book/royal-fades`) and `public/portal/book-royal-fades.svg:18` (`/demos` Product 2 tile image).
- **Five unit-test files assert the literal `403-713-1007` digits:** `lib/i18n/copy-consistency.test.ts:110`, `lib/i18n/pricing-table.test.ts:177`, `lib/p12-review-round2.test.ts:51,56`, `lib/site/booking-action.test.ts:40`, and `tests/unit/p18-royalfades-booking-page.test.ts:30`.
- **High-visibility media catch — video outros & flyers:**
  - `media/social-hooks/outro-ca/index.html:57` and `media/social-hooks/outro/index.html:41` render `403-713-1007 · IG @bookfront.ca` into `bookfront-outro-ca.mp4`. That outro is appended to the **10 refreshed videos** (`media/social-hooks/renders/old-refresh/*-v3.mp4`) and the **10 new hook videos** (`WEB-169`, `media/social-hooks/batch-2026-12-24/`). Re-render `outro-ca` and swap the final 2.5 s on unposted videos with `ffmpeg`.
  - `media/print/render.mjs:100,124`, `media/print/clinic-bw.mjs:64`, and the 6 generated HTML/PDF/PNG flyers (`bookfront-{letter,half,card}[-christmas].*`) print `403-713-1007`. Combine this with `WEB-166` (changing `"Dec 31"` / `"CHRISTMAS50"` to `"Jan 31"` / `"50NY2027"`) before printing any copies.

### Checked & Already Clean (No `403` Reference — Leave Alone)

| Area checked | File / location | What is there today |
|---|---|---|
| Schema / JSON-LD (`Organization`) | `lib/seo.ts:377`, `lib/seo.test.ts:175` | Uses `PRICING.phoneHref` (`+18557722650`, the AI answering line), not `403`. Keep `+18557722650` as primary `Organization.telephone`. |
| Transactional & sign-up emails | `lib/email.ts:31-42`, `app/api/{contact,onboarding,stripe/webhook}`, `lib/demo-shop/service.ts` | Footer links to `https://bookfront.ca/about#contact` (`WEB-154`); no phone digits hardcoded in sign-up, welcome, or contact emails. |
| Legal & messaging compliance pages | `lib/i18n/legal.ts`, `lib/booking/sms-consent.ts`, `/privacy`, `/terms`, `/messaging` | All reference `(855) 772-2650` (the Twilio toll-free line), never `403`. |
| Home hero scrollable phone & Meta lead ad PNGs | `components/portal/PhoneBookingDemo.tsx`, `media/ads/2026-12-meta-lead/*.html` | Shows `"Call"` / `"Directions"` buttons and `bookfront.ca · Canada`; prints no `403` digits. |
| Retell inbound agent system prompt | `docs/retell-bookfront-agent.md`, `docs/retell/global-prompt-2026-12-23.txt` | Prompt contains no `403` number; the 855 agent reads Harry's direct number from the Retell Knowledge Base (`Item 11` below). |
| Sentry PII-scrubber unit tests | `lib/observability/scrub.ts:7`, `scrub.test.ts`, `sentry-options.test.ts` | Uses `4037131007` only as sample test input to prove phone numbers are scrubbed to `[phone]`. No change needed. |

### Master Migration Checklist (Do in Order `1` → `27`)

| Order | Place / File | What to do | Who |
|---:|---|---|---|
| **Phase 1 — Verify, Buy & Gate-Test (Before Touching Any Public Place)** | | | |
| 1 | [ ] Pre-purchase lookups (`587-885-3001` & `587-885-3003`) | Check VoIP.ms Calgary availability + Twilio Lookup `caller_name` + Truecaller + Nomorobo + Canada411 (Section 2). | `owner` (or `HQ` for Twilio Lookup) |
| 2 | [ ] VoIP.ms DID order | Order chosen DID (recommended: `587-885-3001`) on Pay-Per-Minute, POP `vancouver1.voip.ms`, routed to `Sales Devices` Ring Group + Bookfront Voicemail failover. Leave `403-713-1007` untouched. | `owner` |
| 3 | [ ] VoIP.ms sub-accounts & softphones (`_mac`, `_ipad`) | Switch `_mac` to **Canada Premium** route, set CallerID Number to `5878853001`, set SIP Display Name to `BOOKFRONT` in Mac (`Telephone`/`Linphone`) & iPad (`VoIP.ms Softphone`/`Groundwire`), and ring 3 real phones (Rogers, Telus, Bell/Android). **Stop and swap to `587-885-3003` if any stale business name or spam warning appears.** Once clean, set `_ipad` CallerID Number to `5878853001` too. | `owner` |
| 4 | [ ] VoIP.ms SMS + URL Callback on new DID | Enable SMS/MMS on `587-885-3001`, enable SMS-to-email (`hello@bookfront.ca`), and paste the existing `/api/sms/voipms?secret=...` URL Callback (Section 3.2). Keep the exact same callback + email forward active on `403-713-1007`. | `owner` |
| **Phase 2 — Wire Server SMS, Callback Guard & Retell** | | | |
| 5 | [ ] VoIP.ms `_retell` sub-account + Retell SIP import | Create free sub-account `xxxxxx_retell` (`vancouver1.voip.ms`, CallerID `5878853001`, Canada Premium route, CA/US only). Import `+15878853001` in Retell (`Phone Numbers → Import via SIP trunking`, termination `vancouver1.voip.ms`) for outbound Retell calls; leave inbound on VoIP.ms Ring Group (Section 3.4). | `owner` + `HQ` |
| 6 | [ ] Test & Live server `.env` (`/opt/bookfront-test/.env`, `/opt/bookfront/.env`) | Set `VOIPMS_DID=5878853001` and add `+14037131007` to `CALLBACK_OWN_NUMBERS` (so `lib/callback/logic.ts` blocks both `587` and `403` from triggering 855 auto-callbacks during the overlap). Run `docker compose up -d --force-recreate`. | `HQ` |
| 7 | [ ] Live SMS round-trip check | From personal cell, text `STOP` then `START` to `587-885-3001` (confirm instant Bookfront opt-out/opt-in reply and email forward), and send one `/leads` test info SMS to owner's cell. | `owner` + `HQ` |
| **Phase 3 — Repo Code, Tests, Docs & Media Swap (One Atomic Deploy)** | | | |
| 8 | [ ] Core phone constant (`lib/pricing.ts:172-173`) | Update `contactPhoneDisplay: "587-885-3001"` and `contactPhoneHref: "tel:+15878853001"` (updates Home, `/pricing`, `/about#contact`, all 12 `/leads` info SMS templates, `/leads` info emails, and `/leads` call guide). | `code job` |
| 9 | [ ] Royal Fades demo & `/demos` artwork (`lib/clients/royal-fades.ts:153`, `public/portal/book-royal-fades.svg:18`) | Update `(403) 713-1007` → `(587) 885-3001` in both files. | `code job` |
| 10 | [ ] Unit tests & sample previews | Update the 5 literal assertions (`lib/i18n/copy-consistency.test.ts:110`, `lib/i18n/pricing-table.test.ts:177`, `lib/p12-review-round2.test.ts:51,56`, `lib/site/booking-action.test.ts:40`, `tests/unit/p18-royalfades-booking-page.test.ts:30`), sample strings in `lib/leads/text-info.test.ts`, `tests/unit/{lead-email-html,leads-call-lists,leads-text-info-route}.test.ts`, `.env.example:159`, and regenerate `docs/review/lead-email-sample.html`. | `code job` |
| 11 | [ ] Retell Knowledge Base docs & live Retell KB (`knowledge_base_48f0bcacabe3c743`) | Update `docs/retell-knowledge-base.md:15` and `docs/retell/kb-2026-12-23.txt:15` (`403-713-1007` → `587-885-3001`), then upload the updated KB source in Retell and verify with one web test call ("What is Harry's direct Calgary number?"). | `code job` + `HQ` / `owner` |
| 12 | [ ] Internal call guides & docs | Update `docs/06-pricing.md:29`, `docs/22-call-cheat-sheet.md:67`, `docs/guides/calls/01-how-bookfront-works.md:75`, `docs/23-voipms-setup.md`, `docs/research/2026-11-25-{calling-setup,cold-call-opening}.md`, and `docs/outreach/2026-12-14-call-followup-email.md` (template note for future batches) + Notion call-guide mirror. | `code job` + `HQ` |
| 13 | [ ] HQ Settings custom email template check (`app_settings.lead_email_template`) | Check `GET /api/hq/settings` on live to confirm no custom saved lead-email block contains `403-713-1007` (the `contact` line itself comes from `PRICING.contactPhoneDisplay` in code). | `HQ` |
| 14 | [ ] Deploy site to TEST, verify, then release to LIVE (`bookfront.ca`) | Build & deploy (`git pull && docker compose up -d --build`), verify `/`, `/pricing`, `/about#contact`, `/s/royal-fades`, `/book/royal-fades`, `/demos`, and `/leads` preview show `587-885-3001`. Purge Cloudflare cache if cached HTML still shows `403`. | `HQ` + `owner` OK |
| 15 | [ ] Social video outros & queued reels (`media/social-hooks/outro-ca/index.html:57`, `outro/index.html:41`) | Update `403-713-1007` → `587-885-3001`, re-render `bookfront-outro-ca.mp4` and `bookfront-outro.mp4`, and re-concat the final 2.5 s on unposted videos in `renders/old-refresh/` and `batch-2026-12-24/` (`WEB-169`). Re-run `scripts/social/week2-media.mjs` only if re-shooting week-2 site captures (`media/social-wk2/`). | `code job` |
| 16 | [ ] Printable flyers & business cards (`media/print/render.mjs:100,124`, `clinic-bw.mjs:64`, 6 HTML/PDF/PNG sets) | Update `403-713-1007` → `587-885-3001` alongside `WEB-166` (`50NY2027` / `Jan 31`) and re-render all PDFs/PNGs. Recycle or hold any unprinted `403` paper copies. | `code job` + `owner` |
| **Phase 4 — External Profiles & Caller-Reputation Registries** | | | |
| 17 | [ ] Caller-ID & anti-spam registries (`Free Caller Registry`, `Hiya`, `First Orion`, `TNS`) | Submit `+15878853001` as **Bookfront / Tru Agentic AI Inc.** (`https://bookfront.ca`) at `freecallerregistry.com` and Hiya's business portal so carrier analytics engines mark it legitimate. | `owner` |
| 18 | [ ] Truecaller (`Truecaller for Business` / number profile) | Register/claim `+15878853001` under **Bookfront** at `business.truecaller.com` (prevents crowd-sourced mislabelling like `"Riada Sales"`). Once `403` is retired, ignore the old `403` Truecaller edit. | `owner` |
| 19 | [ ] Google Business Profile | Update Bookfront's primary/secondary contact phone if `403-713-1007` is listed (keep `(855) 772-2650` or set `587-885-3001` as local Calgary line). | `owner` |
| 20 | [ ] Facebook Page (`Bookfront`), Instagram (`@bookfront.ca`), & Meta Lead Ads | Update Page *About → Contact info* phone, Instagram *Edit profile → Contact options* phone button, and any active Meta Lead Ad copy/forms referencing `403`. | `owner` |
| 21 | [ ] Stripe Dashboard (live `acct_1Ub6vtGWsxNM1ILC` + test sandbox) | Check *Settings → Business → Public details → Support phone number* (printed on Stripe receipts/invoices); update to `587-885-3001` (or `(855) 772-2650`) if `403-713-1007` is entered there. | `owner` |
| 22 | [ ] Zoho Mail (`hello@bookfront.ca`, `contact@`, `support@`) & personal email signatures | Update email signatures and any saved reply templates in Zoho Mail web + mobile app. | `owner` |
| 23 | [ ] Cal.com (`15min` & 30-min demo event types) | Check event descriptions and confirmation notes at `cal.com/harpreet-singh-qs7u6a` for any `403-713-1007` mention; replace with `587-885-3001`. | `owner` |
| 24 | [ ] HQ dashboard / internal notes (`_HQ/cards/bf-caller-name.md`, contacts) | Record `587-885-3001` as active VoIP.ms DID, save `587-885-3001` in personal phone contacts as `Bookfront (587)`, and note cut-over date + 60-day earliest release date for `403-713-1007`. | `HQ` + `owner` |
| **Phase 5 — Overlap Soak & Final Release Gate (`403-713-1007`)** | | | |
| 25 | [ ] 60-day forwarding overlap on `403-713-1007` | Keep `403-713-1007` routed to `Sales Devices` Ring Group + Voicemail + SMS-to-email for **at least 60 days** after the last `403` call/email/video (cost: US$0.85/mo ≈ C$1.22/mo). If anyone calls/texts `403`, reply from `587-885-3001`. | `owner` |
| 26 | [ ] Pre-release verification audit | Confirm items `1`–`25` are all `[x]`, `git grep "713-1007"` returns zero active code/media matches, and VoIP.ms *CDR* + *SMS Message Centre* show zero real inbound prospect calls/texts to `403-713-1007` in the past 30 days. | `HQ` + `owner` |
| 27 | [ ] Release `403-713-1007` & tidy `CALLBACK_OWN_NUMBERS` | In VoIP.ms *DID Numbers → Manage DID(s)*, delete/cancel `403-713-1007`, and remove `+14037131007` from `CALLBACK_OWN_NUMBERS` in `/opt/bookfront/.env`. | `owner` + `HQ` |

---

## 2. Candidate Numbers (`587.885.3001` vs `587.885.3003`): Pre-Buy Checks & Recommendation

### What We Checked Already (24 Dec 2026)

- **Exchange & carrier:** Both `587-885-3001` and `587-885-3003` belong to **NPA 587 / NXX 885**, Rate Centre **Calgary, AB**, assigned to Canadian competitive local exchange carrier (CLEC) **ISP Telecom Inc.** (a fixed-line wholesale carrier block used by VoIP.ms).
- **Public web & directory footprint:** Exact-match searches across `587-885-3001`, `587.885.3001`, `5878853001` and `587-885-3003`, `587.885.3003`, `5878853003` returned **zero indexed business websites, old YellowPages/411 listings, or public scam-complaint threads**.

### How to Check Both Candidates Before Buying (5 Minutes, Free / ~US$0.02)

Web search alone does **not** see carrier LIDB/CNAM databases or Truecaller's app database (which is how `403-713-1007` showed `"Riada Sales"`). Run these 5 checks on **both** `587-885-3001` and `587-885-3003` right before clicking Order:

1. **VoIP.ms portal availability:** Log in to `voip.ms` → **DID Numbers → Order DID(s)** → **Canada → Alberta → Calgary** → search `587-885-3001` and `587-885-3003` to confirm one or both are still in stock today.
2. **Carrier CNAM / LIDB lookup (catches stale carrier names like `"Riada Sales"`):**
   - **Best (uses our existing Twilio account, US$0.01/lookup):** In Twilio Console → **Monitor → Lookup** (or HQ runs `twilio api:lookups:v2:phone-numbers:fetch --phone-number +15878853001 --fields caller_name`), inspect `caller_name`. You want **blank / `null`** (no stale company name).
   - **Free web alternatives:** `calleridtest.com` or `telnyx.com/number-lookup` (free tier shows carrier + CNAM string if registered in North American LIDB).
3. **Truecaller lookup (free — catches crowd-sourced Android/iPhone overlays):** Sign in at `truecaller.com` (or the Truecaller mobile app) and search `+15878853001` and `+15878853003`. Reject any number that already displays someone else's business name or a red `"Spam"` badge.
4. **Robocall & spam-report lookups (free):**
   - `https://www.nomorobo.com/lookup/587-885-3001` (and `-3003`) — must say *Not a Robocaller* / no reports.
   - `https://www.canada411.ca` (reverse phone tab) and `https://www.shouldianswer.com/phone-number/5878853001` — confirm no prior subscriber or telemarketer complaints.
5. **The definitive C$1.22 live-phone test (catches Hiya / Samsung Smart Call / Rogers-Bell-Telus filters):** Hiya does not offer an anonymous public lookup page. Because VoIP.ms charges **$0 setup** and **US$0.85 (~C$1.22)** for the first month, order your winner and immediately ring 3 real phones (ideally one **Rogers/Fido**, one **Telus/Koodo**, and one **Bell/Virgin or Samsung Android** with Smart Call on) **before updating a single website file**. If all 3 show either `BOOKFRONT` or a clean `587-885-3001 · Calgary, AB` with no spam warning, lock it in.

### Recommendation: Pick **`587-885-3001`** (with `587-885-3003` as Backup)

- **Why `587-885-3001` wins:**
  1. **Sounds like an established main office line ("Line 1"):** Ending in `-3001` signals a primary business switchboard rather than an extension.
  2. **Clearer when spoken out loud on voicemails and cold calls:** Saying *"five-eight-seven, eight-eight-five, three-thousand-one"* (or *"three-oh-oh-one"*) has a crisp, distinct final consonant (`one`), whereas callers jotting down `3003` at speed occasionally confuse *"three-oh-oh-three"* with `3030` or `3303`.
  3. **Zero public web footprint today**, and `587` has been Calgary's everyday overlay alongside `403` since 2008, so every local shop owner recognizes it immediately as a local Calgary number.
- **One telecom nuance to check during Step 1:** In 100-number DID blocks (`3000`–`3099`), `-3000` and `-3001` are the very first numbers assigned, so `3001` has a slightly higher chance than `3003` of having been used years ago by a previous business in Truecaller or LIDB. If `587-885-3001` returns *any* old name in Twilio Lookup or Truecaller and `587-885-3003` is blank, pick **`587-885-3003`** — its palindrome ending (`3-0-0-3`) is still very easy to remember visually on flyers and video end-cards.

---

## 3. Step-by-Step Setup, Retell Connection, Overlap & Release Plan

### 3.1 Order the DID on VoIP.ms & Route Inbound Voice

1. In `voip.ms` → **DID Numbers → Order DID(s)** → **Canada → Alberta → Calgary**.
2. Find **`587-885-3001`** and click **Order**:
   - **Billing Plan:** **Pay Per Minute** (US$0.85/mo + US$0.009/min inbound — far cheaper for callback/sales volume than the US$4.25/mo flat-rate plan).
   - **DID Point of Presence (POP):** **`vancouver1.voip.ms`** *(must match the POP server configured on your `_mac` and `_ipad` sub-accounts in `docs/research/2026-11-25-calling-setup.md`, or inbound calls will not ring your apps)*.
   - **Routing:** **Ring Group** → `Sales Devices` (`_mac` + `_ipad`).
   - **Ring Time:** `25 seconds`.
   - **Failover Options (Busy / Unreachable / No Answer):** all three set to your **Bookfront Voicemail** box (with email audio attachment to `hello@bookfront.ca`).
   - **Inbound CNAM Lookup:** leave **Off** (saves US$0.008 per incoming call; optional). **E911:** leave **Off** unless used as a primary home/office emergency telephone (saves US$1.50/mo).

### 3.2 Enable SMS & Connect Bookfront's `STOP`/`START` Webhook

1. Go to **DID Numbers → Manage DID(s)** → click **Edit** (pencil icon) on **`587-885-3001`**.
2. Scroll to **Message Service (SMS/MMS)**:
   - Tick **Enable SMS/MMS** ($0/mo fee).
   - Tick **Send SMS/MMS message to email** and enter **`hello@bookfront.ca`** so every prospect text reply lands straight in your Zoho inbox.
   - Tick **SMS URL Callback** (GET request) and paste the exact same URL already set on your `403` number (replacing `YOUR_SECRET` with `VOIPMS_CALLBACK_SECRET` from `/opt/bookfront/.env`, keeping `{FROM}`, `{TO}`, `{MESSAGE}`, `{ID}` literal):
     ```text
     https://bookfront.ca/api/sms/voipms?secret=YOUR_SECRET&from={FROM}&to={TO}&message={MESSAGE}&id={ID}
     ```
   - Click **Apply Changes**.

### 3.3 Set Caller Name `"BOOKFRONT"` & Register Reputation (How CNAM Works in Canada)

Canadian CNAM works differently from the United States: **VoIP.ms cannot write a Canadian DID into a single centralized national CNAM database from the portal** (their $10 portal CNAM storage tool is US-only). Instead, getting `"BOOKFRONT"` (or a clean, spam-free local number) on Canadian phones uses **two free layers**:

1. **Layer 1 — Outbound SIP Display Name + Canada Premium Route (VoIP.ms + softphones):**
   - In `voip.ms` → **Sub Accounts → Manage Sub Accounts** → edit `_mac` and `_ipad`:
     - Set **CallerID Number** to **`5878853001`** (10 digits, no dashes or `+1`).
     - Set **Routing / International Route** for Canada to **Premium** (**US$0.009/min** instead of Value at US$0.0052/min — VoIP.ms's wiki notes Premium preserves Caller ID headers most reliably across Canadian interconnects).
   - In your calling apps (`Telephone` or `Linphone` on Mac; `VoIP.ms Softphone` or `Groundwire` on iPad), set **Display Name / Caller ID Name** to:
     ```text
     BOOKFRONT
     ```
     *(VoIP.ms Canadian SIP header rule: **max 15 characters, ALL CAPS, ASCII letters/spaces only, no punctuation**.)*
   - **What recipients will see:** Most Calgary landlines, office PBXs, and VoIP phones display **`BOOKFRONT`** + `587-885-3001`. Major Canadian wireless networks (Rogers, Bell, Telus) frequently strip off-net SIP display names and show **`+1 (587) 885-3001` · `Calgary, AB`** — which is clean, local, and vastly better than a stale `"Riada Sales"` tag.
2. **Layer 2 — Register with Carrier Spam Engines & Truecaller ($0):**
   - **Free Caller Registry (`https://www.freecallerregistry.com`):** Register `+15878853001` under **Tru Agentic AI Inc. (DBA Bookfront)**, website `https://bookfront.ca`, category *Business Services*. One submission pushes to **Hiya**, **First Orion**, and **Transaction Network Services (TNS)** (helps Samsung Smart Call and cross-border/roaming Hiya filters).
   - **Hiya Business Portal (`https://www.hiya.com/products/connect` / call-label feedback):** Confirm `+15878853001` has no negative label.
   - **Truecaller for Business (`https://business.truecaller.com` or verified number profile):** Claim `+15878853001` as **Bookfront** right away so Android Truecaller users see **Bookfront** and no user can crowd-label it later.

### 3.4 Connect `587-885-3001` to Retell AI (Outbound Voice + How SMS Works)

> **Critical technical fact (checked against Retell AI docs, Dec 2026):** SIP trunks carry **voice only (SIP + RTP audio)**. Retell AI does **not** send or receive SMS over an imported VoIP.ms SIP trunk. Voice goes over SIP; SMS stays on our existing VoIP.ms REST API (`lib/sms.ts`).

1. **Create a dedicated VoIP.ms sub-account for Retell (never share `_mac` or `_ipad`):**
   - In `voip.ms` → **Sub Accounts → Create Sub Account**:
     - Username: `xxxxxx_retell` (strong random SIP password; keep out of Git).
     - Authentication Type: **User/Password Authentication**.
     - Device Type: **IP PBX Server / Asterisk / Softswitch**.
     - CallerID Number: **`5878853001`**.
     - Route: **Canada Premium**; **International Calls:** Disabled (Canada & US only, as a cost/fraud guard).
     - POP restriction: **`vancouver1.voip.ms`**.
2. **Import `+15878853001` into Retell for Outbound Voice:**
   - In **Retell Dashboard → Phone Numbers → Add Number (`+`) → Import via SIP trunking**:
     - **Phone Number:** `+15878853001` (strict E.164, no spaces/dashes).
     - **Termination URI:** `vancouver1.voip.ms`
     - **SIP Trunk Auth Username:** `xxxxxx_retell`
     - **SIP Trunk Auth Password:** *(the `_retell` SIP password)*
     - **Nickname:** `Bookfront Calgary 587 (Outbound)`
   - Click **Test SIP Connection** / save.
   - **Inbound routing choice:** Keep inbound calls to `587-885-3001` ringing **Harry's `Sales Devices` Ring Group + Voicemail** in VoIP.ms (since `(855) 772-2650` is Bookfront's AI receptionist line and `587-885-3001` is Harry's direct Calgary line). Leave **Inbound Agent** set to *None* in Retell.
     - *(Optional later: if you ever want a Retell AI agent to answer inbound calls on `587-885-3001` too, create a VoIP.ms **SIP URI** pointing to `sip:sip.retellai.com;transport=tcp`, whitelist Retell's signaling IP blocks `18.98.16.120/30`, `143.223.88.0/21`, and `161.115.160.0/19`, route the DID to that SIP URI in VoIP.ms, and bind an Inbound Agent in Retell.)*
   - **Placing outbound Retell calls from `587`:** Call `POST https://api.retellai.com/v2/create-phone-call` with `"from_number": "+15878853001"` and `"override_agent_id"`. Note that VoIP.ms passes the sub-account's numeric Caller ID (`5878853001`); set `"BOOKFRONT"` in Retell's SIP `From` display name if supported or rely on clean numeric Caller ID + Layer 2 registries above.
3. **Connect Outbound & Inbound SMS on `587-885-3001`:**
   - **App & `/leads` SMS (already built):** HQ updates `VOIPMS_DID=5878853001` in `/opt/bookfront/.env` (and `/opt/bookfront-test/.env`) and restarts the container (`docker compose up -d --force-recreate`). `VOIPMS_API_USER`, `VOIPMS_API_PASSWORD`, server IP `72.61.11.37` allow-list, and `VOIPMS_CALLBACK_SECRET` do **not** change — they are account-wide on VoIP.ms. Every `/leads` *"Text them the info"* SMS, 30-minute `/demo-shop` SMS, and inbound `STOP`/`START`/`HELP` reply immediately uses `587-885-3001`.
   - **If a Retell voice agent ever needs to send an SMS from `587-885-3001`:** Add a Retell **Custom Tool** (HTTP POST webhook to a signed `/api/...` route on `bookfront.ca`) that calls our existing `sendSmsVoipms(callerE164, message)` helper (observing CASL verbal/opt-in consent and VoIP.ms's 100 API SMS/day default cap).
4. **Update Retell's Knowledge Base (`knowledge_base_48f0bcacabe3c743`):**
   - Replace `403-713-1007` with `587-885-3001` in `docs/retell-knowledge-base.md` and `docs/retell/kb-2026-12-23.txt`, upload the refreshed KB text source in Retell so the `(855) 772-2650` AI receptionist quotes `587-885-3001`, and test in Retell Web Call.

### 3.5 Keep `403-713-1007` Forwarding During the Switch

- **How to forward `403-713-1007` with zero extra per-minute leg cost:** Do **not** use PSTN call forwarding (`403` → external dial to `587`), which bills two voice legs on every call. Instead, simply **leave `403-713-1007` active in `DID Numbers → Manage DID(s)` routed to the exact same `Sales Devices` Ring Group + Bookfront Voicemail failover**, and leave **SMS-to-email (`hello@bookfront.ca`) + the `/api/sms/voipms` URL Callback** turned on.
  - Any prospect calling `403-713-1007` from an older December email, text, or reel still rings your MacBook + iPad and goes to Bookfront Voicemail if unanswered.
  - Any prospect texting `403-713-1007` lands in `hello@bookfront.ca` (and `STOP` still writes to `sms_optouts` in Supabase via `/api/sms/voipms`). Reply to them from `587-885-3001` (or email).
- **Prevent an 855 auto-callback loop (`WEB-132`):** Once `VOIPMS_DID` in `/opt/bookfront/.env` changes from `4037131007` to `5878853001`, `ownNumbers()` (`lib/callback/logic.ts:71`) automatically protects `5878853001` — so HQ must add `CALLBACK_OWN_NUMBERS=+14037131007` in `.env` until `403-713-1007` is cancelled.

### 3.6 Release Gate for `403-713-1007` (Owner's Rule)

Release `403-713-1007` in VoIP.ms (`DID Numbers → Manage DID(s) → Delete DID`) **only when all four conditions are true**:

1. Every checklist row `1`–`26` in Section 1 is ticked `[x]`.
2. `git grep -E "713.?1007"` across `app/`, `components/`, `lib/`, `public/`, `media/print/`, and `media/social-hooks/outro*` returns zero live references.
3. **At least 60 days** have passed since the last outbound cold call, email, SMS, or social post displaying `403-713-1007` (satisfies the CRTC Telemarketing Rule that a callback number given on a call must stay valid and answered by a person or voicemail for 60 days).
4. VoIP.ms **Call Detail Records (CDR)** and **SMS Message Centre** filtered to `4037131007` show **zero legitimate prospect calls or texts over the trailing 30 days**.

---

## 4. Cost Breakdown (Dec 2026)

_VoIP.ms and Retell bill in **USD** from prepaid balances (already funded on both accounts). CAD equivalents use the Bank of Canada rate on **23 December 2026: 1 USD = 1.4377 CAD**._

| Item | Setup fee | Monthly fee | Usage rate | Notes |
|---|---:|---:|---|---|
| **New Calgary `587` DID on VoIP.ms** (Pay-Per-Minute) | **US$0.00** (C$0.00) | **US$0.85/mo** (**C$1.22/mo**) *(up to US$1.10 / C$1.58 by tier)* | **US$0.009/min** (C$0.013/min) inbound | Flat-rate unlimited inbound option is US$4.25/mo (C$6.11/mo); Pay-Per-Minute is cheaper under ~375 inbound min/mo. |
| **Outbound calling on VoIP.ms** (Canada Premium route) | **US$0.00** | **US$0.00/mo** | **US$0.009/min** (**C$0.013/min**) | Recommended over Value route (US$0.0052/min ≈ C$0.0075/min) for clean Caller ID delivery in Canada. |
| **SMS on the `587` DID** (VoIP.ms portal + REST API) | **US$0.00** | **US$0.00/mo** | **US$0.0075/SMS** (**C$0.011/SMS**) in or out | Messages >160 chars or MMS bill at US$0.02 (C$0.029). Default API cap is 100 SMS/day (ticket raises it). |
| **Outbound Caller Name `"BOOKFRONT"` + Registries** (SIP header, Free Caller Registry, Hiya, Truecaller) | **US$0.00** | **US$0.00/mo** | **US$0.00** | Leave optional VoIP.ms *Inbound* CNAM Lookup (US$0.008/call) and E911 (US$1.50/mo) **Off**. |
| **Pre-purchase Twilio Lookup CNAM check** (2 candidate DIDs) | **US$0.02** (C$0.03) | **US$0.00/mo** | One-off (`2 × US$0.01`) | Optional if using free web CNAM check; recommended to catch stale LIDB names before ordering. |
| **Retell AI Custom Telephony SIP import** (`+15878853001`) | **US$0.00** | **US$0.00/mo** | **~US$0.11/min** (C$0.16/min) Retell Standard voice + **US$0.009/min** VoIP.ms leg = **~C$0.17/min** | Billed only when a Retell AI agent places/answers a call on `587`. Manual softphone calls do **not** touch Retell. |
| **Keeping `403-713-1007` forwarding during 60-day overlap** (shared VoIP.ms Ring Group + SMS inbox) | **US$0.00** | **US$0.85/mo** (**C$1.22/mo**) | US$0.009/min on any answered straggler call | **~C$2.44 total for a 60-day overlap**, then drops back to C$0.00 once `403` is released. |
| **Total steady-state fixed cost (after `403` is released)** | **C$0.00** *(+C$0.03 lookup)* | **US$0.85/mo (C$1.22/mo)** | ~1.3¢ CAD/min voice · ~1.1¢ CAD/SMS | Net monthly change after overlap ends: **$0 difference** vs keeping the `403` DID. |

---

## 5. Sources (Checked December 2026)

1. **VoIP.ms Canadian Local DID, Per-Minute & SMS Pricing:** [VoIP.ms — Canada DID Rates](https://voip.ms/en/rates/canada), [VoIP.ms — Princing & Pay-As-You-Go Overview](https://voip.ms/en/rates), and [VoIP.ms Wiki — Extra Services Costs](https://wiki.voip.ms/article/Extra_Services_Costs) (checked 24 Dec 2026: $0 setup, local Canadian DIDs from US$0.85–$1.10/mo Pay-Per-Minute or US$4.25/mo flat rate, inbound US$0.009/min, Canada outbound Value US$0.0052/min / Premium US$0.009/min, SMS US$0.0075/msg, MMS US$0.02/msg).
2. **VoIP.ms Canadian Outbound Caller ID / CNAM & SMS Rules:** [VoIP.ms Wiki — Caller ID](https://wiki.voip.ms/article/Caller_ID) (Canadian CNAM passed via device SIP display header, max 15 uppercase ASCII chars, $0 fee; portal CNAM storage is US-only) and [VoIP.ms Wiki — SMS-MMS](https://wiki.voip.ms/article/SMS-MMS) (URL Callback variables, 100 API SMS/day default cap; checked Dec 2026).
3. **Calgary `587-885` Exchange Assignment:** Canadian Numbering Administrator (`cnac.ca`) / CO Code lookup for **NPA 587 – NXX 885** (Rate Centre: Calgary, AB; LEC: **ISP Telecom Inc.**; checked 24 Dec 2026).
4. **Retell AI Custom Telephony (SIP Trunking) & Pricing:** [Retell AI Docs — Custom Telephony / Import Phone Number](https://docs.retellai.com/deploy/custom-telephony) (origination `sip:sip.retellai.com;transport=tcp`, signaling IP blocks `18.98.16.120/30`, `143.223.88.0/21`, `161.115.160.0/19`, termination URI + SIP credentials, voice-only SIP trunking) and [Retell AI Pricing](https://www.retellai.com/pricing) (~US$0.11/min Standard voice with custom telephony, $0/mo imported SIP number; checked Dec 2026).
5. **Caller Reputation & Spam Mitigation Registries:** [Free Caller Registry](https://www.freecallerregistry.com) (First Orion, Hiya, TNS joint North American business registration), [Truecaller for Business](https://business.truecaller.com), and [Nomorobo Number Lookup](https://www.nomorobo.com) (checked 24 Dec 2026).
6. **CRTC 60-Day Callback Number Validity:** [CRTC Unsolicited Telecommunications Rules](https://crtc.gc.ca/eng/trules-reglest.htm) (callback number provided on telemarketing/ADAD calls must remain valid and answered by a live person or voicemail for at least 60 days; cross-referenced with `docs/research/2026-11-25-cold-call-opening.md` and `docs/specs/WEB-132-callback-demo.md`).
7. **USD → CAD Exchange Rate:** [Bank of Canada — Daily Exchange Rates Lookup](https://www.bankofcanada.ca/rates/exchange/daily-exchange-rates-lookup/) (**23 December 2026: 1 USD = 1.4377 CAD**, latest published business day as of 24 Dec 2026).
