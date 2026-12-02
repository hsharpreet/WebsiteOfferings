# SMS to other/multiple numbers, headings one more size down, coupons on two lines, wider demos
- From: owner via Telegram, 2026-12-02 20:11 UTC (msg 1175). Owner approved live release of this job after HQ review.
- Agent: frontend-dev + backend-dev

## Owner's words
"If they say yes to a text, we may have to confirm if they would like to see it on a different cellular phone because it might be a landline. ... We can put somewhere an input field with a number of the shop phone number inputted by default and with the ability to add multiple numbers. If they give me another number and say you can send it here, I can replace it, or if they say both, then I can put a comma and send to both the SMS numbers."
"One thing we wanted to change was the header fonts. Could it be a little bit smaller, also one more size down?"
"When it comes to the pricing tab, there are two coupons in the same line. I'm thinking we can just move it in the second line."
"In the demos ... I would probably want to increase the width a little bit more ... it's going to make it very tall to something normal size ... We have a lot of real estate on the page left, which is left emptied."
"On the phone, you would have to test and make sure that it's lined up like product one, two, three, animated websites in a sequence."

## Do
1. `/leads` Send SMS box: after "They said yes to a text", a "Send to" field pre-filled with the lead's phone, editable. Comma-separated, up to 3 numbers. Validate each as a North American number (10 digits, optional +1), show each parsed number as a small chip, and show an error per bad number. Label/help in EN/FR/ES: "Ask for a cell number if this is a landline. Separate several with commas."
   - `POST /api/leads/text-info` accepts `to: string[]` (1–3, validated server-side; default the lead's phone). Send to each with `sendSmsVoipms`; return a result per number (sent / sms_failed / bad_number). Mark the lead sent if at least one number succeeded. The 24 h one-send rule applies per lead (one click covers all numbers). Append to notes: "Info text sent: <interest> to <numbers> (verbal yes, <caller>)". STOP opt-outs: skip any number in `sms_optouts`.
   - Tests: default number, replace, two numbers, bad number, opt-out skip, partial failure, max 3.
2. Inner-page hero headings (`.portal-page-title` on /demos, /services, /ai-receptionist, /pricing): one more size step down from r95, still all four the same. Home unchanged.
3. `/pricing`: the two coupon codes (CHRISTMAS50 / CHRISTMAS60) each on their own line, wherever they currently share one line (banner and plan cards). EN/FR/ES.
4. `/demos` desktop: widen the layout (container max-width about 1440–1520 px, keep side gutters) so tiles sit more per row and the page gets shorter (for example the animated row 3–4 tiles across, Row 1 tiles wider). Keep the right-hand AI receptionist rail. No horizontal overflow from 1024 to 1920 px.
5. Mobile (380 px) order on `/demos` must be: Product 1 Custom Website → Product 2 Website + Booking → Product 3 Custom AI Receptionist → Animated Custom Website. Add a test for this order.
6. Do NOT change the SMS wording text (owner still picking).
7. Screenshots (1280, 1600 and 380 px; light) of /demos, /pricing, /services and the leads SMS box with two numbers into `docs/test-reports/2026-12-02-r96/`.

## Rules
No deploy (HQ deploys after review). No real texts. Lint, typecheck, full tests. Update `docs/STATUS.md`, add `## Result` here.


## Result
- **Files changed:**
  - `lib/leads/text-info.ts` — added `MAX_INFO_TEXT_NUMBERS = 3`, `normaliseLeadPhone`, `formatLeadPhone`, `parseLeadPhones`, recipient result types (`sent` / `sms_failed` / `bad_number` / `opted_out`), and updated `infoTextNoteLine` to log `Info text sent: <interest> to <numbers> (verbal yes, <caller>)`. Left `leadInfoMessage` SMS wording completely untouched.
  - `app/api/leads/text-info/route.ts` — accepts `to: string[]` (1–3, validated server-side; defaults to lead's phone), checks `sms_optouts` per number and skips opted-out recipients, sends via `sendSmsVoipms`, returns per-number `results`, marks lead sent if ≥ 1 succeeded (24 h rule per lead), and records sent numbers in lead notes.
  - `components/leads/LeadsView.tsx` & `lib/i18n/leads-list.ts` — added editable "Send to" field after "They said yes to a text" pre-filled with the lead's phone, comma-separated up to 3 numbers, parsed number chips, per-bad-number and max-3 errors, per-number send result summary, and EN/FR/ES help text ("Ask for a cell number if this is a landline. Separate several with commas.").
  - `components/portal/PricingTable.tsx` & `lib/i18n/pricing-table.ts` — split `CHRISTMAS50` and `CHRISTMAS60` onto two separate lines inside the `.pt-promo` banner in EN/FR/ES and verified plan cards stack both tiers on separate lines.
  - `app/globals.css` — stepped `.portal-page-title` down one size (`35.64 px` at 1280/1600 px, `21.96 px` at 380 px; Home unchanged), kept `.pt-title` subordinate (`clamp(24px, 20px + 0.8vw, 30px)`), widened `/demos` container (`.bookfront-portal .portal-section.demo-page { max-width: 1480px }`, overriding the `1120 px` portal cap) with 3 animated columns at `>= 1180 px` and 4 animated columns at `>= 1440 px` (2 symmetrical rows) while keeping the right sticky AI receptionist rail, and styled `.leads-text-to` / `.leads-phone-chips` / `.leads-phone-errors` / `.leads-send-results` / `.pt-promo-list`.
  - Tests: `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/leads-call-lists.test.ts`, `tests/unit/demos-layout.test.ts`, and `tests/unit/pricing-table-coupons.test.ts`.
  - Docs & screenshots: `docs/BOARD.md` (`WEB-116` in Review), `docs/STATUS.md`, and 12 screenshots in `docs/test-reports/2026-12-02-r96/`.
- **How it was checked:**
  - `npm run lint`: 0 errors, 0 warnings.
  - `npm run typecheck`: clean (`next typegen && tsc --noEmit`).
  - `npm test`: **892 passed (87 files)** (+12 tests covering default number, replace, two numbers, bad number, opt-out skip, partial failure, max 3, `/demos` mobile sequence & desktop width CSS, and `/pricing` two-line coupons in EN/FR/ES).
  - `npm run build`: green (81 static pages + Proxy).
  - Headless Chrome (light mode, 0 console/page errors, 0 px overflow):
    - `.portal-page-title` exact match across `/demos`, `/services`, `/ai-receptionist`, `/pricing`: `35.64 px` at 1280 & 1600 px, `21.96 px` at 380 px (Home `/` unchanged at `56.68 px` / `58.5 px` / `31.5 px`).
    - `/demos` desktop width & overflow: 0 px overflow at 1024, 1180, 1280, 1440, 1600, and 1920 px; container `1480 px` with gutters; 3 animated cols at 1280 px (`3628 px` tall) and 4 animated cols at 1600–1920 px (`3111 px` / `3081 px` tall).
    - `/demos` 380 px mobile order: `#website` (539 px) → `#booking` (1742 px) → `#ai` (2846 px) → `#animated` (3754 px).
    - `/pricing` coupons: `CHRISTMAS50` and `CHRISTMAS60` on distinct vertical lines in banner and all plan cards at 380, 1280, and 1600 px.
    - `/leads` SMS box (mocked API, no real texts): two numbers `403-555-0100, 587-555-0144` parsed into chips `(403) 555-0100` and `(587) 555-0144`, 0 px overflow at 380, 1280, and 1600 px.
    - 12 screenshots saved in `docs/test-reports/2026-12-02-r96/` (`demos-{1280,1600,380}.png`, `pricing-{1280,1600,380}.png`, `services-{1280,1600,380}.png`, `leads-sms-two-numbers-{1280,1600,380}.png`).
- **What's left:**
  - HQ reviews the diff and screenshots in `docs/test-reports/2026-12-02-r96/`, then deploys live (no deploy and no real texts sent in this run).
  - SMS wording stays untouched until the owner chooses the final wording and enables `LEADS_TEXT_INFO_ENABLED=1`.
