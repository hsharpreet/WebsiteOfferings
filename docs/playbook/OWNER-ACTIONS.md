# Owner actions

_Run 48, 2026-11-27. Only Harry can do these. Nobody has bought or signed up for anything. **Costs are Estimates**: sources are `docs/06-pricing.md` (Retell about C$0.16 a minute, number about C$3 a month) and `docs/research/2026-11-24-voipms-sms-rules.md` (VoIP.ms DID from US$0.85, SMS US$0.0075; Twilio toll-free US$2.15 plus US$0.0083 a text). Items marked "not verified" have no source in the repo: check the vendor's pricing page before you pay. Prices change; US$ ≈ C$1.4 (Estimate)._

## A. Do now, before the first client (about 2.5 hours in total)

| # | Action | Time | Cost | Why now |
|---|---|---|---|---|
| 1 | **Answer D-018** in `docs/DECISIONS.md`: Cal.com per client for booking at launch (recommended), or wait for the in-house booking engine | 5 min | none | Unblocks every Booking and AI step |
| 2 | **Move WEB-085 to Ready** (after reading the spec) | 2 min | none | Starts the build of the generator |
| 3 | **VoIP.ms reply:** check whether VoIP.ms answered your 2026-11-25 email about automated booking texts for shop numbers (D-008). Forward the answer to HQ. If no answer or "no", plan on Twilio per shop | 10 min | none | Decides which provider each shop's texts use |
| 4 | **Twilio:** confirm the account can buy a second toll-free number and start a verification for it (docs/19 shows the flow). Turn on auto-recharge and low-balance email | 30 min | number about US$2.15/mo, texts US$0.0083 each (Estimate) | Verification takes days; do it before the client pays |
| 5 | **Retell:** check the account has room for a second agent and set a spend alert. Read `docs/23` "Do today" | 20 min | calls about C$0.16/min, number about C$3/mo (docs/06 Estimate) | The AI plan needs an agent per client |
| 6 | **Cal.com:** decide where client events live: your existing account (one more event per service) or a new team. **Check cal.com/pricing for team seats and per-user costs: not verified in the repo.** Do not buy until you have read it | 30 min | not verified | Booking plan needs it |
| 7 | **Cloudflare DNS:** approve the wildcard `*.bookfront.ca` (free subdomains for clients). HQ does not touch DNS without your OK (CLAUDE.md) | 10 min | none | Free subdomain is the default domain choice |
| 8 | **First client conversation:** ask for the gap items in `INTAKE.md` §4 at the sales call itself (logo, photos, colours, phone), so the build can start the day they pay | 0 extra | none | Saves a day |
| 9 | **Retell phone-capture fix** (run 49): publish the agent change that asks the booker's phone so booking texts work | 15 min | none | Texts depend on it (WEB-084 gap) |
| 10 | **Stripe:** check you can see a test-mode and a live-mode customer for the three plans, and that the admin portal `/admin` shows them (WEB-081) | 15 min | none | You will use it on day 0 |

## B. Per client (what you do each time)

### Every plan
| Action | Time | Cost |
|---|---|---|
| Send the gap message and collect logo, photos, colours, phone | 10 min | none |
| Read the preview on a phone at 380 px and approve facts | 30–45 min | none |
| Approve the live deploy | 5 min | none |
| **Own domain:** ask the client for registrar access or for them to add DNS records HQ lists; or buy a **managed domain** (`domainPreference: managed`) | 15–30 min | about C$15–30 a year per `.ca`/`.com` (Estimate, not verified; the client pays or it is added to their plan, your choice) |

### Website + Booking (adds)
| Action | Time | Cost |
|---|---|---|
| **Cal.com:** create the client's events (or a team seat for staff), set Phone required, connect their Google Calendar | 30–60 min | not verified (see A6) |
| **Texts number in the shop's name:** buy, then verify it (Twilio toll-free, or VoIP.ms only with their written yes). Start on payment day | 20 min plus days of waiting | about US$2.15/mo plus about US$0.0083 a text on Twilio (Estimate); 300 texts a month about US$4.6 (Estimate, docs/research) |
| Test bookings from your own phone | 30–45 min | a few texts |
| 15-minute walk-through call with the client | 15 min | none |

### Custom AI Receptionist (adds)
| Action | Time | Cost |
|---|---|---|
| **Buy the AI phone number** (Retell number, or VoIP.ms/Twilio DID connected to Retell). Pick a local Alberta area code if offered | 15 min | about C$3/mo on Retell (Estimate); VoIP.ms DID from about US$0.85/mo (Estimate) |
| **Create the Retell agent** from the generated prompt/KB, attach Cal.com tools and the number, set overflow forward, 10-minute limit, language | 45–90 min | calls about C$0.16/min; 500 included minutes can cost up to about C$80 a month at full use (docs/06 Estimate) |
| **Make the 10 test calls** and listen to 3 recordings with the client | 1.5–2 h | about C$3 to C$5 of minutes |
| Help the client forward their business line to the AI number (carrier setting) | 15 min on a call | none |
| Add low-balance alerts on Retell and the texts provider for this client | 10 min | none |

## C. Not now (so you can ignore them)
- Meta ads, pixel ID and Facebook Page (WEB-077/078).
- Zoho mailbox signup (WEB-080) unless you want it before the first client.
- Anything for the in-house booking engine until D-018 says so.

## D. Order of priority (top to bottom)
1. D-018 and WEB-085 to Ready (A1, A2).
2. Twilio toll-free verification started (A4) and the VoIP.ms answer chased (A3): these have waiting time.
3. Retell and Cal.com checks (A5, A6, A9).
4. Wildcard DNS (A7) before the second client.
5. Everything per client, in the order of the tables above.
