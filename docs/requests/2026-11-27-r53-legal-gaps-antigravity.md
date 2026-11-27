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
- [ ] Lint 0, `tsc` clean, tests pass, build green. Fill in `## Result` (files changed, where the address constant lives).

## Result
