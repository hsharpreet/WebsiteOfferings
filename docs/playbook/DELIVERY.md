# Delivery playbook: from "paid" to "live"

_Run 48, 2026-11-27. Plans: `docs/specs/WEB-085-client-template.md` (step numbers in brackets). Questions we ask: `INTAKE.md`. Owner-only tasks and costs: `OWNER-ACTIONS.md`. Hours are the owner's estimates (Website 4–8 h, + Booking 8–16 h, AI up to 24 h) split between **HQ/AI** (Claude: drafts, files, tests) and **Harry** (checks, accounts, calls). Elapsed days include waiting on the client and on vendors. Until the generator (steps 2–8) is built, add about 2 h to the first client of each plan. **Log real hours in the table at the bottom.**_

Rules that apply to all three: refund window is 7 days (ADR 0020), so show the client a preview early. Deploy test site first, then live (`docs/16-deploy.md`). Canadian spelling; EN/FR/ES as the client asked. Nothing is charged by us beyond the Stripe checkout they already paid.

## Generator and client files (WEB-085 steps 5–8)

- **Make the site file:** save the client's answers as `intake.json` (model: `docs/playbook/sample-intake.json`, a fake "Sample Salon" with a 555 number) in a working folder **outside git**, then run `node scripts/new-client.mjs <intake.json>`. It stops and lists what is missing, writes `lib/clients/<slug>.ts`, and refuses to overwrite an existing file unless `--force`. It prints the two lines to paste into `lib/site/get-site.ts` (import + `CLIENT_TENANTS` entry); it never edits that file. Look: `simple` for the Website plan; the animated look for Booking/AI when the type has a theme (barber, salon, nail, dental, auto), otherwise `simple` with booking on.
- **Draft EN/FR/ES copy (step 8):** run `node scripts/draft-copy.mjs <intake.json> [--client lib/clients/<slug>.ts] [--dry-run] [--force]`. Use `--dry-run` first to print the full prompt with **no API call** and no file writes. Without `--dry-run`, it uses the existing `ANTHROPIC_API_KEY` (never printed; fails cleanly if unset) and calls Claude Haiku (`ANTHROPIC_COPY_MODEL`, default `claude-haiku-5-5`) for hero headline + subline, 60–90 word about, 3–5 FAQ, and one blurb per service in **EN (Canadian spelling), FR, and ES**. Output is validated before writing (rejects missing languages, over-length fields, invented prices/years/awards, and US spellings not in the intake) and appended to the client file inside a clearly marked `// BEGIN DRAFT COPY` … `// END DRAFT COPY` (`export const draftCopy: DraftCopy`) block. It refuses to overwrite reviewed copy (no `DRAFT:` placeholder or `indexable: true`) or an existing `draftCopy` block unless `--force`. After Harry reviews the draft and moves the approved wording into `content` / `services` (and any twin FR/ES site), delete the `draftCopy` block before setting `indexable: true`.
- **Asset folder rule:** `public/clients/<slug>/` holds that client's files and nothing else. In `intake.json`, `logo` and `photos` are file names **relative to the folder holding `intake.json`** (or `--assets <dir>`); nothing outside that folder is read. The script copies the logo to `logo.<ext>` and each photo to `photo-<n>.webp` (1280 px wide) plus `photo-<n>-640.webp` (640 px) when `sharp` is installed (it is not a dependency of ours; without it the originals are copied as `photo-<n>.<ext>` and a note says so). Max 8 photos, logo under 200 KB, no client files under any other `public/` path. Only commit images the client sent for their own site; keep the raw intake and originals out of git.
- **Indexing:** a new client file has no `indexable` flag, so `/s/<slug>` is `noindex` (preview). At go-live set `indexable: true` in `lib/clients/<slug>.ts`: the page then gets `index, follow` and a canonical, and `/sitemap.xml` and `robots.txt` list it. This only takes effect on `bookfront.ca`; `bookfront-test` and any other host stay `noindex` and `Disallow: /` whatever the flag says.
- **Retell knowledge base (step 19):** `node scripts/new-retell-kb.mjs <intake.json> [--out file] [--stdout]`. Prints a prompt and knowledge base (facts, hours, services, booking policy, guardrails, D-011 closed-hours lines in English, French and Spanish, time zone America/Edmonton). No Retell API call. Without `--stdout` it also writes `docs/playbook/generated/<slug>-retell-kb.md`, which is gitignored. Keep a real client's file out of git. HQ pastes the text into Retell.

## Plan 1: Custom Website ($500 + $50/mo). Target 4–8 h of work, live in 2–3 days

| When | Who | What |
|---|---|---|
| **Day 0, paid** | HQ | Stripe webhook already saved the sign-up and emailed Harry. Create the card, open `intake.json` from the `/onboarding` answers. |
| Day 0 | Harry (10 min) | Send the gap message (`INTAKE.md` §4): logo, photos, colours, phone, holidays, tagline. Ask for the DNS owner if they want their own domain. |
| Day 0–1 | HQ (1.5 h) | Generate `lib/clients/<slug>.ts` [5], pick the palette [4], draft copy [8], resize assets [6]. Build the plain (`simple`) site, `booking: false`. |
| Day 1 | Harry (45 min) | Read the draft at 380 px on a phone, fix facts (prices, hours, spelling). |
| Day 1 | HQ (1 h) | Apply fixes, check contrast, lint/typecheck/tests, deploy to the test site, send the preview link (`noindex`). |
| Day 2 | Client | Approves (or sends one round of changes). |
| Day 2 | HQ + Harry (1 h) | Live deploy [10], smoke test. Site at `bookfront.ca/s/<slug>` or the free subdomain [11–12]. |
| Day 2–3 | Harry (30–60 min) | Own domain only: DNS records [13]. Add Google Business link, send the "your site is live" email. |

