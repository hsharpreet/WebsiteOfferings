# 13. Tools, vendors & recommendations

Running list of the external tools/vendors we've researched and recommended, what they cost,
and what Harry needs to do. Cross-references the ADRs for the "why".

## Payments — Stripe (ADR 0011)
**Decision:** take payment at the end of intake; show regular price, discount with code `CHRISTMAS`.
**Current step-by-step setup: `docs/18-stripe-go-live.md`** (the list below is older; prices there win).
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

### WEB-021 — the "AI agent" voiceover ad (~28s, vertical 9:16)
Concept: two voices. A warm **narrator** and a distinct **AI-agent voice** (brighter, slightly
synthetic). The agent "answers" the viewer, then the narrator carries the features. All visuals are
screen recordings of our own site + demos — nothing filmed. Target 1080×1920, captions burned in
(most people watch muted, so the text must stand alone).

| Time | On screen (our visuals) | Voice | Line |
|---|---|---|---|
| 0–3s | Bookfront homepage hero, the "BOOKFRONT" wordmark shimmering | Narrator | "Want a website built *for* your business — by AI?" |
| 3–6s | Cursor taps the chat/AI bubble; a soft chime | **AI agent** | "Hi! How can I help you today?" |
| 6–9s | Type "I run a barbershop in Calgary" → agent "thinking" dots | **AI agent** | "Perfect. Let's get you online." |
| 9–15s | Fast screen-record: the Northline barber demo assembling, then the 4-tap booking flow | Narrator | "A real site. Online booking. Reminders by text. All done for you." |
| 15–20s | Confirmation SMS pops up; the add-on cards do their 360° spin | Narrator | "Add an AI receptionist that answers your calls — in any province." |
| 20–25s | The horizontal customer-journey arrows animate across | Narrator | "From found-you to booked to a 5-star review — automatic." |
| 25–28s | Simple-pricing panel + code CHRISTMAS | Narrator | "$199 to launch, $50 a month. 60% off with code CHRISTMAS." |
| last frame | CTA button "Get my website" + bookfront URL | — | (caption only) |

Production, all free/no-camera:
1. **Record** each beat with Xbox Game Bar / OBS at the phone width (DevTools 390 px), then drop into
   a phone frame (shots.so). Our hero shimmer, add-on spin and journey arrows are already animated,
   so screen capture is enough — no motion-graphics work needed.
2. **Two voices** in ElevenLabs free tier: pick a natural voice for the narrator and a brighter/"assistant"
   voice for the agent, so the switch is obvious even muted (the captions reinforce it — colour the
   agent's caption differently).
3. **Assemble** in Clipchamp: lay voice tracks first, cut visuals to match, add a short chime on the
   agent's first line, burn in captions, export 1080×1920.
4. **Hook rule:** the agent's "How can I help you today?" should land by ~4s — that question is the
   scroll-stopper. Keep total under 30s for Reels/feed.

Note: the orphan `public/bookfront-intro.mp4` (6.8 MB) is **not** referenced by the app and not yet
in git — decide whether it's an ad draft to keep (and if so, store outside git / use Git LFS rather
than committing a binary) or delete it.

## Calendar (ADR 0010)
Free one-way **iCal feed** (bookings → owner's Apple/Google/Outlook) included; two-way sync is an
on-request Cronofy/Nylas add-on (WEB-015). No Google verification needed for the feed.

## Lead generation — Google Places (WEB-004, done)
`scripts/find-leads.mjs` uses the Google Places API (New) — $200/mo free credit. Key in `.env`.
