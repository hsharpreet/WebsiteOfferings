# Zoho Mail Free on bookfront.ca, and Meta ads for Bookfront

_Run 36 (Grok), 2026-11-26. Docs only. Official pages were opened on this date. Nobody signed up. DNS was not changed. Public DNS was only read._

Screens move. If a label differs, follow the linked page. A step whose click was not on an official page is marked **(not confirmed on official page)**.

> ## Answers
>
> **Can HQ read the free inbox and Sent?** Yes, after you connect Zoho’s own Mail MCP and allow the mail tools. Zoho’s FAQ says that connector works on free and paid plans, and its user tools send, receive and reply. IMAP, POP and Apple Mail cannot connect on the free plan. Nothing is connected today.
>
> **Do you need a Facebook Page?** Yes. Create a Page named Bookfront from your personal Facebook profile. Meta’s Ads Manager help says a Page is required to run Instagram ads there. Your personal profile is not shown on the Page. Keep the Instagram account you already made. Switch it to a Business professional account and link it to that Page. You do not need a second Instagram login.
>
> **Special Zoho step.** Forever Free is still offered (up to 5 users, 5 GB each, one domain, $0), and only if the account is on the US, EU or India data centre. A signup from Alberta is offered the Canada data centre, which does not include this plan. Pick United States on the country field. Mail will not sit in Canada. A Zoho verification TXT for the US data centre is already on bookfront.ca. Sign in before you create a second account.

## What is true on the domain today

Read from public DNS on 2026-11-26. Nameservers are still `parking1.whc.ca` and `parking2.whc.ca`. Edit DNS in the WHC client area. Do not change the nameservers.

| Type | Host | What it is now | What to do |
| --- | --- | --- | --- |
| MX | `@` | `emailfwd.bookfront.ca` (priority 1). WHC forwarding, not a mailbox | Replace with Zoho’s three MX rows after the mailbox exists. Delete this one |
| TXT | `@` | `v=spf1 a mx include:emailfwd.whc.ca ~all` | Edit this one line. Do not add a second SPF record |
| TXT | `@` | A `google-site-verification` record | Leave it |
| TXT | `@` | A `zoho-verification=…zmverify.zoho.com` record. The `.zoho.com` ending is Zoho’s US data centre | Leave it if Zoho’s screen shows the same code. That attempt is already the US data centre |
| TXT | `_dmarc` | `v=DMARC1; p=none;` | Add a report address. Keep `p=none`. One record only |
| TXT | `resend._domainkey` | Resend’s DKIM key. Already published | Leave it. Do not regenerate it in Resend |
| CNAME | `send` | `send.forge.rmta.net` | Leave it. This is how the website’s mail is authorised |
| A | `@` | The website. Do not look this up to change it | Leave it |
| CNAME | `www` | `bookfront.ca` | Leave it |

The website sends through the Resend API. It does not send through this MX. Customer replies use `hello@bookfront.ca`, which is why the mailbox has to exist. Resend’s SPF lives behind `send.bookfront.ca`. It does not need to be copied onto the root.

Before you delete the old MX, open the domain in the WHC client area and write down the current “Forward to” address. Mail that has already been forwarded stays in that old inbox. **(The exact menu name for the forwarder was not on WHC’s DNS article.)**

## Part A. Zoho Mail Forever Free

Do this in one sitting. WHC says a DNS change is generally in effect in about 4 hours and can take up to 48.

### A1. Open the free plan, not a paid card