**Go-live checklist**
- [ ] Name, address, phone, hours, closed dates, services and prices match the intake (read each aloud).
- [ ] Palette passes 4.5:1; no horizontal overflow at 380 px; photos load; logo shows.
- [ ] Contact: tap-to-call works, directions open the right place, email address correct.
- [ ] Language(s) right; Canadian spelling.
- [ ] Not `noindex` when live; title and description set; sitemap includes it.
- [ ] Preview approved by the client in writing (email or text).
- [ ] Domain resolves with HTTPS (own domain: DNS records checked).
- [ ] Welcome message sent (`WEB-011`): what the plan includes, the 1 small edit a month, how to email us.
- [ ] Hours logged below.

## Plan 2: Custom Website + Booking ($1,000 + $130/mo). Target 8–16 h, live in 4–7 days

Everything in Plan 1, plus booking and texts. Start the long-lead items (number verification, Cal.com) on **Day 0**.

| When | Who | What |
|---|---|---|
| **Day 0** | Harry (30 min) | Gap message plus the booking questions (`INTAKE.md` 10, 13, 14, 29, 30). Start the **texts number** for the shop [17]: it can take days to verify. |
| Day 0–1 | Harry (1 h) | Create the client's Cal.com account or seat; one event per service from the intake (duration, buffer), Phone required, connect their Google Calendar [15]. |
| Day 1–2 | HQ (3–4 h) | Site as in Plan 1, with `bookingUrl` set so "Book" opens the Cal.com event [14]. Team tiles with each person's services. |
| Day 2 | HQ (1 h) | Webhook mapping so confirmation/reschedule/cancel texts use the shop's name and number [16]; reminders [18]. Test with a second shop's data. |
| Day 2–3 | Harry (1.5 h) | Test bookings end to end: book, reschedule, cancel from a real phone; check the text, the calendar entry and the client's email. Fix wording. |
| Day 3–4 | Client (30 min) | Walk-through (15-minute call): how bookings show in their calendar, how to block time off, how to reach us. |
| Day 4–7 | HQ + Harry (1 h) | Live deploy; domain; send the first real booking link to the client's customers. Watch the first bookings for 48 h. |

**Go-live checklist** (Plan 1 list, plus)
- [ ] Each service has an event in Cal.com with the right length, price in the description, buffer, notice and cancellation rules (default 4 h).
- [ ] Phone is required on every event (otherwise no text is sent, WEB-084 note).
- [ ] Their Google Calendar is connected and a test booking blocked the time.
- [ ] Shop hours in Cal.com match the site; closed dates added.
- [ ] Texts come from a number in the shop's name; consent line shown; STOP works; a test text arrived in English and (if used) French or Spanish.
- [ ] Reminder timing checked (`app/api/cron/reminders`).
- [ ] Extra team members counted for billing (+$50 and $20/mo each; D-004 / `lib/pricing.ts`).
- [ ] Client knows the 2 change requests a month.

## Plan 3: Custom AI Receptionist ($2,000 + $450/mo). Target up to 24 h, live in 7–10 days

Everything in Plan 2, plus the phone line. Phone-number setup and testing are the long poles.

| When | Who | What |
|---|---|---|
| **Day 0** | Harry (30 min) | Ask intake 5, 27, 28 (phone, fallback, after-hours). Start the texts number [17] and **buy the AI phone number** (`OWNER-ACTIONS.md`). |
| Day 0–2 | As Plan 2 | Site, Cal.com, texts. |
| Day 2–3 | HQ (3 h) | `node scripts/new-retell-kb.mjs <intake.json>` [19]: services, prices, hours, policy, guardrails, closed-hours line, EN/FR/ES. Paste into Retell. No API call. |
| Day 3 | Harry (1.5 h) | Create the Retell agent, attach the Cal.com tools and the number, set the overflow forward and call limits [20]. |
| Day 3–4 | HQ (1.5 h) | `ai_lines` row and routing [21]; two simultaneous calls cap (ADR 0026). |
| Day 4–5 | Harry + HQ (3 h) | Test calls [22]: 10-call script, fix the prompt, repeat until clean. Also a call during "closed hours" and a call in French. |
| Day 5–6 | Client (30 min) | Listen to 3 recordings, approve the greeting and the name pronunciation. |
| Day 6–10 | Harry (1 h) | Go-live [23]: shop forwards its line to the AI number (their carrier setting; we send the steps) or publishes the new number; confirm the overflow rings the shop. Watch calls for 48 h. |

**Go-live checklist** (Plan 2 list, plus)
- [ ] The agent states only facts from the knowledge base and says "I'll have the shop confirm" otherwise; no invented prices or addresses.
- [ ] Booking by phone lands in Cal.com, and the caller's number gets the confirmation text (phone must be captured: Retell must ask for it, run 49).
- [ ] Reschedule and cancel by phone work.
- [ ] After-hours: says closed, still books (D-011).
- [ ] Overflow: the 3rd simultaneous call forwards to the shop phone.
- [ ] 10-minute call limit set; Retell and Twilio/VoIP.ms low-balance alerts on (`docs/23`).
- [ ] The AI states it is an AI if asked, and recording/consent wording matches the Terms.
- [ ] Included: 500 minutes and 500 texts a month; client told what extra packs cost ($29 per 100 minutes, $5 per 100 texts).
- [ ] Recorded greeting and voice approved by the client.

## Hours log (fill in after each client; feeds D-012 and the 2027 prices)

| Client | Plan | Date paid | Date live | HQ hours | Harry hours | Notes (what was slow) |
|---|---|---|---|---|---|---|
| | | | | | | |
