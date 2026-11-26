# Run 36 (Grok, research, docs only): click-by-click steps for (A) Zoho Mail Free on bookfront.ca and (B) connecting Meta ads + Facebook Page/Instagram for Bookfront

- From: owner via Telegram, 2026-11-26.

## Owner's words
> Perfect let's go with zoho free plan '7 zoho free'. And just to confirm, would you have access to the inbox and sent items in the free plan as well in free account?
> Send me the instructions on if there is anything special I need to do. Then I will try connecting you with Meta platform. Should I go ahead and create a Facebook page for bookfront.ca? I have already created an Instagram channel which is linked to my own channel. I don't know if I should have separated that from my own personal accounts, but it's still connected there.

## What HQ understood
The owner wants steps they can follow alone, **click by click, checked against the vendor's help pages as they are today**. The owner's standing rule: "make them more detailed and make sure they're the latest ones, because these websites keep moving stuff around". Every step needs a source link with a checked date. Where a screen may differ (e.g. a new vs old UI), give both paths.

### A. Zoho Mail Forever Free for bookfront.ca
Facts we already have:
- The domain's DNS is at **Web Hosting Canada (whc.ca)**. Nameservers: `parking1.whc.ca` / `parking2.whc.ca`.
- Today the MX is `emailfwd.bookfront.ca`, which is WHC email forwarding.
- Resend sends website emails through the `send` subdomain. Its records must keep working.
- DMARC is `v=DMARC1; p=none;`.

Find out:
1. Is the **Forever Free** plan still offered (Canada / zoho.com/.ca data centre, which one), how many users, and how to pick it at signup (it's often hidden behind the paid plans)?
2. Steps: sign up → add bookfront.ca → verify the domain (TXT at WHC) → create the mailbox(es). Suggest **one user `hello@bookfront.ca` + free aliases `contact@` and `support@`** if aliases are free. Then MX records at WHC (remove the old forwarding MX), SPF (merge Zoho + whatever already exists; don't break Resend), DKIM, keep DMARC. Where to click in WHC's DNS panel (their current help page).
3. What happens to mail during the switch, and how to test.
4. **Can an AI assistant (HQ) read the inbox and sent items on the free plan?** No IMAP/POP on free (Zoho pricing page). Check whether the **Zoho Mail REST API** (OAuth, api.zoho.com / mail.zoho.com/api) works on the free plan, with an official source. Also check whether an official Zoho MCP / Zoho connector for Claude exists, and if so which plans it supports. Give a clear yes/no with a source.

### B. Meta ads: Page, Instagram and the AI connector
1. Is a **Facebook Page required** to run Meta ads, including Instagram-only ads (official Meta help)? Recommend how to set up the business side cleanly:
   - a Bookfront **Facebook Page** owned from the owner's personal profile (is that normal and private? what shows publicly?);
   - a **Meta Business portfolio** (Business Manager);
   - an **ad account**;
   - switch the Instagram account to a **professional (business) account** and link it to the Page in Accounts Center / Business settings. Does the IG need to be separated from the personal Accounts Center? Pros and cons.
2. **Meta Ads MCP server** (official, `mcp.facebook.com/ads`, open beta since Apr 2026, docs at developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/): exact steps to connect it to **Claude Code** (CLI on Windows), what login/OAuth looks like, permissions to grant, the list of tools (read vs write), any spend limits or safety settings, and whether it needs a verified business. Also how to set an **account spending limit** in Meta as a safety net.

## Output
`docs/research/2026-11-26-zoho-and-meta-setup.md`:
- Top box: the answer to "can HQ read the free inbox?" plus "do I need a Facebook Page?" (≤6 lines).
- Then Part A steps and Part B steps, numbered, click by click, each with source + checked date.

## Hard rules
- Docs only. Don't sign up for anything or change DNS. Never print secrets.
- Unverified steps are marked "(not confirmed on official page)".

## Done means
- [ ] Both parts have numbered steps with sources dated 2026-11.
- [ ] Clear yes/no on free-plan inbox access with an official source.
- [ ] `## Result` filled in below.
