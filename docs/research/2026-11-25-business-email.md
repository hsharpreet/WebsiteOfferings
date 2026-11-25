# Which mailbox for hello@bookfront.ca

_Run 34 (Grok), 2026-11-25. Docs only. Prices were read from the vendors' own pages on this date. Nobody signed up. DNS was not changed._

> ## Recommendation
>
> **Start with Google Workspace Business Starter, 1 user.**
>
> **CA$9.20 per user per month**, 1-year commitment, billed monthly, before tax. That is about **CA$110 a year**. The Canada pricing page also shows **30% off the first 3 months (CA$6.44)** for a new customer, then CA$9.20. There is a **14-day trial**. A footnote on the same page says the intro price covers the first 20 users for 12 months. Those two lines do not match. Read the total on the checkout screen before you pay.
>
> **Why this one.** You want to read customer mail and reply as hello@bookfront.ca, on a Mac and an iPad, and keep the thread when a real customer writes. Gmail does that job well: search, spam filtering, and a proper app on iPhone, iPad and Android. hello@, support@ and billing@ are free aliases on that one user (up to 30). A second or third person later is another user at the same price.
>
> **It leaves Resend alone.** The website already sends through Resend on `send.bookfront.ca` and `resend._domainkey`. The mailbox only changes where mail *to* @bookfront.ca is delivered. The records to keep are listed below.
>
> **If the mail must sit in Canada, and the bill should stay small:** Zoho Mail Lite on the **Canada** data centre, **C$1.25 per user per month**, paid yearly (C$15 a year before tax) for 5 GB. Skip Zoho's free plan. It has no IMAP, and Zoho does not offer the free plan on the Canada data centre. The steps below are for Google. Zoho is the same shape of DNS change, with the records Zoho shows you after you pick Canada.

## What is true today

Looked up on the public DNS for bookfront.ca on 2026-11-25. Nameservers are still WHC: `parking1.whc.ca` and `parking2.whc.ca`. Edit DNS in the WHC client area. Do not change the nameservers.

