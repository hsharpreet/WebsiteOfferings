# Legal traps in AI-built apps: what applies to Bookfront (Canada + US)

- From: owner on Telegram, 2026-11-27 05:11 UTC. They sent an Instagram reel (creator "Adilet", 70 s, "6 traps hiding in most AI-built apps") and said: "see if we need to follow any of the rules… keep the instructions… whatever are applicable to Canada and the US and how we can protect ourselves."
- HQ downloaded the reel and transcribed it locally (study copy in `VideosEditing/media/reference/`, gitignored), then checked each point against Bookfront's code on 2026-11-27.
- **Not legal advice.** The reel says the same. Before the first paid client, have a lawyer spend about an hour on the "Do now" list.

## The reel's 6 traps, and where Bookfront stands

| # | Reel's trap (mostly US/EU law) | Canadian equivalent | Bookfront today (checked in the code) | Risk |
|---|---|---|---|---|
| 1 | No age check at sign-up → COPPA (US, children under 13) | PIPEDA / Quebec Law 25: consent from minors needs a parent (Quebec: under 14) | We sell to **businesses**. Booking customers are adults or parents booking for a child. Terms don't say "you must be 18 / act for a business". | Low. Add one line to the Terms. |
| 2 | Google Fonts loaded from Google's servers → IP sent to Google (GDPR, Munich €100 case) | PIPEDA: disclose third parties that get personal info | ✅ Fonts are **self-hosted** (`@fontsource-variable/unbounded`, `onest` in `app/layout.tsx`). No `fonts.googleapis.com`. | None. Client sites built from the template must keep this. |
| 3 | Session replay recording keystrokes → wiretapping (California CIPA, US$5K per session) | PIPEDA / Law 25: covert collection needs consent | ✅ **No session replay** tool (no Hotjar/Clarity/PostHog/LogRocket). GA4 and Meta Pixel load only after the consent banner, live site only (`lib/analytics.ts`, `lib/meta-pixel.ts`). | None. **Never turn on** Clarity/Hotjar replay without consent + input masking. |
| 4 | Marketing email without unsubscribe or postal address → CAN-SPAM (US$53K per email) | **CASL**: every commercial email *and text* needs consent, sender name, **mailing address** and a working unsubscribe (acted on within 10 business days). Fines up to **C$10M per violation** for a business. | Only service emails/texts today. Texts handle STOP/HELP. **No postal address** anywhere in the site or emails. **Cold outreach to shops** (planned for sales) is where CASL bites. | **High**, as soon as we email shops or send a newsletter. |
| 5 | Subscription checkout without renewal terms next to the button → California auto-renewal law | Ontario/Quebec consumer laws (mostly consumers, not businesses); Competition Act (no hidden fees, "drip pricing") | ✅ Mostly fine: the form shows "Cancel anytime", the price from month 13 and the renewal price (`IntakeForm.tsx`); Terms say renewal is at the then-current rate with 30 days' notice. | Low. Make sure one line right above the **Pay** button says "Renews monthly at $X. Cancel anytime." |
| 6 | No registered DMCA agent (US$6) → lose safe harbour for user uploads (US$150K per image) | Canada uses **notice-and-notice** (Copyright Act): forward complaints, keep records. No registration. | Shops send their own photos for their sites. We don't host public user uploads. | Low. Add a "copyright complaints: hello@bookfront.ca" line. Register a DMCA agent only if we sell to US shops. |

## Extra rules that matter more for Bookfront than the reel's six

| Area | Rule | Status | Action |
|---|---|---|---|
| Privacy officer | PIPEDA: name the person accountable. Quebec Law 25: publish that person's title and contact (defaults to the CEO). | Not named in the Privacy page. | Add "Privacy officer: Harpreet (owner), hello@bookfront.ca". |
| Texts for shops (WEB-089, new toll-free) | CASL + carrier rules: express consent at booking, shop name in the text, STOP works. US numbers: **TCPA**, US$500–1,500 per unwanted text. | The plan already has "Bookfront for <Shop>:" + STOP. | Booking form: an unticked "Text me reminders" box; keep the consent record (time, IP, wording). |
| AI receptionist call recording | Canada: one-party consent, but PIPEDA requires telling the caller. US: about 12 states (incl. **California, Florida, Washington**) need **all-party** consent. | The Privacy page mentions recordings. | The agent's first line must say "This call may be recorded." Check the Retell greeting. |
| Shops' own sites | Each client site collects their customers' data, with **us as the service provider**. | No client agreement on data yet. | Add a short "data processing" section to the Terms (we process booking data on the shop's behalf, Canada-hosted where possible, deleted on cancel). |
| Quebec clients | Law 25 cookie consent + French. | Banner + FR exist. | Fine. |

## Do now (cheap, about 1 night of agent work + 10 min of the owner)
1. **Mailing address** in the site footer, every email footer and the Messaging page. CASL needs it, and so does any cold email. *Owner: which address? A virtual mailbox/UPS box is fine; avoid a home address.*
2. **Privacy officer** line in the Privacy page (EN/FR/ES).
3. **Terms:** "You must be 18+ and ordering for a business"; a copyright complaint line; a data-processing paragraph for shops.
4. **Pay button:** a renewal line right above it (EN/FR/ES).
5. **Cold-outreach rules** in `docs/playbook/`: only email shops whose email is **published** on their own site or Google listing, with an offer related to their business (CASL's "conspicuous publication" exemption); include name, address and an unsubscribe link; keep a do-not-contact list. **No bought lists. No cold texts, ever.**
6. **AI receptionist:** a recording notice in the greeting.

## Prompt to reuse (adapted from the reel, for Canada + US)
> Audit this app for: CASL (consent, sender ID, mailing address, unsubscribe in every commercial email/SMS), PIPEDA/Quebec Law 25 (privacy officer named, third parties disclosed, consent before analytics/pixels), no third-party font/CDN calls that leak IPs, no session replay without consent and masking, renewal terms next to every pay button, age/business-only line in the Terms, a copyright complaint contact, call-recording notice, and TCPA-safe texting (express consent, STOP). List what's missing with file paths, then fix it in EN/FR/ES.

## Sources
- Reel: instagram.com/reel/DdyqycEINNe (study only; claims as the creator stated them).
- Canadian rules from the statutes as HQ knows them (CASL S.C. 2010 c.23; PIPEDA; Quebec Act 25 of 2021; Copyright Act notice-and-notice, s.41.25; Competition Act drip pricing, 2022 amendments). Not re-checked on the web in this pass: confirm with a lawyer.
