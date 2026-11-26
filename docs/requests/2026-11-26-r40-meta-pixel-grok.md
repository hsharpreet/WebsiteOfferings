# Run 40 (Grok): WEB-078, Meta pixel + /request click tracking, only after cookie consent

- From: owner via Telegram, 2026-11-26 ("yes for all"). Item d = WEB-078. The plan is in `docs/media/ad-launch-plan.md` (Follow-up).

## What HQ understood
The ads (WEB-077) need conversion tracking. Build it so it's ready, but it stays **off until the owner adds the Pixel ID**.
- Env var `NEXT_PUBLIC_META_PIXEL_ID` (add it to `.env.example` only). With no ID, nothing loads.
- Load the Meta pixel **only after the visitor accepts analytics/marketing cookies** in the existing `ConsentBanner`. No pixel, cookies or network calls before consent, and none after "Essential only". If the consent model has no "marketing" category, add one in EN/FR/ES and update the privacy page text (`app/privacy`) to name Meta Pixel. Change only the needed lines.
- Events: `PageView`; `ViewContent` on /pricing; `Lead` when someone starts /request (step 1 submit); `InitiateCheckout` when they go to Stripe; `Purchase` on the thank-you/onboarding page after a paid session, with value and currency CAD, deduplicated with an event id. No personal data in events (no email, phone or name).
- Server-side Conversions API: **not now**. Add an `[idea]` card for it.

## Hard rules
- Respect consent strictly; Canadian privacy (PIPEDA/CASL) and Quebec Law 25 favour opt-in.
- EN/FR/ES for any visible text.
- Run lint, typecheck, tests and `npm run build`. If you can't run commands, say so plainly.

## Done means
- [ ] Tests: with no ID, or no consent, the pixel isn't loaded; with consent and an ID, it is loaded; events fire on the right steps.
- [ ] The Result includes the owner's steps: where to find the Pixel/Dataset ID in Meta Events Manager (current path, from Meta's help page with a link) and where to put it.
- [ ] All checks pass. Move WEB-078 to Review. Fill in `## Result` below.
