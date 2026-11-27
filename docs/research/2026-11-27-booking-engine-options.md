# Booking after the first 3 clients (2026-11-27)

Docs only. Nobody signed up, nobody was contacted, and nothing was installed. Prices are in CAD unless the source is in US dollars. **Code** means `lib/pricing.ts`. **Estimate** means we multiplied a sourced US price by the Bank of Canada rate below. **Unverified** means the page did not show it, or two pages disagreed.

US$1 = **C$1.4243** on 2026-11-26 ([Bank of Canada daily digest](https://www.bankofcanada.ca/rates/daily-digest/), USD/CAD row). The older notes used 1.40. This file uses 1.4243. No tax is added.

> **For client 4 onward: hosted Cal.com Teams. One team per shop. One seat per person who takes bookings. Do not put a paying shop on a copy we run ourselves.**
> Our cost for a 3-person shop: Teams about **C$51/month**. Organizations about **C$120/month**. Calendly Teams about **C$68/month**. Cal.diy software **C$0**, and it cannot do a team. Our own engine: **C$0** in seats, and a multi-week build (Estimate).
> Setup effort on hosted Teams is about an hour per shop, already written in the playbook. A local install is a server we would patch forever, on a box that already runs Bookfront.
> The customer price stays **$1,000 then $130** (code, D-016). They pay for the site, the setup, the texts and us. The calendar is how we deliver that. A ready-made calendar is not a reason to cut the price.
> The local copy you asked for is not the free open-source app anymore. Since April 2026 the full product is closed. The public code (Cal.diy) drops teams, round-robin and workflows, and Cal.com calls it personal and non-production. A full copy on our server is an Enterprise quote. That price is unverified.
> Clients 1 to 3 stay on hosted Cal.com (D-018). Answer **D-019** before anyone installs anything. This is not legal advice.

## Comparison

Cost/shop is what **we** would pay for a shop with 3 people who each take bookings, per month, on the yearly rate where the official page shows one. Customer price is not in this column.

| Option | Cost / shop / month | 3 staff | Embed | Branding | Reminders | Our effort | Risk |
|---|---|---|---|---|---|---|---|
| **Hosted Cal.com Teams** (use this) | about **C$51** (Estimate: US$12 × 3 × 1.4243) | Yes. One seat each, own hours, round-robin on Teams | Inline, popup, or a plain link | "Powered by Cal.com" comes off on Teams. Colours are a setting | Email on the product. Texts: their credits, or our Twilio webhook (WEB-084) | About 1 hour per shop, then low | Seat bill grows with staff. Their outage is our outage |
| Hosted Cal.com Organizations | about **C$120** (Estimate: US$28 × 3 × 1.4243) | Yes, and many shops as sub-teams under one login | Same | Same, plus a company subdomain | 1,000 credits per user per month | One admin login. High seat bill | Almost the whole $130 fee, before texts |
| Hosted Cal.com Free, 3 logins | **C$0** | Separate hours only if each person has their own free login. No round-robin | Same snippet. Badge stays | Badge stays. Removing it is a Teams upgrade | No included text credits. Email, or our webhook | Three logins per shop. Messy | Looks like a free tool on a paid site |
| Self-host **Cal.diy** | **C$0** software. Our VPS is already paid | **No team, no round-robin.** Separate logins only | Their embed script, if we point it at our domain | Colours and logo through settings. No paid "remove branding" switch, because that product is not in this code | **Workflows were removed.** Our Twilio webhook only if a test proves they still fire | First install: about a day. Then patches, backups, Google OAuth | Cal.com says personal, non-production. No teams. Sits on the same VPS as the live site |
| Self-host **full Cal.com** (Enterprise) | **Unverified** (sales only) | Yes, if the contract includes the commercial product | Yes, on our domain | White-label is an Enterprise conversation | Included in the full product, per their 2026 post | Sales call, then the same server work, with their team | Price unknown. Not a weekend job. Do not install the private code without a licence |
| Calendly Teams | about **C$68** (Estimate: US$16 × 3 × 1.4243) | Yes. One seat per host. Round-robin is Teams, not Standard | Inline and popup. Colours in the snippet | Badge off from Standard up | Texts via Twilio from a US number they choose. Replies are not delivered | Same hour per shop, plus we rebuild the phone-agent link we already have on Cal.com | No local copy. Dearer than Cal.com for the same 3 people. No self-host at all |
| Our own widget | **C$0** seats. Texts already in the plan (up to C$8.50 at 500, code) | Designed for it (`lib/booking`). Not wired | Ours, on the shop site. No third-party script | Ours | Demo shop already sends them. Tenant sites do not | Estimate: a few weeks once WEB-010 is in. Not before the first shops | The long-term path (ADR 0010). Starting it now delays client 1 |

## 1. Hosted Cal.com, and a shop with 3 people

Read on the pricing page, 2026-11-26: Individuals **Free**, Teams **US$12 per month/user**, Organizations **US$28 per month/user**, Enterprise **custom** ([cal.com/pricing](https://cal.com/pricing)). The saved text of that page did not show a second, higher, month-to-month number. Other write-ups in November 2026 call US$12 and US$28 the yearly rates and put month-to-month at US$15 or US$16 (Teams) and US$37 (Organizations). Those month-to-month figures **disagree with each other**, so they are **unverified**. Plan on the official US$12 and US$28 until a checkout shows otherwise.

**What the free plan is.** One person. The about page says unlimited links, calendars and meetings at $0 ([cal.com/about](https://cal.com/about), read 2026-11-26). It does not hold three people with three calendars. Three event types on one login still share that one person's calendar. Three barbers with different hours means three users.

**Teams.** The FAQ says a Teams upgrade is what adds collective events, round-robin, and removal of the Cal.com logo ([cal.com/faq](https://cal.com/faq), "Can I remove Cal.com branding from my booking pages?"). Each person who books is a user. For 3 staff that is 3 × US$12 = US$36/month on the figure the pricing page shows, about **C$51.27** (Estimate). Round-robin ("whoever is free") is on this plan. One event per person is also on this plan, and that is the better fit for a barber who has their own clients.

**Organizations.** US$28 per user per month on the same page. Unlimited sub-teams, a company subdomain, SAML and SCIM ([cal.com/blog/cal-com-plans-explained](https://cal.com/blog/cal-com-plans-explained), 2026-02-23; pricing page 2026-11-26). This is the plan where one Bookfront organization could hold shop A, shop B and shop C as sub-teams. 3 staff cost about **C$119.64** (Estimate), which is almost the whole $130 monthly fee before texts and Stripe. Use a separate Teams plan per shop until we have enough shops that one login is worth that premium. Whether an extra Bookfront admin seat is billed on every team was not on the pricing page (**unverified**). Count a seat for every login until a checkout says otherwise.

**Embed.** Official embed page: open the event, choose Embed, pick inline, a floating button, or a popup, set the brand colour, paste the snippet ([cal.com/embed](https://cal.com/embed)). Help page confirms inline and popup-via-click ([cal.com/help/embedding/embed-instructions](https://cal.com/help/embedding/embed-instructions)). That is a paste, not a fork. ADR 0013 still uses a plain link for Harry's own page so the marketing site does not load a third-party script. For a client's site, a plain "Book" link (WEB-085 step 14) is the same idea and is enough. Use the embed only when the page should show the calendar inside our layout. Brand colour in the snippet is the "new clothes" without changing their code.

**Branding.** Settings → Appearance → turn on brand colours, and "Disable Cal.com branding". The help page says that switch depends on the plan ([cal.com/help/quick-start/customization](https://cal.com/help/quick-start/customization)). The FAQ points the logo removal at Teams.

**Texts.** Workflows can send email, SMS, WhatsApp or a webhook ([cal.com/help/workflows/workflowsoverview](https://cal.com/help/workflows/workflowsoverview), read 2026-11-26). Credits, from [cal.com/help/workflows/credits](https://cal.com/help/workflows/credits): Free gets none. Teams gets 750 per member per month. Organizations gets 1,000 per member per month. Enterprise is unlimited. One credit is US$0.01. SMS in every country, including Canada, is Twilio's rate plus an 80% fee. When credits run out, Cal.com sends email instead. A May 2025 post said US and Canada texts were free; the current help page does not say that. Trust the help page.

We already text the booker from our Twilio number on book, reschedule and cancel (WEB-084). Keep doing that. Do not buy Cal.com SMS credits for the same job. Day-before reminders are a webhook step we would add, or a Cal.com email workflow, which does not spend credits. VoIP.ms stays off paying shops until they reply (D-008).

**One Bookfront account for many shops.** Teams is one team. Organizations is many sub-teams under one bill, at the higher seat price. There is no free "agency" switch that holds unlimited client shops. The pricing page points marketplaces at coss.com Scheduling instead of these plans. That product's price was not opened (**unverified**). Do not switch the launch to it.

Harry's own 15-minute calls stay on the free individual plan. Client shops do not go on that same login.

## 2. Self-hosted Cal.com

### Licence first

**What is true today (April 2026, still true on the pages read 2026-11-26).**

Cal.com's v6.4 changelog says the public code was relaunched as **Cal.diy under the MIT licence**, "only for self-hosting and use at your own risk", and the commercial codebase is no longer public. It was source-available. It is now closed. People already self-hosting the enterprise edition get a private GitHub invite ([cal.com/blog/calcom-v6-4](https://cal.com/blog/calcom-v6-4)).

Their engineering post lists what was **taken out** of Cal.diy: organizations and teams (including team availability and team booking), routing forms, workflows, instant booking, Cal.ai phone, SAML/SSO, insights, the old API v1, and the enterprise UI. Core scheduling, the app store, booking flows and API v2 stay ([cal.com/blog/cal-diy-open-source-to-closed-source](https://cal.com/blog/cal-diy-open-source-to-closed-source)). The README says the same, and says no licence key is required ([github.com/calcom/cal.diy](https://github.com/calcom/cal.diy)).

Their self-hosting post says Cal.diy is for **personal, non-production** use, and that commercial self-hosting of the full product is part of **Enterprise**, through sales ([cal.com/blog/self-hosted-scheduling-platforms-benefits-and-challenges](https://cal.com/blog/self-hosted-scheduling-platforms-benefits-and-challenges); same split on [the on-premise post](https://cal.com/blog/how-to-streamline-business-operations-with-on-premise-calendar-scheduling), 2026-10-27). No dollar figure is published. **Enterprise self-host price: unverified.**

**What AGPL-3.0 would have meant, and why it is not the choice in front of us.**

From 2021 until the 2026 change, the public app was AGPL-3.0, and a folder called `/ee` (single sign-on and similar) was under a separate enterprise licence you had to buy before using it to run your own copy ([cal.com/blog/changing-to-agplv3-and-introducing-enterprise-edition](https://cal.com/blog/changing-to-agplv3-and-introducing-enterprise-edition), 2021-09-09). That split is over. The `/ee` features are not in the public repo.

In plain words, if we were still on that AGPL code:

- **Configure only** (brand colours, logo, our domain, embed styling, all through settings, env vars and the embed snippet). That is not a change to their program. We would keep their copyright notices. We would not be publishing a modified Cal.com. Nothing in that setup forces us to hand clients our Bookfront source.
- **Change their code** and let clients book on that changed server. AGPL's network clause means those users can ask for the source of the version they are talking to, meaning our changes to Cal.com. It does not mean "Bookfront's whole app becomes open source" by itself. It does mean we cannot treat a modified Cal.com as a private product. Mixing the two codebases in one service is how teams get this wrong. Do not do it.

MIT, which is what Cal.diy actually is now, allows commercial use and does **not** make us publish changes. Cal.com's own page still says "personal, non-production". The licence and their recommendation are not the same sentence. For paying shops, follow the recommendation: do not run Cal.diy as the booking system.

**The path with no code changes:** hosted Cal.com. Colours and the logo switch are settings. The embed snippet takes a brand colour. We do not fork, and we do not maintain their releases. That is the recommendation.

### How a local install would work (do not run this until D-019 says so)

This is Cal.diy, because that is the only compose file the public docs still ship. It does **not** become a 3-person team scheduler by configuring it.

Official compose, read 2026-11-26 from `docker-compose.yml` on `calcom/cal.diy`: image `calcom.docker.scarf.sh/calcom/cal.diy`, plus a Postgres container, a Redis container, a separate API container, and an optional Prisma Studio container. Studio listens on port 5555. Leave Studio out. Do not publish the app port on the host. Traefik already owns 80 and 443 (`docs/16-deploy.md`).

**Database.** Its own Postgres volume on that compose. Do not point it at Supabase. Supabase is Bookfront's database (ADR 0001), and Cal.com expects its own schema. Do not point it at the n8n Postgres either. A crash or a restore must not touch Bookfront.

**Env names only** (from their `.env.example`, values not copied): `NEXT_PUBLIC_WEBAPP_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `CALENDSO_ENCRYPTION_KEY`, `DATABASE_URL`, `DATABASE_DIRECT_URL`, `EMAIL_FROM`, `EMAIL_FROM_NAME`, `EMAIL_SERVER_HOST`, `EMAIL_SERVER_PORT`, `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD`, `GOOGLE_API_CREDENTIALS`, `GOOGLE_LOGIN_ENABLED`, `ALLOWED_HOSTNAMES`, `CALCOM_TELEMETRY_DISABLED`. Generate the two secrets on the server. Do not commit them. Their example file also contains sample database passwords and a sample cron key. Replace those. Do not keep the samples.

**Email.** Resend SMTP, so we do not add a vendor. Host `smtp.resend.com`, port **465**, username the literal `resend`, password an API key, from an address on a domain Resend has already verified ([resend.com/docs/send-with-smtp](https://resend.com/docs/send-with-smtp), read 2026-11-26). Map those onto `EMAIL_SERVER_*` and `EMAIL_FROM`. The key stays in the server env.

**Name.** `book.bookfront.ca`. DNS is an owner step. Traefik label for that host only, same pattern as `docs/16-deploy.md`. Start DNS-only (grey cloud) until the certificate is issued, then proxy it. The app container joins Traefik's network. It does not join the Bookfront compose project.

**Backups.** Nightly dump of this Postgres, stored off the VPS. Bookfront's backup does not include it. A restore drill once, on a throwaway volume, before any real shop.

**Upgrades.** Pin the image tag. Read the changelog. Snapshot the volume. Then pull. Do not track `latest` on a box that also serves bookfront.ca.

### Fit on our VPS

`docs/16-deploy.md` (panel look, 2026-10-25): plan **KVM 2**, Ubuntu 24.04, disk 9 GB of 100 GB used, CPU about 2%, memory about 16%. ADR 0005 says the box is "8 or 16 GB" and does not pick one. Third-party KVM 2 pages say 2 vCPU and 8 GB. That RAM figure was **not** read from our panel, so it is **unverified** for our server. Free memory **today** was not measured. This run did not SSH, as asked.

Already on that box, from the same deploy note: Traefik, n8n, Postgres for that stack, WordPress, and the other app containers. Bookfront and the test site have been added since. Cal.diy would add Postgres, Redis, a web app and an API.

Cal.com's own local-dev page says the app is light once it is running, and heavy while it compiles ([cal.com/docs/developing/local-development](https://cal.com/docs/developing/local-development)). They do not publish a production RAM number. Treat "it will fit in what is free" as **unverified**.

Do not add it to this VPS even if D-019 allows a trial. A booking database on the same disk as bookfront.ca breaks the "VPS is rebuildable from Git" rule (ADR 0001, ADR 0005). A trial belongs on a separate machine, after you approve the spend.

### One install, many shops

Cal.diy cannot do this the way hosted Teams can. Teams and organizations were removed. What remains is individual users. A 3-person shop would be three users, three calendars, and three links on the site. There is no round-robin and no shared team page unless we write that, which is a code change and a product we would then be maintaining. That is our own engine, with extra steps. Do not start there.

Reminders: do not plan on Cal.com workflows. They were removed from this code. The older help line that says self-hosted instances have no workflow limits describes the product from before this split. Use the WEB-084 pattern (a signed webhook, then Twilio) only after one test booking on a throwaway install proves the webhook still exists. Until that test, assume it does not. VoIP.ms waits on D-008.

### Steps

Each one is about 15 to 30 minutes. Nothing below is started.

- [ ] 1. **(Owner)** Read this note and answer D-019. If the answer is A, stop. Do not install.
- [ ] 2. **(Owner, only if B)** Book the Cal.com sales call for an on-prem licence. Write the quote into D-019. No server change.
- [ ] 3. **(Owner, only if a trial is still wanted)** Say yes, in writing, to a live server change on a **separate** machine. HQ does not deploy from this note.
- [ ] 4. **(Owner)** DNS record for `book.bookfront.ca` to the machine you named. Grey cloud until HTTPS works.
- [ ] 5. **(HQ, after step 3)** New compose project. Official Cal.diy image. Own Postgres volume. Studio service left out. Ports not published on the host.
- [ ] 6. **(HQ)** Env vars by the names in the list above. Secrets generated on the server. Resend SMTP. Telemetry off.
- [ ] 7. **(HQ)** Traefik route for that hostname only. Confirm bookfront.ca still answers.
- [ ] 8. **(HQ)** One test user, one event, one booking, one email. Then a dump and a restore onto a spare volume.
- [ ] 9. **(HQ)** Decide webhooks with a test, not a guess. If they fire, point them at a test URL. Do not point them at live WEB-084 until the payload is known.
- [ ] 10. **(Owner)** Look at the test page on a phone. If it is still Cal.diy with no team view, that is the expected result, and paying shops stay on hosted Teams.

## 3. Calendly, briefly

Pricing page, as captured 2026-11-26 from [calendly.com/pricing](https://calendly.com/pricing): Free $0. Standard **US$10** per seat per month on the yearly card. Teams **US$16** per seat per month on the yearly card, with a "Save 20%" label. Enterprise from US$15,000 a year. [Calendly's plan help](https://calendly.com/help/choose-the-right-calendly-plan-for-your-team) (updated 2026-09-01) repeats Teams at US$16 for the first 30 seats on an annual plan, and says only hosts need a seat. Month-to-month (often quoted as US$12 Standard and US$20 Teams) was **not** on the cards we saved, so those two numbers are **unverified**.

Free is one event type and one calendar. That cannot be a 3-person shop. Three people who each have their own hours need three seats. Round-robin is Teams, not Standard. 3 × US$16 × 1.4243 is about **C$68.37** a month (Estimate), about C$17 more than Cal.com Teams for the same three people.

Embed is a snippet. Help (updated 2026-08-20) covers inline, hiding event details, colours, and a cookie banner you can hide ([calendly.com/help/how-to-customize-your-embed](https://calendly.com/help/how-to-customize-your-embed)). Branding off is Standard, Teams and Enterprise ([calendly.com/help/how-to-turn-off-calendly-branding-on-your-scheduling-page](https://calendly.com/help/how-to-turn-off-calendly-branding-on-your-scheduling-page), updated 2026-10-13).

Texts: Calendly sends them through Twilio, from a US toll-free number they assign, not from the shop's number. Replies are not delivered. Canada is on the destination list. Messages are capped at 180 characters. The help page (updated 2026-09-01) did not name the plan in the text we could read, so the exact plan gate is **unverified** ([calendly.com/help/how-to-send-text-messages-with-automations](https://calendly.com/help/how-to-send-text-messages-with-automations)). The pricing page puts "automate meeting reminders" on Standard.

There is no self-hosted Calendly.

**Why not.** We already book through Cal.com, including the phone agent (ADR 0013) and the text webhook (WEB-084). Calendly costs more per seat for round-robin, texts come from their number, and we would rebuild the agent tools. It embeds about as easily as Cal.com. Ease of embed is not a reason to switch.

## 4. Our own engine, and what is already in the repo

| Piece | Where it is | What it does today |
|---|---|---|
| Shop pages | `lib/site/get-site.ts`, client files under `lib/clients/` | A shop is still a TypeScript file plus a deploy (WEB-085). `app/(tenant)` from the architecture sketch is not the live folder. |
| Slot math | `lib/booking/slots.ts` | Hours, buffers, closed dates, and "any staff" who is free. No database. |
| Booking sheet | `components/booking/BookingSheet.tsx` | The visitor picks a service, a person, a time, and types name, phone and email. Submit moves to a "done" step. **It does not save.** |
| Tables | `supabase/migrations/0001_init.sql`, `docs/04-data-model.md` | `staff`, `services`, hours, `appointments` with a GiST exclusion so two confirmed bookings cannot overlap the same person. WEB-010 (apply this, RLS tests) is still in the Backlog. |
| Live booking | `lib/demo-shop/` | The demo shop only. Cal.com holds the calendar. We send the text and the email, and the demo reminder job sends 7, 3 and 1 day reminders. |
| Client plan | `docs/specs/WEB-085-client-template.md` | Launch path is a Cal.com link on the site, plus WEB-084 for the text. In-house booking is WEB-089, later. |
| Texts | WEB-084, D-008 | Twilio for paying-shop booking texts until VoIP.ms answers in writing. VoIP.ms has not replied. |

A plug-and-play widget, for many shops, needs: WEB-010 applied, a save route the sheet does not have, the manage link the demo shop already has (`/d/<token>`), staff hours the owner can change without a deploy, and reminders copied from `lib/demo-shop`. Google Calendar two-way sync is WEB-015 and is deferred (ADR 0010). The one-way feed is WEB-018 and is not finished.

**Size (Estimate, not a quote).** Copying the demo-shop flow for a single hard-coded shop is days. A widget Harry turns on from admin for shop number 10, with no deploy, is WEB-010 plus WEB-088 plus WEB-089. Run 48 called the in-house route "several more days". After reading the gaps above, this pass calls the multi-shop version **a few weeks**, and says do not start it before the first paying shops are live. The slot math and the double-book constraint are the parts worth keeping. The calendar UI is the part Cal.com already finished.

## 5. Does a ready-made calendar mean our price changes?

No. Leave Website + Booking at **$1,000 then $130** (code). D-016 is already A.

What the owner pays us for is the site, the setup, the texts (500 included), and someone in Alberta who changes the page. They do not pay us for a login to a booking app. Vagaro and Booksy are that app, and the shop still needs a site.

From `docs/research/2026-11-27-pricing-side-by-side.md` (rival prices not re-opened this run):

- Booksy, 3 people, plus a $2,000 site: about **C$3,176** in year 1 (Estimate in that file). Our 3-person regular year is **C$3,140** (code). Our 3-person CHRISTMAS year is **C$1,256** (code).
- Vagaro, 3 calendars, plus a $2,000 site: about **C$2,739** (Estimate in that file), and Vagaro takes a cut of marketplace clients.
- Those apps on their own are about US$24 to US$70 a month. Our $130 includes the website. Put the website in their column before comparing.

If the shop also had to pay Cal.com or Calendly themselves, then yes, our price would be too high, because they would be paying twice. They should not. The Teams seats are our delivery cost, the way Twilio is. About C$51 on a C$130 fee, for 3 people, still leaves room for the texts (up to C$8.50 if all 500 are sent, code) and Stripe. One-person shops need one seat, about C$17, not C$51.

Do not add a "Cal.com plan" or a "Calendly plan" to `/pricing`. The customer never sees the vendor.

## What to do

1. Clients 1 to 3: hosted Cal.com, as D-018 says. One Teams team if the shop has more than one person. A free login only for a one-person shop, and only if the Cal.com badge on their page is acceptable. When in doubt, use Teams and remove the badge.
2. Client 4 onward: same, until our own widget exists (WEB-089). Do not wait for the widget to take client 4.
3. Do not install Cal.diy for a paying shop. Do not buy Enterprise self-hosting until a quote is in D-019 and you still want it.
4. Keep customer prices. Revisit only if a real sales call says $130 is the problem. That is the same rule as D-016.

## Sources

All opened 2026-11-26.

- [cal.com/pricing](https://cal.com/pricing) — Free, Teams US$12 per user, Organizations US$28 per user, Enterprise custom.
- [cal.com/about](https://cal.com/about) — free plan wording; Teams from US$12; Organizations from US$28.
- [cal.com/faq](https://cal.com/faq) — logo removal, round-robin and collective events via Teams.
- [cal.com/embed](https://cal.com/embed) and [embed help](https://cal.com/help/embedding/embed-instructions) — inline and popup.
- [Appearance help](https://cal.com/help/quick-start/customization) — brand colours; disable branding depends on plan.
- [Credit help](https://cal.com/help/workflows/credits) — 0 / 750 / 1,000 credits; Twilio plus 80%; email when empty.
- [Workflow overview](https://cal.com/help/workflows/workflowsoverview) — email, SMS, WhatsApp, webhook.
- [v6.4 changelog](https://cal.com/blog/calcom-v6-4) — MIT Cal.diy; commercial code closed (April 2026).
- [Engineering post on Cal.diy](https://cal.com/blog/cal-diy-open-source-to-closed-source) — teams, orgs, workflows removed; AGPL replaced by MIT.
- [Self-hosting post](https://cal.com/blog/self-hosted-scheduling-platforms-benefits-and-challenges) — Cal.diy personal/non-production; full product is Enterprise.
- [On-premise post](https://cal.com/blog/how-to-streamline-business-operations-with-on-premise-calendar-scheduling) (2026-10-27) — same split.
- [2021 AGPL post](https://cal.com/blog/changing-to-agplv3-and-introducing-enterprise-edition) — historical `/ee` licence. Not the current distribution.
- [calcom/cal.diy](https://github.com/calcom/cal.diy) README, `docker-compose.yml`, `.env.example` — MIT, compose services, env names.
- [calendly.com/pricing](https://calendly.com/pricing) — Standard US$10, Teams US$16, yearly cards.
- [Calendly plan help](https://calendly.com/help/choose-the-right-calendly-plan-for-your-team) (2026-09-01) — seat rules and Teams tiers.
- [Calendly branding](https://calendly.com/help/how-to-turn-off-calendly-branding-on-your-scheduling-page) (2026-10-13) — Standard and up.
- [Calendly embed](https://calendly.com/help/how-to-customize-your-embed) (2026-08-20).
- [Calendly SMS](https://calendly.com/help/how-to-send-text-messages-with-automations) (2026-09-01) — Twilio, US number, Canada listed. Plan name unverified.
- [Bank of Canada daily digest](https://www.bankofcanada.ca/rates/daily-digest/) — USD/CAD 1.4243 on 2026-11-26.
- [Resend SMTP](https://resend.com/docs/send-with-smtp) — host, port 465, username `resend`.
- Repo: `docs/16-deploy.md`, ADR 0001, ADR 0005, ADR 0010, ADR 0013, `docs/specs/WEB-085-client-template.md`, `docs/research/2026-11-27-pricing-side-by-side.md`, `lib/pricing.ts` via that side-by-side (not re-run).
