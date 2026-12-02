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
