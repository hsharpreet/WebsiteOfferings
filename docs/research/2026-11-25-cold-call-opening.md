# Cold-call opening research: sounding human and honest with local Calgary shops

_Run 18 (Antigravity), 2026-11-25. Research only — no app code changed. Prices verified against `lib/pricing.ts` (CAD, before GST). Opinions are marked explicitly._

## TL;DR

1. **Permission-based openers beat a straight pitch**, especially when you keep them to **25–30 seconds** (not two minutes) and avoid the trap phrase *"Did I catch you at a bad time?"* (0.9% success in Gong data vs ~11% for short permission-based openers).
2. **Keep the honesty in your opener, drop the service list:** skip *"Hey customer"*, *"two minutes"*, and *"provides services this, this, and this."* Lead with your name, Bookfront, **"here in Calgary/Alberta"**, and **one specific thing you saw on their lead report**, then ask one plain question.
3. **Always expect them to be with a client:** if you hear clippers or they say they're busy, never push — ask for a quiet 5-minute window or ask permission to text `bookfront.ca/demo-shop` to their mobile.
4. **Canada B2B rules:** calling business numbers is **exempt from the National DNCL** (no paid list scrub needed), **but CRTC Telemarketing Rules still apply** — register (free) with the National DNCL Operator, identify yourself and Bookfront upfront, call within allowed hours, keep an internal Do Not Call list for 3+ years, and only text/email if they say yes (CASL).
5. **Recommendation:** Use **Variant A (Owner)** and **Variant B (Staff)** below for your first 20–30 calls from `/leads`, track which hook gets the best conversations, and then fold the winner into `lib/leads/offer.ts` and `lib/leads/playbook.ts` (`WEB-068`).

---

## Review of your draft opener (what to keep vs what to change)

> **Your draft:** *"Hey customer, I know this is a cold call. I would only need two minutes. We are a Canadian-based business that provides services this, this, and this."*

| Part of your draft | Verdict | Why |
|---|---|---|
| *"Hey customer"* | **Change** | Sounds scripted. Use their first name if you have it, or *"Hi, is this the owner of [Business Name]?"* |
| *"I know this is a cold call"* | **Keep (soften slightly)** | Honesty disarms defensive reflexes. *"I'll be upfront — you weren't expecting my call"* (or *"this is a quick cold call"*) works well when immediately followed by a specific reason tied to their shop. |
| *"I would only need two minutes"* | **Change → 25–30 seconds** | Cognism's data puts the average B2B cold call at ~83–93 seconds total (Orum: ~52 seconds). Asking a busy barber or dentist for "two minutes" feels too long. Ask for **25–30 seconds**. |
| *"We are a Canadian-based business"* | **Keep, tighten to local** | **Opinion:** *"Here in Calgary"* (or *"here in Alberta"*) takes 3 words and feels like a neighbour, not a national call centre. Pair it with your local `403` caller ID. |
| *"that provides services this, this, and this"* | **Cut** | Listing features in the first 15 seconds triggers *"not interested."* Replace the list with **one true observation from their `/leads` card** and **one question**. |
| *(Missing)* Your name & company | **Add** | Required upfront under CRTC Telemarketing Rules: *"Hi, I'm Harpreet from Bookfront, here in Calgary."* |

---

## Ready-to-read script (~45 seconds to the first question)

_Before you dial: tap **Their website** on the `/leads` card so you have seen it with your own eyes. Call from your local `403` number (`403-713-1007`), Mon–Fri 9:30–11:30 a.m. or 1:30–4:00 p.m. Alberta time. Note: only say "this call may be recorded" if you are actually recording it (see Section 5)._

### Variant A: Owner or manager answers

1. **Opener (~10 seconds):**
   > "Hi [Name / there], I'm Harpreet from Bookfront — we're a small team here in Calgary. I'll be upfront, you weren't expecting my call. Can I take 25 seconds to tell you why I looked up [Business Name], and you can tell me if it's even worth talking?"
   - *(Pause. Wait for "sure" / "go ahead" / "what is it?".)*
   - *(If they say **"I'm with a client"** — jump straight to the busy branch below. Never pitch over background noise.)*

