# Run 1 (Claude): WEB-045, WEB-046, WEB-047, quick fixes
Brief and owner answers: `docs/requests/2026-11-24-pricing-and-site-overhaul.md`. Do only these three cards, in order, ticking each on the board.

- **WEB-045:** the Contact us form (`components/portal/AboutView.tsx`) uses `mailto:`, so "Send message" opens Outlook or Chrome. Make it POST to a server route that emails hello@bookfront.ca, using the email setup the sign-up webhook already uses (find it in the code). Add validation, spam protection (honeypot and/or rate limit), and clear "Thanks, message sent" and error states. EN/FR/ES. Unit test the route.
- **WEB-046:** show the phone **403-713-1007** (tap-to-call `tel:+14037131007`) in the Contact us section. Keep the number in one config place (e.g. `PRICING`).
- **WEB-047:** rename every customer-facing "AI receptionist" to **"Custom AI Receptionist"** (FR "Réceptionniste IA personnalisée", ES "Recepcionista IA personalizada"), including nav, headings, tiles and page titles. Don't rename code identifiers or URLs.

Lint, typecheck, tests. Don't deploy; don't touch Stripe. In the Result: files changed and how to see each change on localhost.
