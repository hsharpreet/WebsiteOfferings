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
- [x] Tests: with no ID, or no consent, the pixel isn't loaded; with consent and an ID, it is loaded; events fire on the right steps.
- [x] The Result includes the owner's steps: where to find the Pixel/Dataset ID in Meta Events Manager (current path, from Meta's help page with a link) and where to put it.
- [x] All checks pass. Move WEB-078 to Review. Fill in `## Result` below.

## Result

What changed: the cookie banner has a third choice, Analytics and ads (EN/FR/ES). Essential only and Analytics only do not load Meta. With a digit id in `NEXT_PUBLIC_META_PIXEL_ID`, marketing consent, and the host bookfront.ca (or www), the site loads `fbevents.js` and sends PageView, ViewContent on /pricing, Lead when /request step 1 continues, InitiateCheckout (CAD quote) on the way to Stripe, and Purchase on /request/success and /onboarding. Purchase uses the Checkout session id as the event id and the paid amount in CAD. No name, email, or phone. Automatic config is off. There is no noscript pixel. An old stored choice (version 1) is asked again. Privacy (`lib/i18n/legal.ts`, shown on `/privacy`) names the Meta Pixel in EN/FR/ES. WEB-082 is the Conversions API idea. The pixel id was not set. Nothing was deployed.

Files: `lib/consent.ts`, `lib/consent.test.ts`, `lib/meta-pixel.ts`, `lib/meta-pixel.test.ts`, `lib/meta-purchase.ts`, `lib/meta-purchase.test.ts`, `lib/i18n/consent.ts`, `lib/i18n/legal.ts`, `components/legal/ConsentBanner.tsx`, `components/legal/MetaPixel.tsx`, `components/legal/PurchaseEvent.tsx`, `components/intake/IntakeForm.tsx`, `app/layout.tsx`, `app/globals.css`, `app/request/success/page.tsx`, `app/onboarding/page.tsx`, `.env.example`, `docs/specs/WEB-078-meta-pixel.md`, `docs/BOARD.md`, `docs/STATUS.md`, `docs/tickets/parking-lot.md`, `docs/media/ad-launch-plan.md`.

Checked: lint 0, typecheck clean, 413 tests, `npm run build` green (50 routes). Browser on localhost: 380 and 1280, EN/FR/ES. Three buttons, 44px at 380, one row at 1280, no sideways scroll. Essential only, Analytics only, and Analytics and ads stored the right flags. No request to Facebook or Google Analytics (localhost is not bookfront.ca, and no id is set). Version 1 consent shows the banner again. /request step 1 Continue still reaches step 2. No console errors. The script tag itself was not seen in the browser, because the host gate and the empty id keep it off; the unit tests cover “id + marketing + bookfront.ca loads the script”.

Left: the owner adds the id and rebuilds (steps below). Then deploy. WEB-082 (Conversions API) is not built. Notion sync skipped: Notion was not signed in.

### Where to put the Pixel ID

Meta’s help: a dataset ID is used as the pixel ID, and when a pixel was converted to a dataset the numbers are the same ([About datasets](https://www.facebook.com/business/help/750785952855662), [Dataset ID numbers are the same as pixel ID numbers](https://www.facebook.com/business/help/768703235046938)). Events Manager’s own steps use Data sources, then the source, then Settings ([traffic permissions](https://www.facebook.com/business/help/278125336598935), [dataset categories](https://www.facebook.com/business/help/1666235380728268)).

1. Open [Meta Events Manager](https://business.facebook.com/events_manager).
2. In the left menu, open **Data sources** (some accounts say **Datasets**).
3. Click the Bookfront pixel or dataset. The ID is shown with the name. Open the **Settings** tab and copy the **Dataset ID**. Digits only, usually 15 or 16. Do not copy an app id.
4. On the server, set `NEXT_PUBLIC_META_PIXEL_ID` to that number in the env used at **build** time (the live `.env`, not git). It is empty in `.env.example` on purpose.
5. Rebuild and redeploy. Until that rebuild, the pixel stays off. `NEXT_PUBLIC_*` is baked in at build time.
6. On bookfront.ca, choose **Analytics and ads**, then in Events Manager use **Test events** and confirm PageView. Leave automatic advanced matching off so Meta does not collect emails from the form. In the pixel’s Settings, an allow list of `bookfront.ca` stops other sites from sending events with this id.
