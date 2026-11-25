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
- [ ] Recommended setup at the top, with exact VoIP.ms portal steps for sub-accounts, ring group and voicemail.
- [ ] The "only Mac rings" cause explained with a source.
- [ ] Sources linked.

Append `## Result`.
