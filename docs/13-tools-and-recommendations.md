# 13. Tools, vendors & recommendations

Running list of the external tools/vendors we've researched and recommended, what they cost,
and what Harry needs to do. Cross-references the ADRs for the "why".

## Payments — Stripe (ADR 0011)
**Decision:** take payment at the end of intake; show regular price, discount with code `CHRISTMAS`.
**What Harry must do (one-time, in the Stripe dashboard, test mode first):**
1. Create a Stripe account — Canada / CAD.
2. Create 4 prices: **Setup** $499 one-time · **Monthly** $125/mo · **AI receptionist** $99/mo · **Priority** $99 one-time.
3. Coupons: a **$300 amount-off** coupon for the one-time setup (gives exactly $199, leaves
   priority untouched) + a separate **60% percent-off** coupon for the go-live subscription
   ($125→$50, $247.50→$99). Attach a Promotion Code `CHRISTMAS` to them.
4. Paste the **test keys** (`sk_test_…`, `pk_test_…`) into `.env.local`; I wire the webhook secret.
5. For invoices/receipts: set business name, address and **GST/HST number** in Stripe. Alberta =
   **5% GST only** (no PST). Stripe emails receipts automatically. Register for GST/HST once you
   pass the **$30k/12-month** small-supplier threshold (confirm timing with an accountant).
**Status:** code Slices 1–2 built; Slices 3–4 blocked on the keys above (WEB-016).

## SMS & reminders — Twilio (WEB-012)
- Appointment confirmations + reminders. Canada SMS ≈ $1–3 per shop per month (per the pricing doc).
- One account also gives us the toll-free number below — one vendor, one bill.

## Toll-free "1-800" business number — Twilio (recommended)
| Option | Cost | Notes |
|---|---|---|
| **Twilio toll-free (CA)** | **~$2.15/mo** + ~$0.022/min inbound | Cheapest; same account as SMS. **Pick this.** |
| TollFreeForwarding.com | from ~$9/mo | Simple forwarding |
| Calilio | ~$12/user/mo | Bundled phone features |

A true `1-800` prefix is often exhausted — you'll likely get **1-833/844/855/877/888**, all
equally toll-free and authentic. The number can ring your phone now and the AI receptionist later.
Sources: [Twilio CA voice pricing](https://www.twilio.com/en-us/voice/pricing/ca) ·
[Calilio Canada toll-free 2026](https://www.calilio.com/blogs/best-toll-free-number-providers-in-canada) ·
[AVOXI comparison](https://www.avoxi.com/blog/canada-toll-free-number-providers/).

## AI receptionist — Retell (WEB-014, docs/12, docs/retell-knowledge-base.md)
- Recommended platform for turn-taking. ~$0.13–0.31/min all-in (Retell + LLM + telephony).
- Numbers are **not Alberta-only** — Retell provisions numbers across provinces; the intake and
  marketing copy now say "a local number in your province", not "an Alberta number".
- Plan: $99/mo add-on, 250 minutes included, $0.35/min after (see docs/06-pricing.md).

## Ad creative — making 30-second ads without being on camera
You don't need to appear on camera. For a *local service* product the highest-converting ad is a
**screen recording of a real booking** on one of our demo sites, dropped into a phone frame, with
bold captions. Trust > polish. Suggested 15–30s structure:
1. Hook (0–3s): bold text over a demo site — "Your shop, online in 48 hours."
2. Show (3–20s): screen-record booking a haircut in ~4 taps; confirmation SMS pops up.
3. Offer + CTA (20–30s): "$199 setup, $50/mo. 60% off with code CHRISTMAS." → "Get my website".

**Free / low-cost tools (no camera):**
| Need | Tool | Cost |
|---|---|---|
| Screen record the booking flow | **Xbox Game Bar** (built into Win 11) or **OBS Studio** | free |
| Edit, captions, trim | **Clipchamp** (built into Win 11) | free tier |
| Phone frame around the site | **mockuphone.com** / **shots.so** | free |
| Ad image / thumbnail | **Figma** or **Canva** | free tier |
| Motion graphics / animated logo | **Lottie** (After Effects → JSON) or **Canva animations** | free/low |
| Stock b-roll (barber/salon) | **Pexels**, **Unsplash** | free, commercial-OK |
| Voiceover (if wanted, no mic) | **ElevenLabs** free tier / Canva text-to-speech | free tier |

Skip paid AI-video generators — they look generic and cost money; real screen recordings convert
better here. The same demo recordings double as the live client demo. (Animation upgrades for the
demos themselves are WEB-019, using GSAP + Lottie.)

## Calendar (ADR 0010)
Free one-way **iCal feed** (bookings → owner's Apple/Google/Outlook) included; two-way sync is an
on-request Cronofy/Nylas add-on (WEB-015). No Google verification needed for the feed.

## Lead generation — Google Places (WEB-004, done)
`scripts/find-leads.mjs` uses the Google Places API (New) — $200/mo free credit. Key in `.env`.
