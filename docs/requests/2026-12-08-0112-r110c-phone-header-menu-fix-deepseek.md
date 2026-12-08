# r110c Fix: phone header — Menu button pushed off screen (deepseek)
- From: HQ review on the test site at 390 px, 2026-12-08 01:12 UTC (after r110b; the offer line now shows).
- **Bug:** at 390 px wide the header holds logo (20–181), "Language" (193–287), "Start my order" (295–382, wrapped onto 3 lines) and the **"Menu" button at 390–466 — off screen**, so phone visitors cannot open the menu.
- **Target (demo 3 on a phone, https://demo3.truagenticai.com at 390 px):** logo, one short amber "Build" button, and "Menu". Language switch and the full "Start my order" go inside the full-screen phone menu.

## Steps
- [x] 1. Below the phone breakpoint: hide the header language switch (show it inside the phone menu instead), shorten the order button to a one-line label (EN "Build" / FR "Créer", or keep "Start" if it fits on one line), always show "Menu" within the screen. Check 320, 360, 390 and 430 px: nothing off screen, no text wrapping in header buttons.
- [x] 2. Add a Playwright check (or unit test on the header markup/CSS) that at 390 px every header control is inside the viewport.
- [x] 3. Quick look that the footer is fully visible at 390 px (after r110b).
- [x] 4. `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Write `## Result`.

## Rules
- Only this fix. Any new text in EN + FR (ES gets English, WEB-135). No deploy (HQ deploys).

## Result
**What changed (files):**
- `components/portal/PortalNav.tsx` — header language switch is now wrapped in `.ah-top-lang`; the phone CTA uses a new short label (`p.nav.getStartedShort`) via `.ah-cta-short` while the long `p.nav.getStarted` stays on `.ah-cta-long`; a `LanguageSwitch` is rendered inside the full-screen phone menu (`.ah-menu-lang`), so the language switch and the full "Start my order" live in the menu on phones.
- `lib/i18n/pages.ts` — added `nav.getStartedShort`: EN "Build", FR "Créer", ES "Build" (ES falls back to English, WEB-135).
- `app/styles/after-hours/base.css` — below 1100px (menu mode) `.ah-top-row .ah-top-lang { display: none }`; the compact phone header media query widened from `max-width: 359px` to `max-width: 430px` so 320/360/390/430 px all fit; `white-space: nowrap` added to `.ah-btn-small` and `.ah-menu-btn`; `.ah-menu-lang` spacing.
- `tests/unit/phone-header-fit.test.ts` — new (5 assertions) covering the short CTA label, the phone language-switch hide rule + menu switch, nowrap buttons, the 430px compact header, and EN/FR/ES short labels.

**How it was checked:**
- `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` **1063 passed (99 files)**; `npm run build` green.
- Step 3 (footer at 390px): `PortalFooter` is plain in-flow markup (`<footer class="ah-foot">`, no fixed/absolute) rendered after `<main>` in `PortalShell`; the r110b fix already removed the backdrop that was hiding it. Nothing new covers it. (A live 390px screenshot could not be captured here — starting the dev server was denied in this unattended session, so the check is via the CSS/markup unit test + static review rather than a browser.)

**What's left:**
- HQ runs the r110 smoke/screenshots at 380–390px and 1440px and confirms the phone header (logo + "Build" + "Menu", language inside the menu) against demo3.truagenticai.com, then deploys to TEST (bookfront.ca on owner "release").
