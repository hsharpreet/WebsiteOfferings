# Run 50 (Grok, research only): how client shops should take bookings after the first 3 — hosted Cal.com seats, self-hosted Cal.com, Calendly, or our own plug-and-play engine

- From: owner on Telegram, 2026-11-27 03:15 UTC (dictated). HQ wrote this request.
- Agent: Market researcher
- D-018 is decided as C (Cal.com for the first 3 clients). This run answers what comes after, before client 4.

## Owner's words (lightly cleaned)
> For the first few customers, why don't we use Calendly to do the calendar booking? ... Even if we are giving them Calendly, then the pricing has to be different because it's a readymade product. The problem is I don't know how we are going to embed it into our website, how easy it's going to be. ... If the shop owner has three people, they book different appointments. Do we need to create three people on Calendly? Do we have the ability? ... There are booking systems that charge $30 a month already, and those are plug and play. So why don't we create something like that, plug and play, and use VoIP.ms? ... I'm okay with Cal.com.

## Questions (official pricing/help pages first, quoted with links and today's date)
1. **Hosted Cal.com:** how does a shop with 3 staff work?
   - Teams / seats, price per seat in CAD, the free-plan limits, and whether one account can hold 3 staff with separate availability (one event type per staff, or round-robin).
   - Embedding on our client sites (inline / popup), removing the Cal.com branding, SMS reminders.
   - Can one Bookfront account manage many client shops (organizations / platform plan)?
2. **Self-hosted Cal.com** on our VPS (open source):
   - licence (AGPL: what it requires from us if we don't modify it vs if we do);
   - which features are enterprise-only (e.g. teams, organizations, white-label);
   - server needs (RAM/CPU/Postgres) vs our VPS (it already runs Bookfront, n8n, WordPress and YieldScreener: check `docs/03-architecture.md`);
   - upkeep effort, unlimited staff, no per-seat cost.
3. **Calendly:** the same items as Q1, briefly, so the owner sees why we'd pick Calendly or not.
4. **Our own engine:** what exists in the repo (`app/(tenant)`, `lib/site`, the WEB-010 plan, WEB-085 spec) and the rough build size for a plug-and-play booking widget:
   - staff, services, hours, booking, reschedule/cancel link, reminders;
   - reminder texts via Twilio, or VoIP.ms once D-008 is answered (VoIP.ms still hasn't replied).
5. **The pricing angle:** does using a ready-made product (Cal.com/Calendly) mean our price must change? Answer from the customer's view: what they pay for is setup + their site + texts + support. Compare with what Vagaro/Booksy charge (`docs/research/2026-11-27-pricing-side-by-side.md`).

## Output
`docs/research/2026-11-27-booking-engine-options.md`:
- a top box (≤8 lines): a clear recommendation for client 4 onward, the cost per shop per month in CAD for each option, and the effort;
- a comparison table: options × (cost/shop, 3-staff support, embed, branding, reminders, our effort, risk);
- sources with dates.
Add a `[idea]` card if the recommendation needs a build. Update `docs/STATUS.md`.

## Update from the owner (2026-11-27 03:18 UTC, before this run started)
> Since Cal.com is open source ... that's the best thing. ... proven, very solid framework, already works. We can give it new clothes, ... put it into our website with new colours ... I would actually lean towards Cal.com ... I would definitely prefer it to be deployed [as a] local copy on the server for easier and faster access.

So, in addition to the comparison, write **a concrete self-hosting plan for Cal.com** in the same file (section "Self-host plan"):
- **Licence first:** say plainly what AGPL-3.0 means if we only *configure* it (brand colours, logo, our domain, embed styling, all through settings and the embed API) vs if we *change its code*: then we must offer our modified source to users. Which features sit in the commercial `/ee` part (teams, round-robin, organizations, white-label/"remove branding", workflows/SMS?) and need a paid licence when self-hosted? Recommend the path that needs no code changes.
- **How:** the official Docker image/compose, Postgres (separate DB vs our Supabase), env vars by **name** only, subdomain (e.g. `book.bookfront.ca`) behind our Traefik, email via Resend SMTP, backups, upgrades.
- **Fit on our VPS:** RAM/CPU needed vs what's free (check `docs/03-architecture.md`; don't SSH).
- **Per shop:** how one self-hosted install serves many shops (teams/orgs vs one user per shop), 3-staff shops, reminders (Twilio via webhooks/workflows, or our own WEB-084 webhook pattern).
- **Steps:** small steps (15–30 min each), with which need the owner (DNS record) and which need a live server change (HQ asks the owner before deploying).
Add card **WEB-090 Self-hosted Cal.com for client bookings** to the Backlog with the plan link.

## Hard rules
- Research only. No sign-ups or trials. Never print secrets. Mark any price you couldn't verify "unverified".

## Done means
- [x] Every price/licence claim has a source + date. Fill in `## Result` below.

## Result

- Wrote `docs/research/2026-11-27-booking-engine-options.md`. Recommendation for client 4 onward is hosted Cal.com Teams (about C$51/month for 3 staff). Customer price stays $1,000 + $130. Self-host plan is in that file and says do not install: Cal.diy has no teams or workflows, and full on-prem Cal.com is an Enterprise quote (price unverified).
- Added D-019 under Open in `docs/DECISIONS.md`. Added WEB-090 to the Backlog in `docs/BOARD.md`, blocked on D-019. Updated the Next step line in `docs/STATUS.md`.
- Checked: official Cal.com and Calendly pages, Cal.diy README and compose, Bank of Canada USD/CAD 1.4243 on 2026-11-26, and the repo files named in the request (booking sheet, slot engine, migration 0001, WEB-085, deploy note). No sign-up, no trial, no SSH, no secrets written.
- Checked: lint 0, typecheck clean (`npx tsc --noEmit`), 474 tests. No application files changed, so the suite was not expected to move.
- Left: owner answers D-019. Nothing to install. WEB-085 step 2 still waits until that card is moved to Ready. Notion sync skipped: Notion was not signed in.
