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
- [ ] Note at the top of the team section with paid numbers from the session; warning when more are added; owner email line with ⚠️.
- [ ] Welcome email has the Terms link with the acceptance date and the "What you get and when" link; tests updated.
- [ ] `/what-you-get` exists in EN/FR/ES, linked from email, footer and /request step 3; no new promises.
- [ ] lint, typecheck, tests, build all pass; screenshots saved.
- [ ] `## Result` appended: files changed, how it was checked, anything left.
