# Run 65 (Claude): site copy consistency — texts consent, phone numbers (build only, no deploy)
- From: HQ review of Run 63 (call guides). The writer found mismatches on the live site (2026-11-28). Toll-free reviewers and callers compare our pages, so they must agree.
- Agent: Frontend dev

## Do
1. **Texts consent (must fix):** the AI receptionist page FAQ says callers agree to booking texts by booking; `/messaging` and the booking form say consent is an **optional, unticked** checkbox. Make the AI receptionist FAQ (EN/FR/ES) match `/messaging` and `lib/booking/sms-consent.ts` exactly: texts only with opt-in; the AI receptionist's own call flow consent follows whatever `/messaging` states for the 855 line. Don't invent new legal claims; reuse sentences from `/messaging` / `lib/i18n/legal.ts`.
2. **Phone numbers:** home shows (855) 772-2650, pricing shows 403-713-1007. Find each number's role in code and docs (`lib/pricing.ts`, `lib/calcom-text.ts`, `lib/i18n/*`, `docs/22-call-cheat-sheet.md`, `docs/STATUS.md`). If the two roles are intentional (e.g. sales line vs AI receptionist demo line), **label each clearly** wherever shown ("Call our AI receptionist demo: …", "Talk to us: …") so nobody sees two unexplained numbers. If one is stale, replace it everywhere with the current one. Put the numbers in one constants file if they aren't already. Explain what you found in the Result.
3. **"Alberta-built" vs the Laval, QC footer:** don't change this; just list every place each appears (file + line) in the Result. HQ asks the owner.
4. Tests for the changed strings (EN/FR/ES), `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- **No deploy** (HQ deploys TEST, then live only with the owner's OK). No Twilio/Retell/Cal.com console changes. EN/FR/ES together. Don't touch prices.
- Update `docs/STATUS.md` and the Result below.

## Result

**Done 2026-11-29 (not deployed).**

**1. Texts consent.** AI receptionist FAQ "Do callers get a text?" (`lib/i18n/pages.ts`, `ai.faq`, EN/FR/ES) no longer says "by booking, they agree". It now says: booking texts only if they opt in; optional, empty by default, booking works without it; sent from a separate Bookfront booking number, each starting "Bookfront for" + shop name; reply STOP; details at bookfront.ca/messaging. All sentences come from `/messaging` and `lib/booking/sms-consent.ts`. Gap: `/messaging` says nothing about consent given on a phone call to the 855 line, so I did not invent any (see D-020).

**2. Phone numbers: both are real and intentional.** Already constants in `lib/pricing.ts`: `phoneDisplay` (855) 772-2650 = Bookfront's own toll-free line, answered by the Retell AI receptionist (sales/demo, books free calls); `contactPhoneDisplay` 403-713-1007 = Harry's direct line. Roles per `docs/06-pricing.md:26`, `docs/22-call-cheat-sheet.md:61`, `lib/calcom-text.ts`. Labels now: Home "Call our AI receptionist: (855)…" (new `aiLineLabel`, `lib/i18n/portal.ts`); Pricing button "Talk to us: 403-713-1007" (`lib/i18n/pricing-table.ts`); Contact page (About) "Talk to us" (`lib/i18n/pages.ts`); What you get and Support "AI receptionist line" (`lib/i18n/what-you-get.ts`, `support.ts`); AI receptionist page and demo shop already explain the 855 line. Legal pages and `/messaging` keep the 855 as the company/texting contact (unchanged). Nothing stale, so nothing replaced.

**3. "Alberta-built" vs Laval (not changed, for HQ to ask the owner).**
- "Alberta-built": `lib/i18n/pages.ts:89` (EN home trust line; FR line 474 "Conçu en Alberta"; ES line 857 "Hecho en Alberta"), shown by `components/portal/HomeView.tsx:62`. Also in a media capture `media/bookfront-ai-demo/capture/extracted/tokens.json` (not shipped).
- Laval, QC: `lib/pricing.ts:57` (`MAILING_ADDRESS`), rendered by `components/portal/PortalFooter.tsx:36` (every page footer), `app/messaging/page.tsx:54,146`, legal pages via `lib/i18n/legal.ts` (`privacyWhoWeAre`); `lib/legal-gaps.test.ts:14`; `docs/19b-twilio-booking-number.md:41`.
- Other "Alberta" uses are time zone / local demo shops, not claims about the company.

**Checks.** New `lib/i18n/copy-consistency.test.ts` (EN/FR/ES FAQ + labels). `npm run lint` clean, `npm run typecheck` clean, `npm test` 635 pass (62 files), `npm run build` green. Not checked in a browser. Left: D-020; HQ deploys TEST.

**HQ review (2026-11-29): PASS.** HQ re-ran: 635/635 tests, lint ok. Consent FAQ now matches /messaging (opt-in, unticked); both numbers intentional and now labelled. D-020 added for the owner (lean B: "Proudly Canadian"). **TEST deploy not done:** this HQ session's permission system blocked root SSH to the VPS; r58–r65 wait for TEST + live.