| Type | Host | What it does now | What to do |
| --- | --- | --- | --- |
| MX | `@` | `emailfwd.bookfront.ca` (priority 1). WHC forwarding, not a mailbox. You cannot reply as hello@. | Replace with Google when the mailbox exists |
| TXT | `@` | `v=spf1 a mx include:emailfwd.whc.ca ~all` | Replace this one line. Do not add a second SPF record |
| TXT | `@` | A `google-site-verification` record (Search Console or similar) | Leave it |
| TXT | `_dmarc` | `v=DMARC1; p=none;` | Add a report address. Keep `p=none` |
| TXT | `resend._domainkey` | Resend's DKIM key. Already published | Leave it. Do not regenerate it in Resend |
| CNAME | `send` | `send.forge.rmta.net` (Resend's return path, SPF and bounce MX live behind this name) | Leave it |
| A | `@` | `72.61.11.37` (the website) | Leave it |
| CNAME | `www` | `bookfront.ca` | Leave it |

Before you touch the MX, open WHC and write down where mail is forwarded today (the "Forward to" address). Mail that has already been forwarded stays in that old inbox. New mail starts landing in Gmail only after the MX change.

The app sends with the Resend API (`lib/email.ts`). It does not send through this MX. Customer replies to those messages use the reply-to address `hello@bookfront.ca`, which is why this mailbox has to exist.

## Set up Google, then point DNS at WHC

Do this in one sitting. The MX record's TTL is about 4 hours, so a test from outside may take that long. Official pages were checked 2026-11-25. Screens move. If a label differs, follow the linked page.

### 1. Buy Business Starter for 1 user

1. Open [Google Workspace pricing (Canada)](https://workspace.google.com/pricing?hl=en-CA).
2. Leave the plan on **Business Starter**. Set users to **1**. Leave **Annual** selected (the page says this saves 16%).
3. Click **Try now**. The page says there is no cost for 14 days.
4. Use a domain you already own: **bookfront.ca**. Use an inbox you already read (not hello@) as the sign-in and recovery address, until Gmail is receiving.
5. Business name: **Bookfront**. Country: **Canada**.

Help: [Verify your domain with a TXT record](https://knowledge.workspace.google.com/admin/domains/verify-your-domain-with-a-txt-record).

### 2. Prove you own the domain (TXT at WHC)

Google shows a new TXT value. Add it. Do not delete the SPF line or the existing `google-site-verification` line.

1. Sign in at [clients.whc.ca](https://clients.whc.ca/).
2. Open **Domains**, then **bookfront.ca**.
3. Open the DNS editor. WHC's current article calls it the gear icon, then **Advanced DNS Manager**. Their September 2025 upgrade also calls this the **DNS Zone Editor** on the domain page. Either one edits the same zone.
4. **Add Record**. Type **TXT**. Name **@**. TTL **14400** if it asks. Paste Google's verification value. Save.

WHC's steps: [How to update DNS records](https://clients.whc.ca/en/knowledgebase/1301/How-do-I-manage-DNS-A-AAAA-CNAME-MX-SRV-TXT-entries-for-my-domain.html) and [How to change DNS records](https://clients.whc.ca/knowledgebase/1605/Accessing-the-Zone-Editor-How-to-Make-DNSor-Nameserver-Changes-at-WHC.html).

Go back to Google and click **Verify**. Then come back. You can add the other records in the same editor.

### 3. Create your user and the three addresses

In [admin.google.com](https://admin.google.com/): **Directory → Users → Add new user**.

Make the primary address the one you will sign in with, for example your own name at bookfront.ca. Then add aliases on that same user:

1. Open the user.
2. **User information → Alternate email addresses (email aliases) → Add alternate email**.
3. Add `hello`, `support` and `billing`. They become hello@bookfront.ca, support@bookfront.ca and billing@bookfront.ca. No extra charge. Limit is 30 aliases per user.

Help, updated 2026-11-10: [Add or delete an alternate email address](https://knowledge.workspace.google.com/admin/users/add-or-delete-an-alternate-email-address-email-alias).

An alias belongs to one user. When a second person must see the same customer mail, use [delegation](https://knowledge.workspace.google.com/admin/users/delegate-a-users-email-address) or a [Google Group](https://knowledge.workspace.google.com/admin/groups/create-a-group) for hello@. Do that later. It does not need a second paid seat for the address itself. A second person who wants their own login is a second user at CA$9.20.

### 4. Make hello@ the address you send from

Aliases receive mail on their own. Sending *as* hello@ is a setting in Gmail, done by you, not in the admin console.

1. On a computer, open Gmail for the new account.
2. **Settings (gear) → See all settings → Accounts**.
3. Under **Send mail as**, add **hello@bookfront.ca**. Leave **Treat as an alias** checked.
4. Do the same for support@ and billing@ if you want them in the From menu.
5. Set hello@bookfront.ca as the default From address.

Help: [Send emails from a different address or alias](https://support.google.com/mail/answer/22370).

### 5. Turn on Google's DKIM (a new TXT, different name)

1. In the admin console go to **Apps → Google Workspace → Gmail → Authenticate email**.
2. Select bookfront.ca. Generate a key. Choose **2048** if WHC accepts it. The prefix stays `google`.
3. In the WHC DNS editor, add a **TXT** record. Host: `google._domainkey`. Value: the long string Google shows. This is a new record. It does not replace `resend._domainkey`.
4. Back in the admin console, click **Start authentication**.

Both DKIM keys can exist. Google signs mail you send from Gmail. Resend signs mail the website sends.

### 6. Replace the SPF line (one record only)

In the WHC editor, **edit** the existing TXT that starts with `v=spf1`. Change the value to:

```text
v=spf1 include:_spf.google.com ~all
```

Save. Do not add a second TXT that also starts with `v=spf1`. Two SPF records make both fail.

Do not add `include:amazonses.com` on `@`. Google's help table shows that line for people whose Amazon mail uses the root domain as the envelope. Bookfront's Resend mail already has its own SPF behind `send.bookfront.ca`. Putting Amazon on the root does not help that mail, and a second SPF record would break sending.

Help, updated 2026-11-10: [Set up SPF](https://knowledge.workspace.google.com/admin/security/set-up-spf). Google's own "Workspace only" value is the line above.

### 7. Switch the MX, then activate Gmail

Still in the WHC editor:

1. Add an **MX** record. Name `@`. Priority **1**. Value `smtp.google.com` (WHC may want a trailing dot: `smtp.google.com.`).
2. Delete the old MX, `emailfwd.bookfront.ca`. One MX set only. An old forwarder MX with a better priority will keep stealing the mail.
3. In the admin console go to **Account → Domains → Manage domains** and click **Activate Gmail** for bookfront.ca.

Help, last updated 2026-11-10: [Set up MX records](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace). Google's value for any account is a single MX, `smtp.google.com`, priority 1.

### 8. Ask for DMARC reports

Edit the existing TXT on `_dmarc`. One record only. Set it to:

```text
v=DMARC1; p=none; rua=mailto:hello@bookfront.ca
```

`p=none` does not block mail. It asks receivers to mail you a report. Leave it there for a few weeks. Do not set strict SPF alignment (`aspf=s`). Resend's envelope is `send.bookfront.ca`, which passes DMARC only in the default relaxed mode. Resend's DKIM is already aligned to bookfront.ca.

### 9. Check the two Resend records, then test

In the WHC editor, confirm these are still exactly as they were:

- CNAME `send` → `send.forge.rmta.net`
- TXT `resend._domainkey` → the key that is already there

In [Resend → Domains](https://resend.com/domains), bookfront.ca should still say verified. Do not remove the domain and do not click through a flow that issues a new DKIM key. If you do, the website's mail breaks until the new key is published. Resend's own page on this layout: [Custom return path](https://resend.com/docs/dashboard/domains/custom-return-path.md) and [Verified domains](https://resend.com/docs/dashboard/domains/introduction).

Then:

1. From Gmail, send as hello@bookfront.ca to a personal inbox. Reply to it. The reply should arrive in Gmail, not in the old forward.
2. Send a Bookfront site email (contact form, or a Resend test to yourself) and confirm it still arrives.
3. On the iPhone and iPad, install Gmail and sign in with the Workspace account. On the Mac, use Gmail in the browser, or add the Google account in Apple Mail. [Get Gmail on iPhone and iPad](https://support.google.com/mail/answer/75726?hl=en&co=GENIE.Platform%3DiOS).

## DNS pattern that keeps Resend working

Resend does not use the domain's MX. The website sends through Resend's API. Receivers check two different things:

- Mail **you** send from Gmail is authorised by the root SPF (`include:_spf.google.com`) and by Google's DKIM (`google._domainkey`).
- Mail **the site** sends is authorised by the SPF that already sits behind `send.bookfront.ca`, and by the DKIM that already sits on `resend._domainkey`. DMARC passes because that DKIM matches bookfront.ca.

Publish this set. Anything not in the table stays as it is (website A record, www, the old Google site-verification TXT).

| Type | Host | Value | Why |
| --- | --- | --- | --- |
| MX | `@` | `smtp.google.com` priority **1** | Inbound mail, including replies to hello@, goes to Gmail. Delete `emailfwd.bookfront.ca` |
| TXT | `@` | `v=spf1 include:_spf.google.com ~all` | One SPF record for the root. Replaces the WHC forwarder line |
| TXT | `google._domainkey` | The 2048-bit value from the admin console | Google signs your replies |
| TXT | `resend._domainkey` | Leave the current key | Resend signs website mail |
| CNAME | `send` | `send.forge.rmta.net` | Resend return path. Do not edit |
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:hello@bookfront.ca` | Reports only. One DMARC record |

Do not turn on Resend's inbound email on the root domain later. That feature wants the MX for itself and would fight Gmail.

The same shape works for the other mailboxes. Only the MX, the root SPF include, and that vendor's DKIM host change. `send` and `resend._domainkey` stay.

| Mailbox | Root MX | Root SPF (the only `v=spf1` TXT on `@`) | Their DKIM |
| --- | --- | --- | --- |
| Google Workspace | `smtp.google.com` priority 1 | `v=spf1 include:_spf.google.com ~all` | TXT `google._domainkey`, value from the admin console |
| Microsoft 365 | The host Microsoft shows, ending in `.mail.protection.outlook.com`. Copy it. Do not invent it | `v=spf1 include:spf.protection.outlook.com ~all` | Two CNAMEs, `selector1._domainkey` and `selector2._domainkey`, targets from the admin centre |
| Zoho Mail (Canada) | The MX list on the domain screen after you sign up on the Canada data centre. US names (`mx.zoho.com`) are the wrong set for Canada | The SPF line on that same screen | The DKIM TXT on that same screen |
| WHC Business Email | Whatever the WHC email panel writes | Edit that panel's SPF if it adds a second `v=spf1` TXT. Keep a single record | Their panel's DKIM, if it adds one. Then re-check `send` and `resend._domainkey` |
| Fastmail | The MX records Fastmail shows under Settings → Domains | The SPF line on that screen (it includes `spf.messagingengine.com`) | The DKIM CNAMEs on that screen |
| Proton Mail | The MX records in Proton's domain wizard | The SPF line in that wizard | The DKIM TXT in that wizard |

## Comparison (prices as of 2026-11-25)

Per user per month, before tax, unless the row says the price is for the whole plan. "Aliases" means hello@, support@ and billing@ on one person, without buying a seat per address.

| Option | Price to start (1 person) | 2–3 people later | Apps on iPhone, iPad, Android, Mac | Aliases | Where the mail sits | Resend |
| --- | --- | --- | --- | --- | --- | --- |
| **Google Workspace Business Starter** | **CA$9.20/user/month** on a 1-year term, billed monthly. First 3 months shown at CA$6.44 for new customers. 14-day trial. About CA$110/year before tax | Each extra person is another CA$9.20. Aliases stay free | Gmail app is strong on iPhone, iPad and Android. On a Mac, Gmail in the browser is the main app. Apple Mail can add the Google account too | Yes. 30 aliases per user, no extra charge. You choose the From address in Gmail | Not promised in Canada. Data regions are an Enterprise feature on the same pricing page. Business Starter does not include them | Safe, if you keep `send` and `resend._domainkey` and use one root SPF |
| **Microsoft 365 Business Basic** | **CA$9.50/user/month** paid yearly (CA$114/user/year on the Canada signup page), with Teams. Month-to-month is CA$11.40. A plan chooser on microsoft.com still showed CA$8.10 the same day. Trust the cart | Same per-user price. Desktop Word, Excel and Outlook are not in Basic. Those are Business Standard at CA$19/user/month yearly | Outlook is strong on iPhone, iPad and Android. On a Mac, Basic is web and mobile apps. The Mac desktop Outlook app is not part of Basic | Yes. Aliases are added on the user in the Microsoft 365 admin centre, no extra seat | Sign up with country Canada. Microsoft stores covered customer data at rest in the tenant's geography where the service is offered. Canada is one of those geographies for Exchange. A stricter add-on (Advanced Data Residency) costs extra | Safe, same pattern. Copy Microsoft's MX host from the wizard. One SPF record: `include:spf.protection.outlook.com` |
| **Zoho Mail Free** | CA$0, up to 5 users, 5 GB each, one domain | A 6th user moves everyone onto a paid plan | Zoho's iOS and Android apps. No IMAP, POP or ActiveSync, so Apple Mail and other mail apps cannot connect | Domain email works on the free plan. IMAP-based "send as" from Apple Mail does not | **Not on the Canada data centre.** Zoho offers the free plan only on the US, EU and India data centres | DNS can coexist, but this plan is a poor daily inbox on a Mac |
| **Zoho Mail Lite** | **C$1.25/user/month** for 5 GB, or **C$1.57** for 10 GB. Yearly only (C$15 or about C$18.84 a year). No monthly Lite plan. GST extra | Same price per person. Paid plans include aliases | Zoho Mail on iOS and Android, Trident on Mac, and Apple Mail via IMAP on the paid plan | Yes, on paid plans | **Canada, if you sign up on the Canada data centre** (Toronto primary, Montreal secondary; accounts on `zohocloud.ca`). The country is chosen at signup and is easy to get wrong | Safe, same pattern. Copy the Canada MX and SPF from Zoho's domain screen. Do not use the US `mx.zoho.com` set |
| **WHC Business Email** | The plan is **C$7.49/month** regular, struck through on their page, for **up to 10 addresses and 50 GB total**. Black Friday price on the same page: **C$1.99/month** (code on the deal button, annual). That sale price is this week's offer. Budget the renewal at C$7.49. Not a per-user price | The 10 addresses are already in the plan. More is sold in blocks of 10 addresses and 50 GB | No WHC app. IMAP works in Apple Mail (the right client on your Mac and iPad), Outlook, Spark and the Gmail app. Android is "use a mail app". Push is weaker than Gmail | Yes. WHC says unlimited aliases, forwarders and autoresponders. CalDAV and CardDAV for calendar and contacts | **Canada.** Their page says servers in Canada. The company is in Montreal | Safe only if you check DNS after their panel writes the mail records. Their auto setup is the one that can wipe `send` or add a second SPF. Fix those before you walk away |
| **Fastmail Standard** | **US$5/user/month** paid yearly (US$60/year), or **US$6** month to month. The public price is in US dollars. 30-day trial | Same per user. Shared addresses such as support@ are included on Standard | Their own apps for Mac, iPhone, iPad and Android, plus Apple Mail | Yes. Shared addresses like support@ are on the Standard plan | **Not Canada.** You pick US (Philadelphia or St Louis) or EU (Amsterdam). An EU primary still keeps a replica in the US. The company is Australian | Safe, same pattern. Use the records under Settings → Domains |
| **Proton Mail Essentials** (business) | **US$6.99/user/month** on the business pricing page, with a 13% annual mark beside it, so treat US$6.99 as the yearly rate and confirm the cart. 15 GB, 10 addresses per user, 3 custom domains | Same per user, up to those 10 addresses each | Proton's iOS and Android apps are strong. Apple Mail works through the bridge they include ("Works with Apple Mail"). Search is weaker because the mailbox is end-to-end encrypted | Yes. 10 addresses per user on Mail Essentials, so hello@, support@ and billing@ fit on one user | **Not Canada.** Proton is a Swiss company. This is the privacy pick, not the residency pick | Safe, same pattern. Use the records in Proton's domain wizard. Do not put Proton's MX on `@` and also keep the WHC forwarder |

Personal Proton Mail Plus is a different product (one person, priced in CAD on proton.me). It is the wrong plan once a second person needs a login. The row above is the business plan.

## How to choose in one pass

1. You want the inbox you will actually answer customers in, on the Mac and the iPad. **Google Workspace Business Starter.**
2. You want the messages stored in Canada and you want the smallest bill. **Zoho Mail Lite, Canada data centre, C$1.25.** Not the free plan.
3. You want one Canadian bill on the registrar you already pay, and Apple Mail is enough. **WHC Business Email**, and check the two Resend records after their panel finishes.

Microsoft 365 Business Basic is close to Google on price and is the better residency story. Basic does not include desktop Outlook on the Mac, which is why it is not the one to start with. Fastmail and Proton are excellent products for privacy. Neither stores the mailbox in Canada, and both bill in US dollars. They are optional, not the start.

## Sources

Checked 2026-11-25.

- Google Workspace Canada pricing: [workspace.google.com/pricing?hl=en-CA](https://workspace.google.com/pricing?hl=en-CA). Business Starter CA$9.20/user/month on the annual term; CA$6.44 for the first 3 months on the price-details box; 14-day trial; tax extra. Data regions appear on the Enterprise column of that page.
- Google MX: [Set up MX records](https://knowledge.workspace.google.com/admin/domains/set-up-mx-records-for-google-workspace), updated 2026-11-10. Value `smtp.google.com`.
- Google SPF: [Set up SPF](https://knowledge.workspace.google.com/admin/security/set-up-spf), updated 2026-11-10. One record: `v=spf1 include:_spf.google.com ~all`.
- Google aliases: [Add an alternate email address](https://knowledge.workspace.google.com/admin/users/add-or-delete-an-alternate-email-address-email-alias), updated 2026-11-10. Up to 30 per user.
- Send as an alias: [Gmail help](https://support.google.com/mail/answer/22370).
- Gmail on iPhone and iPad: [Gmail help](https://support.google.com/mail/answer/75726?hl=en&co=GENIE.Platform%3DiOS).
- Microsoft 365 Business Basic, Canada: [plans with Teams](https://www.microsoft.com/en-ca/microsoft-365/business/with-teams-plans-and-pricing) lists CA$9.50/user/month paid yearly. The fr-CA product page lists CA$11.40 month-to-month: [Microsoft 365 Business Basic](https://www.microsoft.com/fr-ca/microsoft-365/business/microsoft-365-business-basic). The Canada signup cart shows CA$114 per user per year. Data residency overview, updated 2026-10-08: [What is Microsoft 365 data residency?](https://learn.microsoft.com/en-us/microsoft-365/enterprise/m365-dr-what-is-data-residency)
- Zoho Mail pricing, CAD table on their pricing page: Mail Lite 5 GB C$1.25/user/month yearly, 10 GB C$1.57, Mail Premium C$5 yearly. [zoho.com/mail/zohomail-pricing.html](https://www.zoho.com/mail/zohomail-pricing.html). Free plan is US, EU and India only, and has no IMAP: stated on Zoho's [compare page](https://www.zoho.com/mail/compare/overview.html). Canada data centres (Toronto, Montreal): [Know your datacenter](https://www.zoho.com/know-your-datacenter.html). Canada accounts use `zohocloud.ca`.
- WHC Business Email: [whc.ca/business-email](https://whc.ca/business-email/). C$1.99/month sale, C$7.49 struck through, up to 10 addresses, 50 GB, IMAP, unlimited aliases, servers in Canada. DNS editor: [update DNS records](https://clients.whc.ca/en/knowledgebase/1301/How-do-I-manage-DNS-A-AAAA-CNAME-MX-SRV-TXT-entries-for-my-domain.html).
- Fastmail Standard: [fastmail.com/pricing](https://www.fastmail.com/pricing/). US$5/user/month yearly, US$6 monthly. Apps: [fastmail.com/download](https://www.fastmail.com/download/). Data region choice (US or EU, not Canada), August 2026: [EU data region](https://www.fastmail.com/blog/fastmail-offers-eu-data-region/).
- Proton business: [proton.me/business/mail/pricing](https://proton.me/business/mail/pricing). Mail Essentials shown at US$6.99/user/month with a 13% annual mark; 10 addresses per user; works with Apple Mail.
- Resend, so the website mail keeps working: [Verified domains](https://resend.com/docs/dashboard/domains/introduction) and [Custom return path](https://resend.com/docs/dashboard/domains/custom-return-path.md). Live bookfront.ca records were read with a DNS lookup on 2026-11-25. The DKIM public key is already on `resend._domainkey` and is not copied here.
