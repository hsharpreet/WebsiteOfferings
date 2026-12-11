# R1 · Address off the home page and lead emails; lead panel shorter (before release)
- From: owner, 2026-12-11 (terminal): "unnecessary to showcase the home address on the front page … move it over to the Contact Us section … remove it from the email signature … privacy, and because we're contacting Alberta-based businesses … Let's have the call script collapsed by default … don't need to add the pricing table on the right side within those details … keep it only in one place … Once you make these two changes, let's release it on Bookfront.ca."

## Steps
- [ ] 1. Address: remove `MailingAddress` from `components/portal/PortalFooter.tsx` (every portal page footer). Show it only in the Contact section of `components/portal/AboutView.tsx` (`#contact`), small and plain. Keep it on `/messaging` (the texting policy page carriers check). EN + FR text. Tests.
- [ ] 2. Emails: `lib/email.ts` `appendEmailFooter` and the lead email (`lib/leads/info-email.ts`) no longer print the street address. Instead one line: "Bookfront · Contact details: https://bookfront.ca/about#contact" (Canada's anti-spam law allows the mailing address to be on a web page reached by a clear link in the message; keep the unsubscribe line). Update the CASL comment and tests (no test may expect the street address in an email).
- [ ] 3. Leads page (`components/leads/LeadsView.tsx`): the "Call script for …" panel starts collapsed (no auto-open; inner parts keep their current behaviour when the caller opens it). Remove the `PricingTable` from the lead details side panel (the Pricing tab at the top stays the one place for prices). Tests; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy (HQ deploys to test, checks, then releases). No migration. Stop and write Result if near the $2 cap.
