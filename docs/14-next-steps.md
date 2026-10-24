# 14. Next steps — from today to first paying shop

_Written 2026-10-24. Launch target: first paying shop by **Nov 27, 2026**._

Two tracks run **in parallel**. Track A is mostly **Harry's** (open accounts, approvals take days —
start now). Track B is the **dev team's** backend build; it can start immediately and verifies fully
once Track A's keys exist. `docs/BOARD.md` is the live status; this doc is the plan behind it.

---

## Track A — Harry's accounts + a realistic live demo

### A1. Stripe (test mode first) — unblocks checkout
1. Create a Stripe account, country **Canada**, currency **CAD**.
2. Create **4 prices**: Setup **$499** one-time · Monthly **$125/mo** · AI receptionist **$99/mo** ·
   Priority **$99** one-time.
3. Create **2 coupons**: a **$300 amount-off** coupon for the one-time setup (gives exactly **$199**,
   leaves priority untouched) **and** a **60% percent-off** coupon for the subscription
   ($125→$50, $247.50→$99). Attach Promotion Code **`CHRISTMAS`**.
4. Paste test keys (`sk_test_…`, `pk_test_…`) into `.env.local`; tell the lead so the webhook secret
   gets wired. Invoices: set business name/address + **GST/HST** number; Alberta = **5% GST only**;
   register for GST/HST once past the **$30k/12-month** threshold.
   _(Full detail in `docs/13-tools-and-recommendations.md`.)_

### A2. Twilio — SMS + the toll-free number
- Open Twilio; buy a **toll-free number** — **~$2.15/mo + ~$0.022/min inbound**, the cheapest option
  and on the **same account as SMS**. A literal `1-800` is usually exhausted; you'll get
  **1-833/844/855/877/888** — equally toll-free and authentic.
- **Number/sender approval can take several days — do this first.** It can ring your phone now and
  hand off to the Retell AI receptionist later.

### A3. Retell — the AI receptionist
- Create a Retell account + a test phone number. Upload `docs/retell-knowledge-base.md` as the agent's
  knowledge base. Cost ~$0.13–0.31/min all-in; sold as the **$99/mo** add-on (250 min incl.).

### A4. Realistic live demo (board card **WEB-013**)
Wire **one** demo shop (e.g. Northline) end-to-end so you can show prospects and record the ad:
toll-free number → Retell agent answers a call/text → a real booking on the demo site → SMS
confirmation. This is the thing you demo in person and screen-record for the Instagram/Facebook ad
(**WEB-021**). Deliverable: a 2-minute "call the number, watch it book" walkthrough.

---

## Track B — dev team's backend build (order matters)

1. **WEB-010 Supabase** *(backend-dev)* — install `@supabase/supabase-js`, apply migration 0001,
   generate types, server + browser clients, RLS tests. **Unblocks everything below.**
2. **WEB-016 checkout slices 3–4** *(backend-dev + security-reviewer)* — `POST /api/stripe/webhook`
   → persist `site_requests`, create the go-live subscription, Stripe-emailed invoices. _Needs A1 keys
   + WEB-010._
3. **WEB-018 Slice B** *(booking-engineer + security-reviewer)* — token-signed `/api/feed/[token].ics`
   serving real `appointments`; DST-aware local→UTC. _Needs WEB-010._
4. **WEB-011 Resend** *(backend-dev)* — booking confirmations + reminders + Stripe receipts.
5. **WEB-012 Twilio SMS** *(backend-dev)* — reminder/follow-up sends. _Needs A2._
6. **WEB-014 Retell integration** *(backend-dev)* — connect the receptionist add-on. _Needs A3._

**Gates:** `security-reviewer` must run on WEB-016 and WEB-018 before launch (billing + public
endpoint + personal data). Every new table ships with RLS + an RLS test; every new env var goes in
`.env.example`.

To run the team on the Ready cards: `/team-kickoff` (the lead assigns from `docs/BOARD.md` Ready).

---

## Frontend / polish (fit around the tracks)
- **WEB-009 Admin portal MVP** — Harry's build tool (view requests → create tenant → publish). High
  value: it's how a paid request becomes a live site.
- **WEB-006** cookie/CASL consent · **WEB-008** `/preview/[slug]` handoff · **WEB-019** demo animation
  upgrades · **WEB-021** the 30s AI-voice ad (script ready in `docs/13`).

## Open decisions for Harry
- **`public/bookfront-intro.mp4`** (6.8 MB, unreferenced, not in git): keep via **Git LFS**, move out
  of the repo, or delete? Until you say, it stays untracked — I won't commit a binary this size.
- **Terms 5-year price-lock clause** still needs **lawyer review** (ADR 0009) before the first paid shop.
- **Notion board sync:** the Notion connector is offline in the current session, so the board can't be
  mirrored to Notion right now — reconnect via `/mcp` when you want them back in sync. `docs/BOARD.md`
  stays the source of truth meanwhile.

## Your non-code checklist (from docs/07)
Buy the domain → Cloudflare · open Stripe/Twilio/Resend/Supabase/Retell/Sentry accounts · visit 5
shops with the `docs/01` pitch and log objections in `docs/support.md` · confirm VPS OS/RAM/access
for the deploy ticket.
