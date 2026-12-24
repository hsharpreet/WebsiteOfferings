# Plan: move Bookfront's 403 outgoing/SMS number to a new Calgary number (no code changes yet)
- From: owner via the HQ dashboard, 2026-12-24 12:55 MT (card C-20, "Riada Sales" caller name):
> We've tried all the options in here, and it's not going to work. What I'm thinking is we can get a new number now and replace it slowly, or maybe all at once, on our website. I will not release the number unless we have replaced it everywhere: all the settings and everything. We need to do the whole configuration: the SMS, whatever we send. I don't know what else it includes. That said, I have these two numbers that I find pretty nice and easy to remember. Let me know which one you would pick, and the steps for us to register the number again. Calgary city 587.885.3001 or 587.885.3003
- Context: HQ card C-20 (_HQ/cards/bf-caller-name.md): the 403 number (VoIP.ms) shows "Riada Sales" on many phones; VoIP.ms said no fix; Truecaller suggestion pending.
## Do
1. Find every place the current 403 number is used: grep the repo (site text, lib/, Retell config docs, SMS sender, emails, schema/JSON-LD, docs/guides), plus the outside places listed in docs (VoIP.ms DID + SMS, Retell imported number / SIP, Google Business Profile, Facebook/Instagram pages, Stripe business profile, email signatures, flyers, CNAM/caller name record, Truecaller). Output a checklist table: place, who changes it (code job / HQ / owner), order.
2. The two candidate numbers: how to check one before buying (is it available on VoIP.ms, does it show a caller name or spam flag: free lookups such as carrier CNAM lookups, Hiya/Truecaller/Nomorobo search). Recommend one with a reason.
3. Step-by-step: order the DID on VoIP.ms, enable SMS, set CNAM (caller name "BOOKFRONT"), connect it to Retell for outbound and SMS, keep the 403 number forwarding during the switch, then release only after every checklist item is ticked (owner's rule). Include costs (setup + monthly) with sources dated Dec 2026.
## Output
docs/research/2026-12-24-new-number-migration.md + `## Result` with a 6-line summary. No purchases, no code or config changes.
## How to work
- Files: Read / Grep / Glob / Edit / Write. Web search OK.
