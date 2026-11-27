# Learnings: every decision already made

_Run 48, 2026-11-27. One line each, with the source. If a line here disagrees with the source, the source wins. Reuse these; do not re-ask the owner._

## Design
- **Light mode = Warm paper + brass ("C"); dark mode = Townhome stone ("B").** Header switch beside Language; follows the device setting, saved in `localStorage` (`bookfront_theme`). D-009, `docs/research/2026-11-24-palette-options.md`, `lib/theme.ts`.
- **Light tokens:** page `#F6F0E6`, button `#9D3459` (white label 6.84:1). **Dark tokens:** page `#14110E`, brass button `#C4A265` (dark label 7.80:1). `app/globals.css` `:root`.
- **Contrast bar is WCAG AA:** 4.5:1 text, 3:1 large text and control edges. Check with `lib/site/contrast.ts`. Never use gold `#C9892D` or brass `#D8B678` as text on cream.
- **Body text is 18 px** (was 16). D-009.
- **Fonts:** Unbounded (display) + Onest (body), (variable fonts). `app/globals.css` `--font-display`, `--font-body`.
- **Glass theme, scroll motion with the `motion` library.** ADR 0006, `docs/11-glass-theme.md`.
- **Each trade gets its own palette class** (`theme-barber`, `theme-dental`, `theme-nail`, `theme-auto`, `theme-realty`); anything else falls back to barber. `components/site/TenantSitePage.tsx` `KIND_THEME`.
- **Two site looks:** animated scroll template (barber, dental, nail, auto, realty demos) and the plain "simple" template (`SimpleSitePage`, `TenantSite.simple`). The simple one suits the $50 Custom Website plan.
- **No style picker, no hero video.** Animation or video is a "Custom" request, extra work may cost extra. D-003.
- **Mobile first, test at 380 px; 0 px horizontal overflow.** CLAUDE.md rule 5.
- **Plan tiles sit in a grid with an animated upgrade; "Recommended" badge removed, each card has a "Best for" line.** ADR 0019, run 35.

## Product and copy
- **Three plans only:** Custom Website, Custom Website + Booking, Custom AI Receptionist (AI always includes booking). D-002, D-004, D-005, `lib/pricing.ts`.
- **Add-ons sit under the tiles as checkboxes, plus a "Custom" free-text option.** D-004.
- **Customers have no login.** Stripe emails receipts; they email us. CLAUDE.md.
- **Canadian spelling; EN/FR/ES for all marketing copy.** CLAUDE.md rule 9, ADR 0007. Client sites: the template's own words follow `lang`; shop content is in the shop's language (Paws Pantry has an FR twin).
- **Home says "Websites from $20/mo"; exact prices live on `/pricing` only.** CLAUDE.md.
- **Minimal personal data:** name, phone, email, appointments. No health notes, no card data. Rule 8.
- **Sites are not indexed unless on bookfront.ca; tenant pages are `noindex`.** `proxy.ts`, WEB-083.

## Pricing
- **Prices:** Website $500 then $50/mo · Website + Booking $1,000 then $130/mo (+$50 and $20/mo per extra team member) · AI Receptionist $2,000 then $450/mo. ADR 0021, 0022, `lib/pricing.ts`.
- **CHRISTMAS:** 60% off setup and monthly, prepaid 12 months, through 31 Dec 2026, cap 100 customers. Year 2 prepaid renewal 30% off. D-012, D-013, D-015, ADR 0027.
- **Open:** D-016 ($130 booking monthly), D-017 ($52 vs $50 CHRISTMAS booking monthly).
- **Packs never discounted:** 100 texts $5, 100 AI minutes $29. AI plan includes 500 texts, phone bookings. `docs/06-pricing.md`.
- **Refund:** full within 7 days (less use over 100 AI minutes or 100 texts), then cancel anytime, prorated, setup kept. ADR 0020.
- **Changes:** Website plan includes 1 small edit a month (about 15 min, no rollover); Booking plan 2 change requests; extra $25. D-014, ADR 0027.
- **Owner's build-time estimates:** Website 4–8 h, + Booking 8–16 h, AI up to 24 h. Run 47 side-by-side table: the CHRISTMAS setup pays about $25/h (Website 8 h or Booking 16 h) and $33/h (AI at 24 h).

