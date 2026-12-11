# R1 · Address off the home page and lead emails; lead panel shorter (before release)
- From: owner, 2026-12-11 (terminal): "unnecessary to showcase the home address on the front page … move it over to the Contact Us section … remove it from the email signature … privacy, and because we're contacting Alberta-based businesses … Let's have the call script collapsed by default … don't need to add the pricing table on the right side within those details … keep it only in one place … Once you make these two changes, let's release it on Bookfront.ca."

## Steps
- [x] 1. Address: remove `MailingAddress` from `components/portal/PortalFooter.tsx` (every portal page footer). Show it only in the Contact section of `components/portal/AboutView.tsx` (`#contact`), small and plain. Keep it on `/messaging` (the texting policy page carriers check). EN + FR text. Tests.
- [x] 2. Emails: `lib/email.ts` `appendEmailFooter` and the lead email (`lib/leads/info-email.ts`) no longer print the street address. Instead one line: "Bookfront · Contact details: https://bookfront.ca/about#contact" (Canada's anti-spam law allows the mailing address to be on a web page reached by a clear link in the message; keep the unsubscribe line). Update the CASL comment and tests (no test may expect the street address in an email).
- [x] 3. Leads page (`components/leads/LeadsView.tsx`): the "Call script for …" panel starts collapsed (no auto-open; inner parts keep their current behaviour when the caller opens it). Remove the `PricingTable` from the lead details side panel (the Pricing tab at the top stays the one place for prices). Tests; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy (HQ deploys to test, checks, then releases). No migration. Stop and write Result if near the $2 cap.

## Result (2026-12-11, unattended, Claude)
**Changed**
- Address: `components/portal/PortalFooter.tsx` no longer shows it. `components/portal/AboutView.tsx` shows "Mailing address: …" (small, plain) in `#contact`; new `about.addressLabel` in `lib/i18n/pages.ts` (EN, FR "Adresse postale", ES "Dirección postal"). `/messaging` and the privacy page keep it.
- Emails: `lib/email.ts` `appendEmailFooter(text)` now ends with `-- / Bookfront (Tru Agentic AI Inc.) · Contact details: https://bookfront.ca/about#contact`. No street address. The unsubscribe line is part of each lead email body and is unchanged. CASL comment updated here and in `lib/leads/info-email.ts`.
- Leads: `components/leads/LeadsView.tsx` call script panel starts collapsed (inner parts behave as before once opened). Removed the right-hand `PriceBox` price panel from the lead details (the `PricingTable` stays only on the Pricing tab) plus its unused imports and CSS in `app/globals.css`.
- Tests: `lib/legal-gaps.test.ts` and `tests/unit/lead-email.test.ts` now expect the link and no address; new test in `tests/unit/leads-call-lists.test.ts` (script collapsed, no price box).

**Checked:** `npx tsc --noEmit` clean, `npm run lint` clean, `npx vitest run` 1264 passed (115 files), `npm run build` green. Not looked at in a browser at 380 px; no qa-tester or security pass (small change, budget).

**Choices made:** the "pricing table on the right side" was the `PriceBox` panel (the page has no `PricingTable` in the details); I removed that. The footer line is the shared one for every outgoing email (not only lead emails). `/about` shows the address in the owner's language.

**Left:** HQ deploys to test, checks `/about#contact`, the footer, a lead's details, and one sent email, then releases to bookfront.ca. The old address stays in the privacy page and `/messaging` on purpose.
