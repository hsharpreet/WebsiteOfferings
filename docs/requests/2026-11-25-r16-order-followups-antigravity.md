# Run 16 (Antigravity): team-member note after checkout, terms in the order email, "What you get and when" page

- From: owner via Telegram, 2026-11-25 14:18 UTC. HQ's clean restatement below. Goes to the TEST site, then live.

## Owner's words (for the record)
> When I have selected two team members before the checkout, then after the checkout, it does not really have any note or information on how many team members were selected before. I could select two team members before and then add as many as I want later. I understand I can follow up manually with the customer. Maybe we can put a simple note on the top? [...] It's not a big deal, it's nice to have.
> #6 yes, Agree with your recommendation. [...] let's try adding terms and conditions or the link in the email.

(#6 recommendation he agreed to: no e-signature. Instead: the Terms checkbox at checkout (already there) + a clear "What you get and when" page + an email copy of the order and the terms.)

## What HQ understood
### A. Team members on /onboarding (after payment)
On `/request` the customer picks extra team members (1 included; each extra is +$50 setup, +$20/mo, see `TEAM_MEMBERS` in `lib/pricing.ts`). The Stripe session metadata has `team_members` (extras). After payment, `/onboarding?session_id=…` lets them add up to `MAX_TEAM` (12) members with no reference to what they paid for.
1. At the top of the team section on `/onboarding`, show a short note: **"Your plan includes N team members (1 included + X extra you chose at checkout)."** Read X from the paid session (the same place onboarding already reads the session; don't trust a query param).
2. When the customer adds more members than they paid for, show under the list (not blocking): **"You added M team members; your plan covers N. Extra members are $50 setup and $20/month each. We'll confirm with you before we charge anything."** Use the numbers from `lib/pricing.ts`, never hard-coded.
3. In the owner notification email for submitted details (`lib/signup-notify.ts` / onboarding route), add one line: "Team members: paid for N, sent M" and flag it with "⚠️ follow up" when M > N.
4. No session (opened without a valid session_id): no note, behaviour unchanged.

### B. Terms in the customer's welcome email (`lib/customer-emails.ts` → `buildWelcomeEmail`)
5. Add a short block before the sign-off: "You accepted our Terms of Service on <date of payment>: <appUrl>/terms" (use the real terms route; check `app/` for it, plus the refund/cancellation page if separate) and "What you get and when: <appUrl>/what-you-get". Keep it plain text. Update the existing tests and add one for the new lines.

### C. New page `/what-you-get` ("What you get and when")
6. A short, plain page, EN/FR/ES, using the site's existing page layout and styles, linked from the welcome email, the footer (next to Terms) and step 3 of `/request` near the Terms checkbox ("What you get and when").
7. Content, taken from what the site already promises (don't invent new promises; take numbers from `lib/pricing.ts` and the existing copy in `lib/i18n/`): what each plan includes; timeline: payment today → details form (link) → first version in 5 to 10 business days (Priority: as stated on the pricing page) → review and changes → go live; what is monthly and when it is charged; the 7-day full-refund rule; cancel any time terms as already stated in the Terms; how to reach us (hello@bookfront.ca, (855) 772-2650). If something isn't already stated on the site, leave it out and list it in the Result.

## Hard rules
- Every customer-facing text in **English, French and Spanish**.
- `lib/pricing.ts` is the only source of prices. Don't touch live Stripe, don't deploy, don't change the database.
- Keep the Twilio SMS opt-in box wording and its unticked default exactly as is.
- Small steps: write `## Steps` in `docs/specs/WEB-065-order-followups.md`, tick as you go, add a card WEB-065 in Review on `docs/BOARD.md` at the end.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Screenshots in `docs/test-reports/2026-11-25-order-followups/`: `/onboarding` with a paid session of 2 extras showing the note, then with more members added (the warning), and `/what-you-get` at 1280 and 380 px, light and dark. Paste the new welcome-email text (test record) in the Result.

## Done means
- [x] Note at the top of the team section with paid numbers from the session; warning when more are added; owner email line with ⚠️.
- [x] Welcome email has the Terms link with the acceptance date and the "What you get and when" link; tests updated.
- [x] `/what-you-get` exists in EN/FR/ES, linked from email, footer and /request step 3; no new promises.
- [x] lint, typecheck, tests, build all pass; screenshots saved.
- [x] `## Result` appended: files changed, how it was checked, anything left.

## Result

### Files changed
- **Spec & board/status:** `docs/specs/WEB-065-order-followups.md`, `docs/BOARD.md` (WEB-065 in Review), `docs/STATUS.md`
- **Part A — Paid team-member note, warning & owner email:**
  - `lib/signup-notify.ts` — added `paidTeamExtrasFromMetadata` and `paidTeamTotalFromMetadata` (clamps `team_members` via `lib/pricing.ts`, ignores `website_basic`/`ai_only` and missing metadata)
  - `app/onboarding/page.tsx` — reads paid `team_members` from the verified Stripe Checkout Session (`payment_status === "paid" || status === "complete"`) and passes `paidExtraTeam` (never trusts query params; omitted when no valid paid session)
  - `app/api/onboarding/route.ts` — passes `paid.paidTeamCount` from the verified Stripe session into `buildOnboardingEmail`
  - `lib/onboarding-details.ts` — `buildOnboardingEmail` emits `Team members: paid for N, sent M` and appends ` ⚠️ follow up` when `M > N` (unmatched stays `Team members: M`)
  - `lib/i18n/onboarding.ts` — EN/FR/ES `teamPlanNote` and `teamOverWarning` using `TEAM_MEMBERS.setupFee` and `TEAM_MEMBERS.monthly` from `lib/pricing.ts`
  - `components/onboarding/OnboardingForm.tsx` — renders the coverage note at the top of the team section and the non-blocking overage warning under the team list when `data.team.length > paidTeamTotal`
- **Part B — Welcome email Terms + Refund + What you get and when:**
  - `lib/customer-emails.ts` — added plain-text block right before sign-off in `buildWelcomeEmail` with `record.date`, `<appUrl>/terms`, `<appUrl>/refund`, and `<appUrl>/what-you-get`
- **Part C — `/what-you-get` page & links (EN/FR/ES):**
  - `lib/i18n/what-you-get.ts` — EN/FR/ES copy strictly from `lib/pricing.ts` and existing site copy (no new promises)
  - `lib/i18n/context.tsx` — exported `useWhatYouGetCopy`
  - `components/portal/WhatYouGetView.tsx` & `app/what-you-get/page.tsx` — new `/what-you-get` route using `PortalShell`, `Flow`, `FlowIntro`, `FlowBlock`
  - `components/portal/PortalFooter.tsx` & `lib/i18n/pages.ts` — added footer link next to Terms in EN/FR/ES
  - `components/intake/IntakeForm.tsx` & `lib/i18n/intake.ts` — added `"What you get and when"` link to `/what-you-get` in the Step 3 Terms checkbox label (EN/FR/ES); Step 2 Twilio SMS opt-in wording and unticked default left completely unchanged
  - `app/globals.css` — added `.onb-team-note`, `.onb-team-warn`, and `.wyg-*` styles (light & dark, mobile-first)
- **Tests:** `lib/customer-emails.test.ts`, `lib/onboarding-details.test.ts`, `lib/signup-notify.test.ts`, `lib/i18n/prices-copy.test.ts`

### How it was checked
- `npm run lint`: passed (0 errors, 5 pre-existing warnings, 0 new warnings)
- `npm run typecheck`: passed (`next typegen && tsc --noEmit` clean)
- `npm test`: passed (28 test files, 317/317 tests)
- `npm run build`: passed (48 routes including `/what-you-get`)
- Headless Chrome verification against production build (`next start`, with a temporary local Stripe mock strictly for test session `cs_test_verify_2extras` containing `team_members: "2"`):
  - `/what-you-get` verified at 1280 px and 380 px in light and dark modes (0 px horizontal overflow) plus FR and ES (0 px overflow), footer link present, `/onboarding` link present
  - `/onboarding?team_members=2` (no valid session): confirmed no note and no warning appear
  - `/onboarding?session_id=cs_test_verify_2extras`: confirmed top note `"Your plan includes 3 team members (1 included + 2 extra you chose at checkout)."` with no warning at 1–3 members; after adding a 4th member, confirmed non-blocking warning `"You added 4 team members; your plan covers 3. Extra members are $50 setup and $20/month each. We'll confirm with you before we charge anything."` and Submit button remains enabled (0 px overflow at 1280 & 380 px)
  - `/request` Step 2: confirmed Twilio SMS opt-in checkbox is present, unticked by default, with exact wording untouched
  - `/request` Step 3: confirmed `"What you get and when"` link to `/what-you-get` renders inside the Terms agreement checkbox (0 px overflow)
- Screenshots saved in `docs/test-reports/2026-11-25-order-followups/`:
  - `onboarding-paid-note-1280-light.png`, `onboarding-paid-note-1280-dark.png`
  - `onboarding-over-warning-1280-light.png`, `onboarding-over-warning-1280-dark.png`, `onboarding-over-warning-380-light.png`
  - `what-you-get-1280-light.png`, `what-you-get-1280-dark.png`, `what-you-get-380-light.png`, `what-you-get-380-dark.png`
  - `request-step3-terms-1280-light.png`

### New welcome-email text (test record)
```text
Subject: [TEST] Welcome to Bookfront: we have your order

Hi Jordan,

Thank you for signing up Northline Barber Co. with Bookfront. We have your order and your payment.

You ordered: Business website with online booking + 2 extra team members

Paid today: 1270.00 CAD
Today you paid your first-month fee (setup and your first month). Your next monthly charge: 2026-12-25. Changed your mind? Cancel within 7 days and we refund you in full.
Your receipt comes in a separate email from our payment provider, Stripe. It may show "Link" as the sender. On your card statement the charge has BOOKFRONT in its name.

What happens next:
1. Send us your business details, team, hours, services and prices, if you have not yet: https://bookfront.ca/onboarding?session_id=cs_test_abc1234567 (or reply to this email with them, or book a call and tell us)
2. We build your website and send you a link to review it.
3. You tell us what to change, then we go live.

You accepted our Terms of Service on 2026-11-25: https://bookfront.ca/terms
Refund and cancellation policy: https://bookfront.ca/refund
What you get and when: https://bookfront.ca/what-you-get

Questions? Reply to this email or call (855) 772-2650.
Prefer to talk to a person? Book a free 15-minute call: https://cal.com/harpreet-singh-qs7u6a/15min

Harpreet
Bookfront · bookfront.ca
```

### Items left out of `/what-you-get` (not stated on the site)
- No limit/count of pre-launch review rounds before go-live (the site says "You tell us what to change, then we go live" and states 2 monthly change requests after launch for booking plans, without capping pre-launch review rounds).
- No completion turnaround SLA for monthly post-launch change requests (only support reply time "usually within 1 business day" is stated).
- No turnaround time for custom `.ca` domain registration or DNS propagation.
- No uptime/SLA percentage guarantee.
- Dollar prices are omitted from `/what-you-get` (linking to `/pricing` instead, per the site rule that prices live on `/pricing` only).

### What's left
- Not deployed; no live Stripe or database changes made. Ready for owner review on the TEST site, then deploy to live.