2. **1-line hook from the `/leads` card (~10 seconds — pick the one that matches their verdict):**
   - **No online booking (`basic`):** *"I saw [Business Name] has [4.X] stars on Google, and when I checked your site I noticed clients can't book online or get text reminders — they have to phone in."*
   - **No website / broken / outdated:** *"I saw [Business Name] has great reviews on Google, and when I tried your website link [there wasn't one / it didn't open for me / it was tough to read on a phone]."*
   - **Good website / busy shop (`ai_receptionist`):** *"I checked out [Business Name]'s site — it looks solid, so I'm not calling to sell you a website. With [N] Google reviews, I figured your phone rings while your hands are full."*

3. **Question 1 (~5 seconds — listen, don't interrupt):**
   - *Website / booking lead:* **"How do most of your clients book with you right now?"**
   - *AI lead:* **"What happens to calls when you're with a client or after you close?"**

4. **1-sentence plain explanation + Question 2 (~15 seconds):**
   - *Website / booking:* *"Got it. We build done-for-you websites with online booking and reminder texts built in — we set everything up and look after it, so there's no software for you to learn. **If a client could book from their phone tonight and get an automatic text reminder, would that save you time at the front desk?**"*
   - *Custom AI Receptionist:* *"Got it. We set up a Custom AI Receptionist trained on your prices and hours that answers calls on the hours you choose, books appointments, and texts confirmations — and it tells callers it's automated. **Is missing calls during busy hours something you'd actually want to fix this year?**"*

5. **Close (pick whichever fits their energy):**
   - **Demo link (lowest friction):** *"I don't want to keep you. Can I text you a link to a live demo you can try on a break — `bookfront.ca/demo-shop` — and if you want to hear the AI, our own line is `(855) 772-2650`? Is this number a mobile?"*
   - **15-minute call (if they're interested now):** *"Would a quick 15-minute call tomorrow morning or Thursday afternoon make sense so I can show you how it would look for [Business Name]?"*

**If they say "I'm with a client" right away:**
> "Totally get it — go take care of them. When's a quiet 5 minutes, later today around 4 or tomorrow morning? Or if it's easier, want me to text you a 1-minute demo link to this number so you can look on a break?"

---

### Variant B: Staff / front desk answers

_Goal: be warm, sound like a local peer, never pitch the receptionist, and learn when the owner is actually free._

1. **Greeting (~8 seconds):**
   > "Hi there — it's Harpreet from Bookfront here in Calgary. Is the owner around, or are they with a client right now?"

2. **If they ask "What is this regarding?" (~10 seconds):**
   > "Sure — I was looking at [Business Name]'s [Google listing / website] and had a quick local question about how you guys handle [online bookings / missed phone calls when the desk is busy]. I'm not trying to pull them away from a client — just hoping to catch them for 30 seconds."

3. **If the owner is busy or not in (~10 seconds):**
   > "No problem at all. Who should I ask for when I try back, and when are they usually in the shop without a client — maybe Tuesday morning or mid-afternoon?"
   - *(Write the owner's name and best time in `/leads` Notes, set status to **Call back** with a follow-up date.)*
   - *(Optional if they offer an email:)* *"Thanks — could I send them one short note with a demo link? What's the best email?"* (Only email if staff or the owner invites it, or confirm CASL rules below.)

---

## 1. Do permission-based openers work better than a straight pitch?

### What the call data says

- **Gong Labs** (analysis of 90,000+ cold calls; expanded across larger B2B datasets) found two clear patterns:
  - **"Did I catch you at a bad time?" fails badly:** **0.9% success rate** (~40% *less* likely to book a meeting than baseline) because it hands the prospect an instant, polite exit and lowers the caller's status.
  - **Stating the reason for calling works:** explicitly saying *"The reason for my call is…"* roughly **doubled** meeting-booking rates by answering the prospect's immediate unspoken question (*Who are you and why are you calling me?*).
  - **"How have you been?"** hit a **10.01% success rate** (6.6× baseline) in Gong's study because it acts as a pattern interrupt that breaks the prospect's automatic brush-off reflex.
  - **Opinion (important for Bookfront):** Skip *"How have you been?"* with small Calgary shop owners. Unlike corporate managers who get 50 vendor calls a week, a local barber or clinic owner knows who they have spoken to — pretending you know them can feel slippery, which hurts trust in a small local market.
- **Cognism** (*State of Cold Calling* / *B2B Cold Calling Statistics*):
  - Industry average cold-call conversion sits at **2.3%–2.7%**, while focused teams using verified numbers and tight targeting reach **~11.3%**.
  - Average B2B cold call length is **82–93 seconds**, and **~93% of connects happen within the first 3 dial attempts**.
  - Cognism's cold-calling playbooks recommend a short **permission-based opener** (*"I know I'm interrupting — can I take 30 seconds to tell you why I called?"*); comparative call datasets cited alongside Cognism place permission-based openers around **~11.2%**, far ahead of *"bad time?"* (~2%).
- **Orum** (*State of Sales Development* / cold-calling guides):
  - Average cold call lasts **~52 seconds**, while calls that book a meeting average **~6 minutes** — driven by active listening rather than a fast monologue.
  - Orum's coaches recommend **empathy + acknowledgement + short permission** and getting your reason out in **under 30 seconds**.

### Downsides of permission-based openers (and how to avoid them)

1. **The binary "no" trap:** Asking *"Is now a bad time?"* invites *"Yes, bye."* Fix: ask for **25–30 seconds** and pair it with control (*"…and you can tell me if it's even worth talking"*).
2. **Gimmicky templates sound like a script:** Overused lines like *"This is a cold call — do you want to hang up now or give me 30 seconds?"* make buyers feel tricked. Keep your wording plain and natural.
3. **Saying "cold call" can trigger a reflex hangup:** **Opinion:** Calling it *"you weren't expecting my call"* keeps 100% of the honesty without waving the red flag *"cold call"* — though *"I'll be upfront, this is a quick cold call"* is worth A/B testing on 10 calls to see which feels more natural in your own voice.
4. **The countdown rush:** Asking for 30 seconds and then talking at 200 words a minute kills the human touch. Use those 25 seconds for **one observation + one question**, then stop talking.
5. **An opener can't save a generic pitch:** If they say *"Sure, go ahead"* and you recite a menu of services, you lose them immediately.

---

## 2. Best 3 openers for busy small local service owners

Small shop owners (barbers, salons, nail studios, auto mechanics, dentists) are physically working with customers when the phone rings. The opener must respect that reality in under 10 seconds.

1. **Honest Local + 25-Second Permission (Recommended default):**
   > *"Hi [Name], I'm Harpreet from Bookfront, here in Calgary. I'll be upfront — you weren't expecting my call. Can I take 25 seconds to tell you why I looked up [Business Name], and you tell me if it's worth chatting?"*
   - *Best for:* Almost every call on `/leads`. Calm, respectful, transparent.

2. **Reason-First Local Opener (Best for broken / missing websites):**
   > *"Hi [Name], Harpreet from Bookfront here in Alberta. Quick reason I'm calling [Business Name] — I clicked your website link on Google and it didn't open for me. Caught you between clients, or is now okay for 20 seconds?"*
   - *Best for:* `broken`, `none`, or `outdated` verdicts where the finding itself is immediately helpful to the owner.

3. **Hands-Busy Empathy Opener (Best for solo barbers, stylists, mechanics):**
   > *"Hi [Name], Harpreet from Bookfront here in Calgary — be honest, am I interrupting you right in the middle of a client?"*
   - *Best for:* Hands-on solo shops. Often gets a laugh and a real answer (*"Actually yeah, I've got someone in the chair"* → smooth callback booking, or *"No, I just finished"* → relaxed conversation).

### Handling "I'm with a client"

Never push through clippers, shop noise, or a rushed voice. Winning respect in 5 seconds gets you a much warmer callback (Cognism notes ~26.9% connect rates on scheduled callbacks).

1. **Release the pressure immediately:** *"Totally get it — go take care of them."*
2. **Offer a specific callback window OR a text link (one breath):**
   > *"When's a quiet 5 minutes — later today around 4 or tomorrow morning? Or if it's easier, want me to text you a quick demo link to this number so you can check it on a break?"*
3. **Check two things before texting:**
   - Confirm it's a **mobile number** (many shop Google listings are landlines).
   - Only text if they explicitly say **yes** (CASL — see Section 5), and write *"Verbal OK to text demo link, [date/time]"* in `/leads` Notes.

---

## 3. Using the `/leads` report as your 15-second hook

Your `/leads` cards (`lib/leads/analyse.ts`, `lib/leads/offer.ts`, `lib/leads/judge.ts`) already compute a website verdict, Google rating/review count, and AI talking points. Turn the single strongest fact into **one neutral, non-judgemental sentence**.

**Two guardrails (matching `lib/leads/judge.ts` and `docs/20-leads.md`):**
- **Look at their site first.** Automated checks can miss things; never say a site is broken unless you opened it yourself.
- **Describe what you saw — never insult their site or promise results.** Say *"I couldn't find a way to book online"* — never *"your website is bad"* or *"you're losing money"* or *"we'll rank you #1 on Google."*

| `/leads` verdict | Recommended offer | 1-line spoken hook (first 15 seconds) |
|---|---|---|
| `none` | Website (or Both if 60+ reviews) | *"I saw [Business] has [rating] stars on Google, and noticed there's no website linked there — just the map listing."* |
| `social_only` (Instagram / Facebook) | Website (or Both) | *"I looked up [Business] on Google and saw the website button goes straight to [Instagram/Facebook] rather than your own site."* |
| `social_only` (Booksy / Fresha / Square) | Website (or Both) | *"I saw [Business] takes bookings through [app], and doesn't have its own website on Google — where it's just your shop and not competitors beside you."* |
| `broken` | Website (or Both) | *"I tried opening the website on [Business]'s Google listing and it wouldn't load on my phone — wanted to flag it and ask how you're handling online bookings."* |
| `outdated` | Website (or Both) | *"I opened [Business]'s website on my phone and noticed it's tough to read without pinching and zooming, and there's no online booking."* |
| `basic` (no online booking) | Website (or Both if 60+ reviews) | *"I checked out [Business]'s website — it's up and running, I just noticed clients can't book online or get text reminders from it."* |
| `modern` (or `basic` + booking, or 60+ reviews) | Custom AI Receptionist | *"I saw [Business]'s website — it's in good shape, so I'm not calling about a website. With [N] Google reviews, I wanted to ask what happens to calls when you're with a client."* |
| `unchecked` (blocked bots) | Check by hand first | Open it in your browser, then pick the matching row above. |

---

## 4. Does saying "Canadian / Alberta-based" help?

- **What Canadian research shows:** Business Development Bank of Canada (**BDC**) consumer research found that **nearly 6 in 10 Canadians (57%–60%)** are willing to support and even pay more for Canadian/local businesses, driven by supporting local jobs and higher perceived quality/standards — while **~35%–40%** say it's hard to tell who is actually Canadian/local. BDC and CFIB guidance on Canadian SMBs also notes high skepticism toward generic/spam outreach and stronger trust when a vendor shows clear local roots and verifiable online proof.
- **Opinion on how to say it on a cold call:**
  - **Yes, it helps — if it is short and hyper-local.** Calgary shop owners get slammed with overseas SEO and website robocalls. Saying **"here in Calgary"** (for Calgary leads) or **"here in Alberta"** (elsewhere in AB) immediately puts you in the "local small business" bucket instead of the spam bucket.
  - **Keep it to 3–4 words inside your intro** — don't turn it into a separate sales sentence:
    - *Too clunky:* *"We are a Canadian-based business that provides…"*
    - *Better:* *"Hi, I'm Harpreet from Bookfront, **here in Calgary**."* (Or *"here in Alberta."*)
  - **Match your caller ID:** Calling from your local `403-713-1007` line reinforces the local line far better than calling from an `855` toll-free number (`docs/20-leads.md`).

---

## 5. Rules for B2B cold calls in Canada (official links only)

_Operational checklist from official Canadian regulatory pages — not formal legal advice._

### Checklist before you dial

1. **National Do Not Call List (National DNCL) — Does it apply to business numbers?**
   - **No.** Under Part II of the CRTC **Unsolicited Telecommunications Rules (UTR)**, telemarketing calls made to **businesses (B2B)** are **exempt** from the National DNCL. You do **not** need to pay for a DNCL subscription or scrub business numbers against the National DNCL.
   - **Watch-out for solo owners:** Some one-person barbers or stylists list their personal cell number on Google. Numbers primarily used for business are B2B, but if someone says it's their personal line or asks you not to call, apologize and stop immediately.
   - Official sources: [CRTC Unsolicited Telecommunications Rules](https://crtc.gc.ca/eng/trules-reglest.htm) · [National DNCL Portal (lnnte-dncl.gc.ca)](https://www.lnnte-dncl.gc.ca/en)

2. **Registration vs subscription (important CRTC Part III catch):**
   - Even when you make **only** B2B (DNCL-exempt) calls, **Part III (Telemarketing Rules) still applies to you.** CRTC distinguishes between *registering* as a telemarketer with the National DNCL Operator (required for telemarketers, free) and *subscribing* to download the DNCL (not required for pure B2B). Register **Tru Agentic AI Inc. (Bookfront)** as a telemarketer on [lnnte-dncl.gc.ca](https://www.lnnte-dncl.gc.ca/en) before running regular outbound calling.

3. **Identification and callback number (Part III):**
   - At the **start** of the call, clearly state:
     - **Your name** (*"Harpreet"*)
     - **The business on whose behalf you are calling** (*"Bookfront"*, legal entity **Tru Agentic AI Inc.**)
   - If asked, give a **local or toll-free callback number** (`403-713-1007` or `(855) 772-2650`) and a **mailing or email address** (`hello@bookfront.ca`), valid for at least **60 days** and answered by a person or voicemail.
   - Display **accurate, dial-back Caller ID** — never hide or spoof your number.
   - Official source: [CRTC Telemarketing & Unwanted Calls](https://crtc.gc.ca/eng/phone/telemarketing/) · [CRTC Unsolicited Telecommunications Rules](https://crtc.gc.ca/eng/trules-reglest.htm)

4. **Permitted calling hours (Part III — recipient's local time):**
   - **Monday to Friday:** **9:00 a.m. to 9:30 p.m.**
   - **Saturday and Sunday:** **10:00 a.m. to 6:00 p.m.**
   - Bookfront's practical window in `docs/20-leads.md` (Mon–Fri, 9:30–11:30 a.m. and 1:30–4:00 p.m. Alberta time) is well inside CRTC hours and avoids opening/closing rush.

5. **When they say "don't call again" (Internal Do Not Call List — Part III):**
   - Even for B2B calls, **you must keep your own internal Do Not Call list** (the **Do not call again** status in `/leads`).
   - Say calmly: *"Of course, sorry to bother you — I'm taking you off our list right now. Have a great day."*
   - Add their business and number to your internal DNC list **immediately** (CRTC legal limit is **within 14 days**) and keep them suppressed for at least **3 years (3 years and 14 days)**.

6. **Texting or emailing a demo link (CASL):**
   - Live voice cold calls are covered by CRTC's UTR, **not** CASL — **but** an SMS or email *is* a Commercial Electronic Message under **CASL**.
   - **Never** text or email a lead who didn't ask for it.
   - If they say *"Sure, text me the demo link"* on the phone, that can serve as **express oral consent** under CASL, **provided** you identify yourself/Bookfront, state what you're sending, include your contact info and an opt-out (*"Reply STOP to opt out"*) in the message, and keep a verifiable consent record. Note: [CRTC Information Bulletin 2012-548](https://crtc.gc.ca/eng/archive/2012/2012-548.htm) states oral express consent must be verifiable (e.g., an unedited audio recording or independent third-party verification), so the cleanest zero-risk option when not recording calls is to have them visit `bookfront.ca/demo-shop` directly or opt in on the site, or record the call with notice.
   - Official sources: [Government of Canada — CASL](https://ised-isde.canada.ca/site/canada-anti-spam-legislation/en) · [CRTC CASL FAQ](https://crtc.gc.ca/eng/com500/faq500.htm) · [CRTC Compliance Bulletin 2012-548](https://crtc.gc.ca/eng/archive/2012/2012-548.htm)

7. **Call recording notice (OPC / PIPEDA):**
   - If you **are** recording sales calls, disclose it at the start (*"Quick heads-up, this call may be recorded"*) and respect anyone who prefers not to be recorded.
   - If you are **not** recording calls (e.g. dialling straight from your personal cell), do **not** read the *"this call may be recorded"* line currently in `lib/leads/playbook.ts` — it adds friction for no reason when nothing is recording.
   - Official source: [Office of the Privacy Commissioner of Canada — Guidelines for recording of customer telephone calls](https://www.priv.gc.ca/en/privacy-topics/surveillance/02_05_d_14/)

---

## 6. The 3 most common objections (short, honest answers using our real prices)

_All prices below come directly from `lib/pricing.ts` (CAD, before GST). No invented discounts or promises. Never say "24/7" — say "on the hours you choose."_

### Objection 1: "We already have a website."

- **When their site has no online booking / is outdated:**
  > *"You do — I actually looked at it before calling. Quick question: can clients book an appointment on it from their phone and get automatic text reminders? That's the part we build and look after for you, and you keep your exact web address. Want to see a 1-minute demo to compare?"*
- **When their site is already modern (pivot to Custom AI Receptionist):**
  > *"Yeah, it looks good — I'm not trying to sell you a new website. I'm calling about what happens when the phone rings while you're with a client. We set up a Custom AI Receptionist that answers on the hours you choose, books appointments, and texts confirmations. You can hear it on our own line at `(855) 772-2650`."*

### Objection 2: "Not interested."

- **Short, low-pressure response (one gentle check, then exit cleanly):**
  > *"Fair enough, I appreciate you telling me straight. Just so I don't bug you again — is it because you're already happy with your booking and phone setup, or just a bad time to look at anything new?"*
  - If they open up → listen and respond to that one thing.
  - If they repeat "no / not interested" → *"No problem at all — thanks for your time and have a great day."* Set status to **Not interested** (or **Do not call again** if they asked not to be called). Never push past a second no.

### Objection 3: "How much is it?"

- **Give a straight, real answer — don't dodge the price.** Lead with the plan that matches what they need, mention the `CHRISTMAS` prepaid-year discount honestly, and state the 7-day full refund + no lock-in.

  - **For a website / online booking lead:**
    > *"Straight answer: a Business Website is **$500** to set up and **$50 a month**. With online booking and 500 reminder texts a month, it's **$1,000** setup and **$130 a month** (extra team members are $50 setup and $20 a month each). Through December 31, code **CHRISTMAS** is 60% off setup and monthly when you pay the year up front — so **$440 today** for a website or **$1,024 today** with online booking. Year 2 is 30% off if you renew the year up front, or regular monthly. And there's a **full refund within 7 days** — setup included — and cancel anytime after that with a prorated refund."*

  - **For a Custom AI Receptionist lead:**
    > *"The **Custom AI Receptionist** — which includes phone bookings, 500 texts a month, and 200 AI minutes a month — is **$2,000** setup and **$450 a month**. With code **CHRISTMAS** paid for the year up front, it's **$2,960 today** and includes 100 bonus minutes every month (300 total); Year 2 is 30% off if you renew the year up front. Bundled with a website, the AI monthly is 10% off ($1,800 setup + $410/mo with a Business Website, or $2,250 setup + $490/mo with online booking). Same **7-day full refund** (less use over 100 AI minutes or 100 texts) and no contract."*

  - **If they ask about extras / overages (never discounted by `CHRISTMAS`):**
    - Extra texts: **$5 per 100** · Extra AI minutes: **$29 per 100** · Priority build (2 business days vs standard 5–10): **$249 flat** · Managed `.ca` domain: **from $5/mo** · Custom logo: **from $49** · Premium AI, custom agents, animations, or hero video: **"reach out for custom pricing — I'll quote it for you."**
    - Follow every price answer with a soft next step: *"Everything is listed openly at `bookfront.ca/pricing`. Want to try the live demo or grab 15 minutes this week to see if it fits?"*

---

## Suggested next step for `/leads`

Do not change app code yet — test this script on your first 20–30 live calls first. Once you see which opener and hook feels most natural in your own voice, ticket **`WEB-068`** (added to Backlog in `docs/BOARD.md`) can update `lib/leads/offer.ts` (`callScript` / `openingLine`) and `lib/leads/playbook.ts` to match (including Variant A/B, the "I'm with a client" branch, and removing the unconditional *"always say this call may be recorded"* line when not recording).

---

## Sources

### Cold-calling data & sales training
- Gong Labs — [Cold Calling Tips & Data-Backed Opening Lines](https://www.gong.io/blog/cold-calling-tips) (90,000+ cold call analysis: *"Did I catch you at a bad time?"* 0.9% / -40%, *"How have you been?"* 10.01% / 6.6× baseline, *"The reason for my call is…"* ~2× lift)
- Cognism — [B2B Cold Calling Statistics](https://www.cognism.com/blog/cold-calling-statistics) (2.3%–2.7% industry benchmark, up to 11.3% for targeted teams, 82–93s average call length, 93% of connects in first 3 dials, ~26.9% callback connect rate)
- Cognism — [Cold Calling Scripts & Permission-Based Openers](https://www.cognism.com/blog/cold-calling-scripts) (30-second permission-based opener structure)
- Orum — [Orum Blog / State of Sales Development & Cold Calling Resources](https://www.orum.com/blog) (~52s average cold call vs ~6 min booked-meeting call, empathy/acknowledgement/permission framework, under-30s reason rule)
- 30 Minutes to President's Club — [Cold Calling Toolkit](https://www.30mpc.com/toolkit) (permission-based opener framing and objection pivots)
- BDC (Business Development Bank of Canada) — [How Consumers Feel About Buying Canadian](https://www.bdc.ca/en/articles-tools/blog/how-consumers-feel-about-buying-canadian) (Canadian local-trust and willingness-to-support findings)

### Official Canadian rules (B2B cold calling, CASL, call recording)
- CRTC — [Unsolicited Telecommunications Rules (UTR)](https://crtc.gc.ca/eng/trules-reglest.htm) (Part II B2B exemption from National DNCL; Part III Telemarketing Rules)
- CRTC — [Telemarketing and Unwanted Calls](https://crtc.gc.ca/eng/phone/telemarketing/) (identification, callback number, calling hours, internal DNC list)
- National Do Not Call List — [Official Portal (lnnte-dncl.gc.ca)](https://www.lnnte-dncl.gc.ca/en) (telemarketer registration, B2B exemption, 14-day internal DNC update and 3-year retention)
- Government of Canada (ISED) — [Canada's Anti-Spam Legislation (CASL)](https://ised-isde.canada.ca/site/canada-anti-spam-legislation/en)
- CRTC — [Frequently Asked Questions about CASL](https://crtc.gc.ca/eng/com500/faq500.htm)
- CRTC — [Compliance and Enforcement Information Bulletin CRTC 2012-548](https://crtc.gc.ca/eng/archive/2012/2012-548.htm) (oral express consent verification & record-keeping requirements)
- Office of the Privacy Commissioner of Canada (OPC) — [Guidelines for recording of customer telephone calls](https://www.priv.gc.ca/en/privacy-topics/surveillance/02_05_d_14/)

### Internal Bookfront sources checked
- `lib/pricing.ts`, `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md`, `lib/i18n/pricing-table.ts`
- `lib/leads/offer.ts`, `lib/leads/analyse.ts`, `lib/leads/judge.ts`, `lib/leads/playbook.ts`, `docs/20-leads.md`
