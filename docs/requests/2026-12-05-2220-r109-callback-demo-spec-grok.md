# r109 WEB-132: plan the call-back demo (spec only, no code) (grok)
- From: owner via Telegram, 2026-12-05 16:52 UTC (Tg 1541), D-004 = D: "we can definitely add the WhatsApp automation and callback feature as add-ons ... I would also like to see that callback feature in action on BookFront at some point so I know how it works and it's easier for me to talk to clients whenever they ask any questions."
- Read: `BookfrontRedesign/docs/research/2026-12-05-squirrels-ai-receptionist-study.md` (call-back section: about C$0.18/min, CRTC telemarketing rules, CRTC 2026-132 notice), `MASTER-PROMPT.md`, and how our Retell + Twilio AI receptionist works today (search the repo: Retell agent setup, the (855) line, booking webhooks, SMS).

## Write `docs/specs/WEB-132-callback-demo.md`
1. **What the demo does:** a missed or abandoned call to Bookfront's own (855) demo line → within about a minute the AI calls that number back ONCE, says it is Bookfront's automated assistant returning the call, and offers to book. No second attempt. The demo only calls back numbers on an allow-list (the owner's phone) until the owner and a lawyer approve wider use.
2. **How it works with our stack:** which Retell features (outbound call API, agent config) and Twilio pieces (status callback for missed/no-answer calls) are needed, with links to the current docs (checked today). Where the trigger lives in our code, and the data stored (minimal).
3. **Rules:** CRTC Unsolicited Telecommunications Rules and the National DNCL (does a single return call to someone who just called us count as telemarketing?), the automatic-dialer question (2026-132), and the identification wording. What the lawyer must check before we sell it. Quiet hours.
4. **Costs:** per call-back minute and a monthly estimate at light and heavy use.
5. **Steps** (`## Steps` checkboxes, 15–30 min each) to build it on the test setup first, then on the demo line behind a feature flag. A step for the owner to try it ("call the demo line, hang up, wait for the call").
6. **Open questions for the owner**, if any, in plain words.

## Rules
- Spec only: no code, no changes to Retell, Twilio, the phone line or the servers.
- Sources for every rule and price. English.
- Add the steps to the WEB-132 card line in `docs/BOARD.md` (keep it in Backlog).

## Report back
`## Result`: the spec path, a 5-line summary, the cost, and any question for the owner.
