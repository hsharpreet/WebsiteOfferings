# Run 34 (Grok, research only): which mailbox for hello@bookfront.ca so the owner can read AND reply

- From: owner, 2026-11-25. Docs only.

## Owner's words (for the record)
> Now we're talking about emails. I would also like to know, if I have to respond, how can I respond from our official email? I know you told me that I have to buy an email plan or something where I can receive and send emails. Do some research, use one of your agents, and let me know which one you would suggest to start with. Whenever we have real customers, I would probably want to have the conversation there.

## What HQ understood
The site sends email through Resend (sending only). Emails to @bookfront.ca are forwarded or not received; the owner can't reply *as* hello@bookfront.ca. The domain is at whc.ca (Web Hosting Canada); DNS details are in `docs/16-deploy.md`. Recommend one mailbox option to start, for 1 person now, maybe 2–3 later.

Compare (prices in CAD per user per month, current as of today, with links):
- Google Workspace Business Starter
- Microsoft 365 Business Basic
- Zoho Mail (free tier and Mail Lite)
- whc.ca's own email hosting (the domain is already there)
- Fastmail / Proton (optional)

For each: price, mobile app quality (iPhone/iPad/Android/Mac), whether it can send as hello@ and other aliases (support@, billing@), Canadian data residency, and **whether it breaks or conflicts with Resend** sending (SPF/DKIM/DMARC records must include both; give the exact records pattern).

## Output
`docs/research/2026-11-25-business-email.md`: a "Recommendation" box at the top (which one and why, monthly cost), then a **step-by-step setup** written for the current admin screens (check the vendor's help pages, dated today; screens move, so link each step's official page), including the DNS records at whc.ca and how to keep Resend working. Then the comparison table and sources.

## Hard rules
- Docs only. Don't sign up, don't change DNS. Never print secrets.
- Add `WEB-080 [idea] Business mailbox for hello@bookfront.ca (research: docs/research/2026-11-25-business-email.md)` to Backlog.

## Done means
- [x] One recommendation, current prices with sources.
- [x] DNS records pattern that keeps Resend working.
- [x] Detailed setup steps linked to the official help pages.

## Result

What changed: `docs/research/2026-11-25-business-email.md` (new), `docs/BOARD.md` (WEB-080 in Backlog), `docs/STATUS.md` (run 34 note). No application code, no signup, no DNS change.

Recommendation: Google Workspace Business Starter, 1 user, CA$9.20/user/month on a 1-year term (about CA$110/year before tax). hello@, support@ and billing@ are free aliases. If the mail must sit in Canada, Zoho Mail Lite on the Canada data centre is C$1.25/user/month. Live DNS today forwards mail through WHC (`emailfwd.bookfront.ca`). Resend stays on `send.bookfront.ca` and `resend._domainkey`. The root SPF becomes one line, `v=spf1 include:_spf.google.com ~all`, and the MX becomes `smtp.google.com`.

How it was checked: vendor pricing and help pages fetched 2026-11-25; public DNS for bookfront.ca read the same day. Lint clean, typecheck clean, 385/385 tests. No app files changed, so the site was not opened in a browser.

What's left: the owner follows the setup steps in the research note when he wants the mailbox. Do not change nameservers. After the MX switch, confirm `send` and `resend._domainkey` are still in place and that a website email still arrives.