## Texting
- **Booking texts go from a number in the shop's name, never a shared number.** D-008 (A): one number per shop; ask VoIP.ms in writing first; if they refuse automation, Twilio toll-free per shop. `docs/research/2026-11-24-voipms-sms-rules.md`.
- **VoIP.ms:** demo only so far (403 number, under 100 API texts/day). Rule: "no automation, telemarketing, bulk" in its extra-services terms. Do not put a paying shop on it until VoIP.ms replies in writing. D-008.
- **Twilio:** the approved Bookfront toll-free texts Bookfront's own account messages only; a shop needs its own verified number. `docs/19-twilio-toll-free-resubmission.md`.
- **Demo texts follow the appointment type:** 15-min call → Twilio, 30-min sample → VoIP.ms. ADR 0024.
- **Every text needs consent and STOP handling; texts are logged in `sms_log`.** `docs/20`, `lib/sms.ts`.
- **Cal.com webhook texts the booker (booked, rescheduled, cancelled; EN/FR/ES).** WEB-084 (live). It needs the booker's phone, so the Cal.com event must make Phone required.

## AI receptionist and calls
- **Retell is the voice platform.** Cost about C$0.16/min Standard (Estimate); 20 simultaneous calls per account, shared. `docs/06-pricing.md`.
- **2 calls at once per business.** The third forwards to the shop phone, or holds. ADR 0026 (replaced 5 in ADR 0025).
- **The agent only answers from its knowledge base; it must not invent facts, addresses or prices.** `docs/retell-royal-fades-agent.md`, `docs/retell-knowledge-base.md`.
- **Bookfront's own line (855) 772-2650 is AI only, never rings Harry.** Harry's route is the free 15-minute Cal.com call. ADR 0013, 0014.
- **Closed hours: the agent says "we're closed" and still books.** D-011, Retell v13.
- **Time zone for Retell: `America/Regina`** (same UTC-6 clock; Retell's Edmonton data was an hour behind). WEB-027.
- **Cal.com = Harry's own calls only so far.** How a shop's AI books into the shop's calendar is still open (ADR 0013 "Open", WEB-014). This playbook proposes Cal.com per shop for launch: see WEB-085 and D-018.
- **Keep the 10-minute call limit and watch per-minute spend.** ADR 0014.

## Booking engine and data
- **Double-booking impossible by constraint (GiST exclusion), not checks; UTC stored, slots in the tenant's IANA zone (default `America/Edmonton`); DST tested.** CLAUDE.md rules 3 and 4, ADR 0004.
- **Every tenant table has `tenant_id` + RLS.** ADR 0002.
- **Today a client site is a TypeScript file** (`lib/clients/<slug>.ts`, registered in `lib/site/get-site.ts`), rendered at `/s/<slug>`. The Supabase `sites.content` read is not wired (WEB-010); the tenant booking sheet has no save route. So "adding a customer never needs a deploy" is the goal, not yet true. See WEB-085.
- **Calendar feed is one-way iCal (free); two-way sync is a paid add-on later.** ADR 0010, WEB-018.

## Business rules
- **Scope guard:** if it does not help a business go live, take a booking or help Harry onboard them, it waits (parking lot). CLAUDE.md rule 1.
- **Domains:** customer picks subdomain, own domain, or "managed" at onboarding (`domainPreference`). Subdomain is free; a managed domain is bought for them (cost to confirm per order).
- **Ask Harry before:** deleting data, changing a deployed schema, spending money, touching DNS. CLAUDE.md.
- **Deploy:** test site first, then live; smoke test 12/12 on both; backup before every live deploy. `docs/16-deploy.md`, HQ 2026-11-27.
- **Email:** Zoho Mail Free for the hello@ mailbox. WEB-080.
- **Do not buy or sign up for anything unattended.** Team rules.