1. Open [Zoho Mail pricing](https://www.zoho.com/mail/zohomail-pricing.html).
2. Find the card labelled **Mail Free**. It says “Forever free. No credit card required”, “Up to 5 users”, “Custom email for one domain”, “5 GB mail storage per user”, and “IMAP/ POP/ Active Sync not included.” The same card lists a mobile app.
3. Click **Sign up** on that card. The address should be `https://mail.zoho.com/signup?type=org&plan=free`.
4. Lower on the same page, a box labelled **Forever Free Plan** points at `workplace.zoho.com`. Do not use that one. That is the Workplace bundle. The footnote on the box says the free plan is available only in select data centres.
5. If the Mail Free card is missing and the page only offers paid plans, stop. That data centre does not sell this plan. Do not enter a card.

A sixth user moves every user onto a paid plan. One person plus aliases stays inside the five.

Source, checked 2026-11-26: [pricing](https://www.zoho.com/mail/zohomail-pricing.html). The US / EU / India limit is on [Compare Zoho Mail](https://www.zoho.com/mail/compare/overview.html) (“Is Zoho Mail free?”). The same limit is in [Subscription](https://www.zoho.com/mail/help/adminconsole/subscription.html) (“selected data centers”).

### A2. Pick the United States data centre

Zoho chooses the data centre from the country on the signup form. That field is pre-filled from your IP. From Alberta it will say Canada. Canada’s data centre is Toronto, with Montreal as the spare. The free plan is not offered there.

1. On the signup form, change the country from Canada to **United States**.
2. Use an inbox you already read as the sign-in and recovery address. Do not use hello@ yet. It cannot receive until the MX change.
3. Organisation name: **Bookfront**. Do not buy a domain from Zoho. You already own bookfront.ca at WHC.
4. Finish signup. Zoho may text a code to your phone. No card.

After you are in, look at the address bar:

| Address you see | Data centre | Free plan |
| --- | --- | --- |
| `mailadmin.zoho.com` or `accounts.zoho.com` | United States | Yes |
| `mailadmin.zoho.eu` or `accounts.zoho.eu` | Europe | Yes |
| `mailadmin.zoho.in` or `accounts.zoho.in` | India | Yes |
| `mailadmin.zohocloud.ca` or `accounts.zohocloud.ca` | Canada | No. Stop. Do not add the domain here and do not pay |

If the form will not let you change the country, or you land on `zohocloud.ca`, email support@zohomail.com and wait. Do not start a second organisation until you know the first one failed.

The domain already has a Zoho verification TXT ending in `zmverify.zoho.com`. That is the US verifier. Sign in at [mail.zoho.com](https://mail.zoho.com) with the email you used for that attempt before you create another account. If that login opens an organisation, skip A1 and continue at A3.

Source, checked 2026-11-26: [Know your datacenter](https://www.zoho.com/know-your-datacenter.html) (country field, pre-filled from your IP; Canada’s sites are Toronto and Montreal). Free-plan data centres: [Compare Zoho Mail](https://www.zoho.com/mail/compare/overview.html).

### A3. Add bookfront.ca

Adding the domain does not move mail. Zoho says verification alone does not change delivery.

1. Open the [Zoho Mail Admin Console](https://mailadmin.zoho.com). On EU or India, the host will match A2. Do not force the `.com` host if your login is on another data centre.
2. Click **Domains** in the left pane.
3. Click **Add**.
4. Enter `bookfront.ca`. Do not search for a new domain and do not click **Buy**.
5. Click **Add** again.

Source, checked 2026-11-26: [Add a domain you already own](https://www.zoho.com/mail/help/adminconsole/add-domains.html). Last updated line on the domains overview: [Domains](https://www.zoho.com/mail/help/adminconsole/domains.html), 24 November 2026.

### A4. Prove you own the domain (TXT at WHC)

Zoho shows a TXT value that looks like `zoho-verification=zb…….zmverify.zoho.com` on the US data centre. The TLD changes with the data centre (`zoho.eu`, `zoho.in`). Copy it from the screen. One verification TXT is already published. If Zoho shows that same value, do not add another. Click **Verify**. If Zoho shows a different value, add the new one and leave the old one until Verify succeeds, then delete the old one.

WHC, current article:

1. Sign in at [clients.whc.ca](https://clients.whc.ca/).
2. Select **Domains** from the side menu.
3. Click **bookfront.ca**.
4. Select the settings gear at the top right, then **Advanced DNS Manager**.
5. Click **Add Record** only if the value on Zoho’s screen is not already in the list.
6. Type **TXT**. Name **@**. TTL **14400**. Paste Zoho’s value. Click **Save All Records**.

WHC’s own page still describes that gear path, and the same page offers a newer client-area interface. If the domain page shows **DNS Zone Editor** instead of the gear, use that. It edits the same zone. **(The words “DNS Zone Editor” are the September 2025 name used in the previous pass. They were not a heading on the article opened today.)**

Do not delete the SPF line, the Google site-verification line, or the existing Zoho line while you do this.

Go back to Zoho and click **Verify**. You can send before this is done only from a Zoho address. You cannot receive at @bookfront.ca until A8.

Source, checked 2026-11-26: [Domain verification](https://www.zoho.com/mail/help/adminconsole/domain-verification.html), updated 8 October 2026. WHC: [How to update DNS records](https://clients.whc.ca/en/knowledgebase/1301/How-do-I-manage-DNS-A-AAAA-CNAME-MX-SRV-TXT-entries-for-my-domain.html).

### A5. One mailbox, hello@, plus two aliases

Aliases are included. Zoho’s limits table says every mailbox, on every plan, can have 30 aliases (the main address plus 29). An alias does not use one of the five users. The alias help says aliases exist for free and paid users once a domain is hosted, and that the user can send and receive as the alias. The alias is added to the From menu.

Make one user. Do not make contact@ or support@ their own users.

1. In the Admin Console, click **Users**.
2. Click **Add**.
3. First name and last name: your own, or **Bookfront** / **Hello** if you would rather the mailbox not carry a personal name.
4. Set the username to `hello` and the domain to `bookfront.ca`. That is hello@bookfront.ca.
5. Set a password, or click **Auto-generate**. The password needs at least 8 characters, one number and one special character. Send the credentials to the inbox you already read. Do not send them to this chat.
6. Role: you are already the super admin from signup. If this new row asks for a role, choose **Administrator** only if you want a second login. If signup already created your user, skip creating a second person and add the domain address onto the user you have, or make hello@ the one mailbox and use that login. Stay at one user.
7. Click through until the user exists.

Then the aliases:

1. Click the hello@ user.
2. Open **Mailbox Settings**, then **Email Alias**.
3. Click **Add**.
4. Username `contact`, domain `bookfront.ca`. Click **Add**.
5. Repeat for `support`.
6. Leave “Set as Mailbox Address” off, so hello@ stays the main address.

If Zoho says “This operation has been restricted”, email support-as@zohocorp.com with the address you tried. They say the review takes 24 to 48 hours. Do not work around it by creating extra users.

Do not turn on a catch-all. Zoho’s limits page says a catch-all collects spam sent to addresses that do not exist.

You can send as these addresses once the domain is verified. Replies from the outside still go to the WHC forwarder until A8.

Source, checked 2026-11-26: [Adding users](https://www.zoho.com/mail/help/adminconsole/adding-users.html), updated 9 November 2026. Aliases: [User settings](https://www.zoho.com/mail/help/adminconsole/user-settings.html), updated 6 November 2026. Limit of 30 for all users: [Rates, limits, and policies](https://www.zoho.com/mail/help/adminconsole/rates-and-limits.html), updated 2 November 2026.

### A6. DKIM (a new TXT, different name)

1. Admin Console → **Domains** → **bookfront.ca**.
2. Open the **Email Configuration** tab and select **DKIM**.
3. Click **Add**.
4. Selector name: `zoho`. Key length: **2048** if WHC accepts the long value. If the save fails, delete that selector and add it again at **1024**. **(WHC’s article does not state a length limit.)**
5. Zoho shows a TXT value. In WHC’s Advanced DNS Manager, **Add Record**. Type **TXT**. Name `zoho._domainkey`. TTL **14400**. Paste the value. **Save All Records**.
6. This is a new name. It does not replace `resend._domainkey`.
7. Back in Zoho, click **Verify** on that selector.

Both keys can exist. Zoho signs mail you send from Zoho. Resend signs mail the website sends.

Source, checked 2026-11-26: [DKIM configuration](https://www.zoho.com/mail/help/adminconsole/dkim-configuration.html), updated 1 October 2026.

### A7. Replace the SPF line (one record only)

In WHC, edit the TXT that already starts with `v=spf1`. Change the value to:

```text
v=spf1 include:zohomail.com ~all
```

Save. Do not click Add for a second TXT that also starts with `v=spf1`. Two SPF records make both fail.

That `include:zohomail.com` is the value on Zoho’s SPF page for the generic (US) setup. If Email Configuration → **SPF** on your domain shows a different include, because you landed on EU or India, copy that include and keep the rest of the line. EU and India hosts are not `zohomail.com`.

Use `~all`, not Zoho’s stricter `-all`. Zoho says `-all` means no other server may send as the domain, and `~all` is the soft-fail when you are not the only sender. The website sends through Resend. Do not add `include:amazonses.com`, `a`, `mx`, or `include:emailfwd.whc.ca` to this line. Resend’s own SPF is already behind `send.bookfront.ca`.

Then in Zoho: **Domains** → **bookfront.ca** → **Email Configuration** → **SPF** → **Verify SPF Record**.

Source, checked 2026-11-26: [SPF configuration](https://www.zoho.com/mail/help/adminconsole/spf-configuration.html), updated 1 October 2026. Resend’s layout, still the records seen in DNS today: [Custom return path](https://resend.com/docs/dashboard/domains/custom-return-path.md).

### A8. Switch the MX, then delete the forwarder

Still in WHC’s Advanced DNS Manager. Add three MX records. Name `@`. TTL **14400**. Then delete the old one.

| Priority | Destination |
| --- | --- |
| 10 | `mx.zoho.com` |
| 20 | `mx2.zoho.com` |
| 50 | `mx3.zoho.com` |

Those three are the US set, which is the set for the free plan when the admin host is `mailadmin.zoho.com`. Zoho’s delivery page says the ending changes with the data centre and that the only correct list is **Tools & Configurations** in the Admin Console. If that screen shows different hosts, use those hosts and ignore the table above.

WHC’s MX form asks for Priority and Destination. If it adds a trailing dot on its own, leave the dot.

After the three rows are saved, remove the MX whose destination is `emailfwd.bookfront.ca`. One set only. Zoho says any other MX conflicts and mail can be lost. **(WHC’s article shows Add, and Edit in cPanel. It does not name the delete control. Use the remove control on that row.)**

You do not have a WHC hosting cPanel for this domain in the notes we have. Stay in the client-area DNS manager. Do not open cPanel’s MX Entry and let it “detect” a route.

In Zoho, open the domain and verify the MX when the lookup shows the three Zoho hosts. Delivery starts when the new MX is visible, which can be before Zoho’s button turns green.

Source, checked 2026-11-26: [Configure email delivery](https://www.zoho.com/mail/help/adminconsole/configure-email-delivery.html), updated 1 October 2026. WHC MX steps: the same DNS article as A4.

### A9. Keep DMARC, and ask for reports

Edit the existing TXT on `_dmarc`. One record only. Set it to:

```text
v=DMARC1; p=none; rua=mailto:hello@bookfront.ca
```

`p=none` does not block mail. It asks receivers to mail a report to hello@. Leave it there. Do not set strict SPF alignment (`aspf=s`). Resend’s envelope is `send.bookfront.ca`, which matches bookfront.ca only in the default relaxed mode.

Source, checked 2026-11-26: the record above is the current one plus a report address. Zoho’s DMARC page is [DMARC policy](https://www.zoho.com/mail/help/adminconsole/dmarc-policy.html). **(That page was not re-opened step by step in this pass. The record value is the one already published, plus `rua`.)**

### A10. What happens to mail, and how to test

Until the new MX is visible from the outside, new mail still goes to the WHC forwarder and on to whatever address you wrote down. After it is visible, new mail goes to Zoho only. Mail that already arrived in the old inbox stays there. Zoho has nothing to import, because the forwarder is not a mailbox you can migrate. For a few hours, some senders may still use the old MX. WHC says to allow up to 48 hours.

Nothing in this change stops the website sending. Resend does not use the domain MX.

Check, in this order:

1. In WHC, confirm `send` is still a CNAME to `send.forge.rmta.net`, and `resend._domainkey` is still the TXT that was there before you started.
2. In [Resend → Domains](https://resend.com/domains), bookfront.ca should still say verified. Do not remove the domain. Do not start a flow that issues a new DKIM key.
3. From a personal inbox, send a new message to hello@bookfront.ca. It should arrive in Zoho, not in the old forward.
4. In Zoho, reply as hello@. Also send one as contact@ and one as support@, using the From menu. They should arrive.
5. Send a Bookfront site email (the contact form, or a Resend test to yourself) and confirm it still arrives.
6. On your phone, install the Zoho Mail app and sign in there. The pricing page includes the mobile app on Mail Free. Apple Mail, Outlook and the Gmail app cannot add this account. IMAP, POP and ActiveSync are not on this plan.

Read and send on the web at [mail.zoho.com](https://mail.zoho.com) (or the EU or India host if that is where you landed).

### A11. Can HQ read the inbox and Sent on the free plan?

**Yes, through Zoho Mail MCP. No, through IMAP.**

| Way in | Free plan | Source |
| --- | --- | --- |
| IMAP, POP, ActiveSync, Apple Mail | No | Pricing page and [Compare Zoho Mail](https://www.zoho.com/mail/compare/overview.html), both checked 2026-11-26 |
| Zoho’s web mailbox and the Zoho Mail mobile app | Yes | Pricing page: “Mobile app”, and “IMAP/ POP/ Active Sync not included” |
| Zoho Mail MCP (an assistant, with your permission) | Yes. “Zoho Mail MCP works with both free and paid Zoho Mail plans.” User tools include send, receive and reply, plus folders | [Zoho Mail MCP FAQ](https://www.zoho.com/mail/help/mcp/getting-started.html), question 2 and the user-task list, checked 2026-11-26 |
| Zoho Mail REST API called directly | Zoho does not publish a yes or a no for Mail Free. The overview says the plan and the user’s permissions decide which calls work. Getting started only requires a Zoho Mail account. The supported way for an assistant is the MCP, which uses those APIs | [API overview](https://www.zoho.com/mail/help/api/overview.html) and [Getting started with the API](https://www.zoho.com/mail/help/api/getting-started-with-api.html) |

There is no built-in “Zoho” switch in Claude’s connector list. Zoho says that plainly. You create a server in Zoho’s MCP console and connect it yourself. The connector is free. It can only do what your mailbox is allowed to do. Data it returns to the assistant is not encrypted again by the MCP. The MCP address it gives you is as sensitive as a password. Do not paste it into Telegram.

Zoho’s written Claude steps are for the **Claude desktop app**, and the page says those steps are for free-plan users of that app. Claude Code is not named there.

Do this only after hello@ can receive (A8), and only if you want HQ to read the mail:

1. Sign in at [mcp.zoho.com](https://mcp.zoho.com) with the same Zoho user. The data centre follows the account.
2. Click **Create MCP Server**. Name it `bookfront-mail`. Click **Create**.
3. Click **Add Tools**. Choose **Zoho Mail**.
4. In **Group view**, tick the groups for reading and replying to mail (inbox, folders, send, reply). Skip the admin groups (users, domains, spam policy) unless you want the assistant to change those. **(The group titles are on that screen. They were not copied as a fixed list.)** Click **Add Now**.
5. Open **Connect** in the left pane. Copy the snippet or the MCP URL for your client. Treat it like a password.
6. Official path, Claude desktop: **Settings** → **Developer** under Desktop app → **Edit Config**. That opens `claude_desktop_config.json`. Zoho’s page says to paste the snippet from **Connect → MCP Clients → Cursor** tab into that file. Save. A browser opens on your computer. Click **Allow**, tick the permission box, click **Accept**. Quit Claude and open it again.
7. Claude Code on Windows is **not** on Zoho’s Claude page. If that is the app HQ uses, add the URL Zoho shows under Connect as a remote HTTP server, user scope, and sign in when it asks. **(The exact `claude mcp add` line is not on Zoho’s page.)** Do not put the URL in this chat.

To take the access away: remove the connector in the assistant. Zoho says that revokes the mailbox access.

Source, checked 2026-11-26: [Configure the MCP server](https://www.zoho.com/mail/help/mcp/mcp-server-configuration.html), [Connect clients](https://www.zoho.com/mail/help/mcp/configure-mcp.html), [Claude desktop steps](https://www.zoho.com/mail/help/mcp/mcp-claude.html), [FAQ](https://www.zoho.com/mail/help/mcp/getting-started.html).

## Part B. Facebook Page, Instagram, and the ads connector

### B1. Yes, create the Page. Your profile stays yours

Create a Page. Do not turn on professional mode on your personal profile. Meta’s comparison says a Page is the right object for a business, and a profile in professional mode is for a person.

What is public: the Page name, category, bio, photos, and any phone, site or email you type onto the Page. What is not: Meta’s setup article says information from your personal profile does not appear on the Page unless you post it there. The profile and the Page are separate. Owning the Page from your personal login is the normal path. Meta requires a profile before you can create a Page.

The limited exception: inside the Instagram app, Ad tools will offer a Page and also a **Skip**. If you skip, later boosts in that app do not ask again. That path is not Ads Manager, and it is not the connector below. Do not use Skip.

1. On a computer, sign in to Facebook with your personal profile.
2. Click **Pages** on the left.
3. Under **Your Pages and profiles**, click **Create new Page**. If you do not see it, scroll that section.
4. Page name: **Bookfront**. Category: a business or website category that fits. Click **Create Page**.
5. Add a short bio, the site `https://bookfront.ca`, and the contact email only if you want it public. Skip inviting friends.
6. Use the Bookfront mark from `media/brand-kit/` when you are ready. You can add photos later.

On the phone, the same article says: menu (top left) → **Pages** → **Create** → name → category → **Create**.

Older help in some countries still says choose **Public Page**, then **Get started**. If you see that, choose the public Page, not a profile. **(That older sequence was on non-English help pages, not on the English article opened for the steps above.)**

Source, checked 2026-11-26: [How to create a Facebook Page](https://www.facebook.com/business/help/1199464373557428). Profile is separate from the Page: [Set up your Facebook business Page](https://www.facebook.com/business/help/1968057156746246). Page rather than professional mode: [Professional mode or a Page](https://www.facebook.com/business/help/1608528132896450). Page required for Instagram ads in Ads Manager: [Create Instagram ads in Meta Ads Manager](https://www.facebook.com/business/help/1634705703469129). The Skip button: [Use Ad tools to boost an Instagram post](https://www.facebook.com/business/help/1067656009937668).

### B2. Create one business portfolio named Bookfront

A business portfolio (this used to be called Business Manager) is the folder for the Page, the Instagram account and the ad account.

1. Open [business.facebook.com](https://business.facebook.com) and sign in with the same personal profile.
2. Click the dropdown under **Home** at the top left.
3. Click **Create a business portfolio**.
4. Name: **Bookfront**. Meta says this name is visible across Meta, so use the public business name. No special characters.
5. Enter your first and last name and a business email. Meta uses the email to write to you. It is not shown to customers.
6. Click **Create** or **Create portfolio**. Confirm the email when it arrives.

You can personally create two portfolios. Switching the Instagram account to professional will also create a portfolio, named like the Instagram account (B3). Keep Bookfront as the one you use, and move the Instagram account into it. Do not end up running ads from a second, accidental portfolio.

Source, checked 2026-11-26: [Create a business portfolio](https://www.facebook.com/business/help/1710077379203657). The automatic Instagram portfolio: [Business portfolios and Instagram professional accounts](https://www.facebook.com/business/help/1716703571964355).

### B3. Instagram: switch to Business, and link the Page

Keep the Instagram account you already created. You do not need a new one, and you do not need to pull it out of your Accounts Center onto a different Facebook login.

Meta’s current boost flow says an Instagram business or creator account must be connected to a personal Facebook profile to reach a Meta ad account. That link is normal. Separating it onto a second Facebook user makes recovery harder and is not what those steps ask for.

What changes when it becomes professional:

- It cannot be private. If it is private now, pending follow requests are accepted and the account becomes public.
- Posts you share to Facebook go to the Bookfront Page, not to your personal profile.
- You can switch it back to personal later. You then lose Ads Manager, Business Suite and insights.

A business account is the right type for Bookfront. A creator account is for a person.

On the phone, Instagram app:

1. Tap your profile picture (bottom right).
2. Tap the menu, then **Settings and activity**.
3. Under **For professionals**, tap **Account type and tools**.
4. Tap **Switch to professional account**. If it is already professional, skip to the Page link below.
5. Pick a category. The category does not choose business versus creator.
6. Tap **Switch to professional account**.
7. Choose **Business**. Tap next.
8. When it offers a Facebook Page, connect **Bookfront**. Do not tap Skip. If it created a new Page by mistake, disconnect that one and connect Bookfront (steps below).

Link or change the Page later, still in the app:

1. Profile → **Edit profile**.
2. Under **Public business information**, tap **Page**.
3. Tap **Connect or create**, then **Continue**.
4. Review the Facebook login. Use the profile that owns the Bookfront Page. Tap **Switch Facebook account** only if it offered a different one.
5. Choose **Bookfront**. Tap **Connect**.

If a new portfolio appeared with the Instagram account’s name, open [business.facebook.com](https://business.facebook.com), remove the Instagram account from that extra portfolio, and add it to the Bookfront portfolio. Meta says an Instagram profile that is linked only to a personal profile, and not to a Page, cannot be added to a portfolio. Connecting the Page in the steps above is what removes that block.

Source, checked 2026-11-26: [Set up a professional account](https://www.facebook.com/business/help/502981923235522). [About professional accounts](https://www.facebook.com/business/help/138925576505882). [Connect Instagram and a Page](https://www.facebook.com/business/help/898752960195806). Must be on a personal profile to boost: [Boost with Meta Account](https://www.facebook.com/business/help/202248364737659). Move portfolios: [Business portfolios and Instagram](https://www.facebook.com/business/help/1716703571964355) and [If you can’t add Instagram](https://www.facebook.com/business/help/567938347644871).

### B4. Create the ad account

Meta’s ad-account article says that before you can advertise in Ads Manager you need a Page you control, and a payment method. Add the payment method only when you are ready to spend. Creating the account does not run an ad.

1. In Business Suite, open **Settings**.
2. Click **Accounts**, then **Ad accounts**.
3. Click the **Add** dropdown.
4. Click **Create a new ad account**.
5. Name: **Bookfront**. Time zone: **America/Edmonton** (the Calgary zone). Currency: **CAD**. Pick the zone name, not a bare GMT offset. **(The article says to enter the time zone and the currency. It does not print the exact dropdown label, and it does not say whether you can change them later.)**
6. Choose **My business**, not a client business.
7. Tick the terms. Click **Create ad account**.
8. If it offers **Add payment info**, click **Done** and add the card later, before the first campaign.

A new portfolio can create one ad account. The limit rises after a campaign delivers and a payment is made.

Source, checked 2026-11-26: [Create an ad account](https://www.facebook.com/business/help/407323696966570) and [Add an ad account to a portfolio](https://www.facebook.com/business/help/910137316041095).

### B5. Set a spending limit before anything is turned on

This is the safety net. It caps the whole ad account, for its lifetime, across every campaign. When the account hits the limit, ads pause. You must be an admin of the ad account. A change takes about 15 minutes. Accounts that use “available funds” (a prepaid balance) cannot set this limit. If you later pay from a prepaid balance, this control will not be there, so don’t switch the account to that mode.

The first-campaign note already picks **$280 CAD** as the cap (`docs/media/ad-launch-plan.md`). Use that number unless you want a lower one. A lower one is safer for a first test.

1. Open [Payment settings](https://www.facebook.com/ads/manager/billing/transactions) in Ads Manager (or Ads Manager → billing).
2. In **Account spending limit**, click **Options**.
3. Click **Set limit**.
4. Enter the amount in CAD.
5. Click **Save**, then **Done**.

Do this before you ask an assistant to activate a campaign. The connector’s create tools make campaigns paused. The tool that turns them on spends money. The limit is what stops the account if that happens.

Source, checked 2026-11-26: [Set an ad account spending limit](https://www.facebook.com/business/help/203321833042958).

### B6. Connect the official ads MCP to Claude Code on Windows

The server is Meta’s, at `https://mcp.facebook.com/ads`. It has been in open beta since the April 2026 launch of Meta’s ads connectors. Claude Code is on Meta’s supported-client list (page updated 12 November 2026). You do not need a Meta developer app when the server recognises the client. You do not need a verified business for the steps on the get-started page. That page does not mention verification. **(It also does not say “verification is unnecessary” in those words.)**

You sign in with the personal Facebook that owns the Bookfront portfolio. The dialog is Facebook Login for Business. You choose the business and the ad account, then you approve permissions.

In PowerShell, from any folder:

```text
claude mcp add --transport http --scope user meta-ads https://mcp.facebook.com/ads
```

`--scope user` makes it available in every project. Without that flag, Claude Code adds it only to the current folder.

Then either:

- run `claude mcp login meta-ads`, or
- start Claude Code, type `/mcp`, select **meta-ads**, and authenticate.

A browser opens. If it does not, copy the URL the command prints. Sign in. Review the permissions. Select the Bookfront portfolio and the Bookfront ad account. Approve.

Check with `claude mcp list`. A finished login shows **Connected**. One that still needs the browser shows **Needs authentication**.

The first prompt to try, and the only one to try until the spending limit is saved: “List my ad accounts.”

Permissions Meta lists for a token. The login dialog may present these as a bundle rather than as separate ticks. **(The get-started page lists them for tokens. It does not show a screenshot of the dialog.)**

| Permission | What it unlocks |
| --- | --- |
| `ads_mcp_management` | Required, together with one of the two below |
| `ads_read` | Read reports and account data |
| `ads_management` | Create and edit ads. This is the write permission |
| `pages_show_list` | See Pages |
| `instagram_basic` | See the Instagram account |
| `business_management` | See the portfolio |
| `catalog_management` | Create and edit catalogues |

For a first connection, `ads_read` plus `ads_mcp_management` is enough to list accounts and read results. Add `ads_management` only when you want the assistant to draft campaigns. Leave catalog and audience uploads off until you mean to use them.

To disconnect: in Claude Code run `claude mcp logout meta-ads`. On Facebook, go to **Settings → Your activity → Business integrations**, select the integration, and remove it.

Source, checked 2026-11-26: [Connect an MCP client](https://developers.facebook.com/documentation/mcp/connect-an-mcp-client) (Claude Code command, `/mcp`, login, logout, Business integrations). [Supported servers](https://developers.facebook.com/documentation/mcp), updated 12 November 2026. [Get started](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started), updated 4 September 2026. [Overview](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview).

### B7. If Claude Code says the client is not recognised

The error looks like “Dynamic registration is not available for this client.” Then you need your own Meta app. This is the path on the get-started page.

1. Open [developers.facebook.com/apps](https://developers.facebook.com/apps). Create an app, or open one you already have.
2. Add the use case **Create & manage ads with ads MCP server**. The blog path is **Use cases → Add use cases → Ads and monetization →** that use case **→ Save**.
3. In **Facebook Login for Business**, register the callback `http://localhost:8080/callback`. Pick another port if 8080 is taken, and use that same port in the command.
4. Copy the App ID. Do not copy the App Secret, and do not put it in the command.

```text
claude mcp add --transport http --scope user --client-id YOUR_APP_ID --callback-port 8080 meta-ads https://mcp.facebook.com/ads
```

Then `/mcp` or `claude mcp login meta-ads`, and the same Facebook login as B6.

You need this app path only if B6 fails. An agency submitting the app for other businesses must request advanced access. You are connecting your own account, so skip app review. **(The “skip review for your own account” line is the usual reading of that optional step. The blog says the review step is for people who manage data for other businesses.)**

Source, checked 2026-11-26: [Get started](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started) and the [16 July 2026 developer post](https://developers.facebook.com/blog/post/2026/07/16/meta-ads-mcp-server/), updated 22 September 2026. The callback flag is on [Connect an MCP client](https://developers.facebook.com/documentation/mcp/connect-an-mcp-client).

### B8. What the connector can read, and what it can change

Meta groups the tools in seven categories: reporting, ad creation and management, catalogues, signals and datasets, help, A/B tests and lift studies, and activity logs. The lists below are the tools named on the pages opened today. Meta adds tools. Ask the assistant “what tools do you have?” after you connect, and treat that list as the live one.

Write tools that create a campaign, an ad set or an ad create them **paused**. The client is supposed to ask you before activation. Activation is a separate tool and it spends money.

**Read** (does not spend):

- `ads_get_ad_accounts`, `ads_get_ad_account_pages`, `ads_get_pages_for_business`, `ads_get_user_pages`, `ads_get_field_context`
- `ads_get_ad_entities` (this is also the reporting tool), `ads_library_search`
- `ads_get_creatives`, `ads_get_creative_ads`, `ads_get_ad_images`, `ads_get_ad_videos`, `ads_get_ad_preview`
- `ads_get_ig_accounts`, `ads_get_ig_media`
- `ads_get_ad_account_custom_audiences`, `ads_get_custom_audience`, `ads_get_custom_audience_adsets`
- `ads_get_datasets`, `ads_get_dataset_details`, `ads_get_dataset_stats`, `ads_get_dataset_quality`, `ads_pixel_event_read`, `ads_get_customconversions`
- `ads_catalog_list_catalogs`, `ads_catalog_list_products`, and the other catalog list and health tools
- `ads_get_errors`, `ads_get_help_article`
- `ads_experiment_list_tests`, `ads_experiment_check_eligibility`, `ads_experiment_abtest_get_test`, `ads_experiment_lift_get_test`

**Write** (can change the account; some of these spend):

- `ads_create_campaign`, `ads_create_ad_set`, `ads_create_ad` — created paused
- `ads_update_entity` — edits an existing campaign, ad set or ad
- `ads_activate_entity` — turns one on. This spends
- `ads_create_creative`
- `ads_boost_ig_post` — boosts an existing Instagram post. This can spend
- `ads_create_custom_audience`, `ads_update_custom_audience`, `ads_delete_custom_audience`
- `ads_update_custom_audience_users` — uploads hashed customer data. Do not use this
- Catalog create, update and delete tools
- `ads_pixel_event_create` and the other pixel-rule edits
- `ads_experiment_abtest_create_test`, `ads_experiment_abtest_update_test`, `ads_experiment_lift_create_test`

Source, checked 2026-11-26: [Ad creation and management](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-tools-ad-creation-and-management), updated 16 October 2026. [Signals](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-tools-signals-and-datasets), updated 14 July 2026. [Catalogs](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-tools-catalog-creation-and-management), updated 28 October 2026. [Help](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-tools-help-and-troubleshooting), updated 14 July 2026. [A/B tests](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-tools-abtests-and-conversion-lift-studies), updated 14 July 2026. Categories: [Overview](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview).

### B9. A second safety switch, inside the portfolio

If you have full control of the portfolio, Business Suite can deny what an agent is allowed to do.

1. Open **Settings** in Meta Business Suite.
2. Under **Integrations**, select **Ads MCP server**. If you do not see it, your portfolio does not have this control yet. Meta says that on the article. Use the spending limit in B5 anyway.
3. Select the Bookfront ad account.
4. Set **Create campaigns** to **Blocked** until you want drafts. Leave activation blocked too if that switch is in the list.

The developer rules page lists the same idea as deny-rules: block creating campaigns, ad sets or ads; cap a budget increase; block targeting edits; block status changes (pause and activate); or block every agent action. The Business Suite screen is the one to use. You do not need the API.

Do not run the 9:16 ad as part of this setup. The campaign plan stays in `docs/media/ad-launch-plan.md`. This part only builds the Page, the portfolio, the ad account, the limit, and the connector.

Source, checked 2026-11-26: the Settings clicks are from [Manage ads from an AI agent](https://www.facebook.com/business/help/1456422242197840) as returned in search on this date. **(The help page body did not load in full when opened directly. The search extract included those four clicks and the “if you can’t see it” note.)** The deny list is on [Rules best practices](https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-rules-best-practices), updated 12 August 2026.

## Order, on one card

1. Zoho: sign in if the US verification TXT is already yours. Otherwise sign up on Mail Free with country United States.
2. Verify bookfront.ca, create hello@, add contact@ and support@ as aliases.
3. DKIM, then replace the SPF line, then the three MX rows, then delete `emailfwd.bookfront.ca`, then the DMARC report address.
4. Test hello@ both ways, and test that a site email still arrives.
5. Connect Zoho Mail MCP only when you want HQ to read the mailbox.
6. Facebook Page **Bookfront**, from your personal profile.
7. Business portfolio **Bookfront**.
8. Instagram → professional → **Business**, linked to that Page. Leave it in your Accounts Center.
9. Ad account, CAD, America/Edmonton. Set the spending limit before any campaign is turned on.
10. Claude Code: the one-line `claude mcp add` in B6, then “List my ad accounts.”
