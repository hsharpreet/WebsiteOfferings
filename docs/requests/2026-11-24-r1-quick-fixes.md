# Run 1 (Claude): WEB-045, WEB-046, WEB-047, quick fixes
Brief and owner answers: `docs/requests/2026-11-24-pricing-and-site-overhaul.md`. Do only these three cards, in order, ticking each on the board.

- **WEB-045:** the Contact us form (`components/portal/AboutView.tsx`) uses `mailto:`, so "Send message" opens Outlook or Chrome. Make it POST to a server route that emails hello@bookfront.ca, using the email setup the sign-up webhook already uses (find it in the code). Add validation, spam protection (honeypot and/or rate limit), and clear "Thanks, message sent" and error states. EN/FR/ES. Unit test the route.
- **WEB-046:** show the phone **403-713-1007** (tap-to-call `tel:+14037131007`) in the Contact us section. Keep the number in one config place (e.g. `PRICING`).
- **WEB-047:** rename every customer-facing "AI receptionist" to **"Custom AI Receptionist"** (FR "Réceptionniste IA personnalisée", ES "Recepcionista IA personalizada"), including nav, headings, tiles and page titles. Don't rename code identifiers or URLs.

Lint, typecheck, tests. Don't deploy; don't touch Stripe. In the Result: files changed and how to see each change on localhost.

## Result

Done, in order: WEB-045, WEB-046, WEB-047 (all in Review on the board). Not deployed, no Stripe change.

**Files changed**
- WEB-045: `app/api/contact/route.ts` (new: validation, honeypot field `website`, 5 per 10 min per address, sends via `lib/email.ts` to `notifyRecipients()` = hello@bookfront.ca), `components/portal/AboutView.tsx` (fetch POST, sending/sent/error/too-many states), `lib/i18n/pages.ts` (new EN/FR/ES strings), `tests/unit/contact-route.test.ts` (7 tests).
- WEB-046: `lib/pricing.ts` (`contactPhoneDisplay`, `contactPhoneHref`), AboutView Contact section.
- WEB-047: `lib/i18n/{pages,intake,legal,portal,support}.ts`, `app/{page,pricing,support,terms,ai-receptionist}/page.tsx` metadata, `components/demo-shop/DemoShopView.tsx`, `lib/pricing.ts` quote-line labels, `lib/customer-emails.ts`; tests `lib/checkout.test.ts`, `lib/i18n/prices-copy.test.ts` updated to the new names.

**See it on localhost** (`npm run dev`)
- http://localhost:3000/about#contact: phone link under "Book a free call"; fill the form and send. Without `RESEND_API_KEY` in `.env.local` the route returns 502 and the error message shows; with it, "Thanks, message sent" and the email arrives at hello@bookfront.ca.
- Rename: nav/headings on `/`, `/ai-receptionist`, `/pricing`, `/support`, `/terms`, `/demos`, `/request`; switch language to see FR/ES.

**Checked:** `tsc --noEmit` clean, lint 0 errors (1 old warning), 260 tests pass. Not checked in a browser.

**Choices / left**
- The phone is 403-713-1007 as a new `contactPhone*` field; the existing (855) number stays on /support.
- Left unchanged: internal sign-up emails, `/leads` admin and `lib/leads/*`, code identifiers and URLs.
- FR/ES now capitalise the product name mid-sentence ("la Réceptionniste IA personnalisée") to match your exact wording; skim for awkward phrasing.
- Quote line labels changed, so Stripe checkout line names now read "Custom AI Receptionist ..." (name only, no price change).
- Bash was blocked for scripted bulk edits mid-run, so the rename was done by hand with the edit tool. A stray temp script `C:\Users\Harpreet\AppData\Local\Temp\rename-ai.cjs` is unused and safe to delete.
