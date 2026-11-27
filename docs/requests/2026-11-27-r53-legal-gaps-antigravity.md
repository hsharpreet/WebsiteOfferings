# Run 53 (Antigravity): close the legal gaps from the 2026-11-27 legal-traps note (CASL address, privacy officer, Terms lines, renewal line, outreach rules, call-recording notice)

- From: owner on Telegram, 2026-11-27 05:15 UTC: "Legal yes, I don't have any virtual inbox. I don't even know how to get it. We can use the business register address."
- Agent: Site & pricing dev (legal copy)
- Source list: `docs/research/2026-11-27-legal-traps-ca-us.md` ("Do now" section).

## Do
1. **Mailing address, one constant.** Add `MAILING_ADDRESS` (empty string for now) next to the company details (where "Tru Agentic AI Inc." lives, e.g. `lib/seo.ts` / `lib/pricing.ts`; pick one place and import it). HQ fills in the corporation's registered address after the owner confirms it. **Do not guess or invent an address.** Where it shows:
   - the site footer (all languages);
   - the footer of every email in `lib/email.ts` (contact, onboarding, Stripe webhook emails);
   - the Messaging page and the Privacy "who we are" paragraph.
   When it's empty, render nothing (no blank line). Unit test: renders when set, hidden when empty.
2. **Privacy officer:** add "Privacy officer: the owner of Tru Agentic AI Inc., hello@bookfront.ca" (EN/FR/ES: "Responsable de la protection des renseignements personnels" / "Responsable de privacidad") in `lib/i18n/legal.ts` Privacy section. Don't add a personal name; HQ can swap one in later if the owner wants.
3. **Terms (EN/FR/ES):**
   - "You must be 18 or older and order for a business."
   - Copyright: "If you believe content on a site we host infringes your copyright, email hello@bookfront.ca. We forward notices as Canada's Copyright Act requires."
   - Data processing: "For a shop's booking site, we handle its customers' booking details on the shop's behalf, only to run the service, and delete them within 60 days after the shop cancels unless the law requires us to keep them."
   - Bump the "last updated" date.
4. **Renewal line above the Pay button** in `components/intake/IntakeForm.tsx` (EN/FR/ES), using existing price helpers: e.g. "Renews monthly at $X + GST. Cancel anytime." (with the code: "…from month 13"). Test it.
5. **Cold-outreach rules** doc: `docs/playbook/OUTREACH-RULES.md`. Only email addresses published on the shop's own site/Google listing, offer related to their business, sender name + mailing address + unsubscribe link in every email, honour unsubscribes within 10 business days (we do it same day), keep `do-not-contact` list, no bought lists, **no cold texts ever**.
6. **AI receptionist recording notice:** don't touch Retell (no access). Add a line to `docs/reports/2026-11-27-retell-backup/README.md`: the greeting must start with "Hi, you've reached <Shop>. This call may be recorded." List it as an owner step.

## Hard rules
- No deploy (HQ deploys to the test site after; live needs the owner's yes). No new services. EN/FR/ES together. Never print secrets.
- Keep `lib/i18n/prices-copy.test.ts` and other copy tests green; update fixtures only for the new lines.

## Done means
- [x] Lint 0, `tsc` clean, tests pass, build green. Fill in `## Result` (files changed, where the address constant lives).

## Result
- **Where `MAILING_ADDRESS` lives:** `lib/pricing.ts` (`export const MAILING_ADDRESS: string = "";`, right above `PRICING` where `legalName: "Tru Agentic AI Inc."` lives). Empty until the owner confirms the registered address and HQ fills it in.
- **Files changed / added:**
  - `lib/pricing.ts` — exported `MAILING_ADDRESS` (`""`).
  - `components/legal/MailingAddress.tsx` (new) — renders nothing (`null`, no blank line) when empty, renders `<p>` when set.
  - `components/portal/PortalFooter.tsx` — renders `<MailingAddress />` across all languages (EN/FR/ES).
  - `app/messaging/page.tsx` — renders `<MailingAddress prefix="Mailing address: " />` in "Who sends these texts" and bumped date to 27 November 2026.
  - `lib/email.ts` — added `appendEmailFooter(text, address = MAILING_ADDRESS)` and applied it inside `sendEmail()` so every outgoing email (contact, onboarding, Stripe webhook, demo-shop, inbound forwards) gets the footer once set and stays unchanged when empty.
  - `lib/i18n/legal.ts` — added `privacyWhoWeAre(locale, address = MAILING_ADDRESS)` with the Privacy officer line (`Privacy officer: the owner of Tru Agentic AI Inc., hello@bookfront.ca` / FR / ES, no personal name) and conditional mailing address; added 18+/business-only line, Copyright Act notice-and-notice section, and 60-day booking data processing/deletion section in EN/FR/ES; bumped updated date to 27 November 2026.
  - `lib/i18n/intake.ts` & `components/intake/IntakeForm.tsx` — added `payRenewal`, `payRenewalCode`, and `payRenewalLine()` (EN/FR/ES) rendered directly above the Pay button on Step 3 (shows regular monthly + GST and "from month 13" with CHRISTMAS).
  - `docs/playbook/OUTREACH-RULES.md` (new) — CASL cold-outreach rules (conspicuous publication only, relevant offer, sender + mailing address + unsubscribe in every email, same-day opt-out / 10-business-day statutory cap, `do-not-contact` list, no bought lists, no cold texts ever).
  - `docs/reports/2026-11-27-retell-backup/README.md` — added Step 3 (owner step) requiring greetings to start with `"Hi, you've reached <Shop>. This call may be recorded."` and added a check to the 2-minute owner test.
  - `lib/legal-gaps.test.ts` (new) — 9 unit tests covering `MAILING_ADDRESS` empty vs set across footer/messaging/email/Privacy, Privacy officer, Terms clauses (EN/FR/ES), and renewal line above Pay button (EN/FR/ES, with/without CHRISTMAS and add-ons).
  - `docs/BOARD.md` & `docs/STATUS.md` — added card `WEB-093` in Review and logged Run 53.
- **How it was checked:**
  - `npm run lint` — 0 errors, 0 warnings.
  - `npm run typecheck` (`next typegen && tsc --noEmit`) — clean.
  - `npm test` (`vitest run`) — 48 test files passed, 497/497 tests passed (including `lib/i18n/prices-copy.test.ts`, `lib/intake-tiles.test.ts`, and 9 new tests in `lib/legal-gaps.test.ts`).
  - `npm run build` (`next build`) — green (66 routes).
- **What's left:**
  - Owner confirms the corporation's registered mailing address → HQ fills `MAILING_ADDRESS` in `lib/pricing.ts` before deploying `WEB-093` (and before any cold outreach email).
  - Owner updates the Retell greeting to start with `"Hi, you've reached <Shop>. This call may be recorded."` (owner step in `docs/reports/2026-11-27-retell-backup/README.md`).
  - HQ deploys to the test site first; live deploy waits for owner's yes.
