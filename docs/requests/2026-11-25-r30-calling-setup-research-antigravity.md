# Run 30 (Antigravity, research only): best way for the owner to make and take sales calls on VoIP.ms

- From: owner, 2026-11-25. Docs only, no code.

## Owner's words (for the record)
> I would probably need your suggestion, or maybe put Grok or anti-gravity 3 on research. What is the best way to make these calls? I have an iPad Pro M1. I have a MacBook Pro M1 Pro. I also have an Android phone, which belongs to me, so I don't want to use that. The thing is, MacBook would be turned off at some point, so we would not know if we are receiving calls when the MacBook is turned off. iPad is great to have, but I don't know if you have a special recommendation for this kind of setup. I have installed LIN phone app on my MacBook as of now, and also on the Android, but when I call my number, I only receive the call on the MacBook. For some reason, it does not come to my Android.

## What HQ understood
The owner cold-calls leads from /leads (click-to-call `tel:` links, built in WEB-042) using the VoIP.ms 403 number. Devices: iPad Pro M1, MacBook Pro M1 Pro, and a personal Android they'd rather not use for work. Problems: (1) when the Mac is off, incoming calls to the 403 number are missed; (2) Linphone on Mac and Android: calls only ring on the Mac.

Answer, with official VoIP.ms wiki links where possible:
1. **Why only one device rings.** HQ's guess to confirm or correct: one VoIP.ms (sub)account accepts only the latest registration, so the Mac "wins". Fix: one sub-account per device + a **ring group** (or "SIP URI / forward" routing) on the DID so all devices ring together.
2. **Never miss a call when devices are off:** DID routing with voicemail (email the voicemail to the owner), and/or failover forwarding to a cell number, and/or "ring group then voicemail". Exact steps in the VoIP.ms portal.
3. **Best app per device** for VoIP.ms: iPad (iOS) apps that keep ringing in the background (push notifications: e.g. Acrobits Groundwire, Zoiper Premium, Linphone; compare push support, cost, CallKit), Mac (Linphone, Zoiper, Telephone), and whether the iPad can open `tel:` links from /leads straight into the app. Recommend one setup.
4. **Caller ID:** outgoing calls show the 403 number; how to set the CNAM/caller-ID name on VoIP.ms and how reliable it is on Canadian mobiles.
5. **Call recording / notes:** if the app can record, what the rule is in Canada (one line, link the existing research file `docs/research/2026-11-25-cold-call-opening.md`).
6. **Headset:** one short recommendation (any decent USB-C/Bluetooth headset), no product links needed.

## Output
`docs/research/2026-11-25-calling-setup.md`, written for the owner: a "Recommended setup" box at the top (5–8 numbered steps), then details and sources. Plain words, short.

## Hard rules
- Docs only. Don't change app code. Don't deploy. Never print secrets. Don't sign up for anything.
- Paid apps: list price and why; the owner decides.

## Done means
- [x] Recommended setup at the top, with exact VoIP.ms portal steps for sub-accounts, ring group and voicemail.
- [x] The "only Mac rings" cause explained with a source.
- [x] Sources linked.

## Result

- **What changed (docs only, no app code touched):**
  - Created `docs/research/2026-11-25-calling-setup.md` with a 7-step Recommended setup box at the top and concise sections covering: (1) why only the Mac rang (VoIP.ms allows one active registration per account/sub-account; fix = one free sub-account per device + Ring Group + matching `vancouver1.voip.ms` POP server, since VoIP.ms has no Calgary POP); (2) exact VoIP.ms portal steps for sub-accounts, Ring Group, Voicemail-to-email attachment, and Busy/Unreachable/No Answer failovers (plus optional cell forwarding kept off per owner preference); (3) iPad Pro M1 and MacBook Pro M1 Pro app comparison (push notifications, CallKit, local recording, prices in CAD/USD, and iPadOS vs macOS `tel:` link behaviour from `/leads`); (4) outgoing 403 Caller ID setup and Canadian CNAM carrier limitations; (5) local vs VoIP.ms server-side call recording (`US$0.0025/min`) and one-line Canada rule linked to `docs/research/2026-11-25-cold-call-opening.md`; (6) short USB-C / multipoint Bluetooth headset recommendation; and verified official VoIP.ms Wiki + Apple Support links.
  - Updated `docs/BOARD.md` (added `WEB-075 [research]` under Done) and `docs/STATUS.md` (added Run 30 summary and Recent runs entry).
- **How it was checked:**
  - Verified VoIP.ms documentation via web search (Sub Accounts, Ring Groups, Voicemail, Call Forwarding, Servers/POPs, Caller ID/CNAM, Call Recordings, Softphones, VoIP.ms Softphone, Acrobits Groundwire, Linphone, Zoiper, Telephone) and Apple Support iPadOS 18.2+ Default Apps documentation.
  - Ran `npm run lint` (0 errors), `npm run typecheck` (clean), and `npm test` (35 files, 377/377 passed); confirmed `git status` shows only docs files.
- **What's left:**
  - Owner reads `docs/research/2026-11-25-calling-setup.md` and walks through the 7-step setup in the VoIP.ms portal (~10 minutes).
  - Owner decides whether to stay on the free iPad app (**VoIP.ms Softphone**) or pay **C$12.99 one-time** for **Acrobits Groundwire** (optional).
  - Notion sync skipped (not requested / unattended session).
