# 24. VoIP.ms: question email (D-008) and fixing the API login (2026-11-24)

History only, both done: section 1 (email) **sent 2026-11-25**; section 2 (API login) **fixed 2026-11-24**.

## 1. Email (sent 2026-11-25) (Grok checked the VoIP.ms docs; they don't answer this, so we ask)
**To:** sms@voip.ms (cc support@voip.ms) · **From:** the email on the VoIP.ms account
**Subject:** Automated appointment texts for our small-business customers: is this allowed?

> Hello,
>
> We are Tru Agentic AI Inc. (Bookfront, bookfront.ca), a Canadian company with a verified VoIP.ms business
> account. We build websites with online booking for small local businesses (barbershops, salons, nail
> studios). We would like to send their clients appointment texts through the VoIP.ms REST API (`sendSMS`):
> a confirmation when a booking is made, a reminder the day before, and a notice when it is changed or
> cancelled. Every text is one-to-one, only to a client who booked and ticked an opt-in box, names us and the
> business, and honours STOP. Example:
>
> "Bookfront: Northline Barbers. Hi Marcus, your booking is confirmed for Nov 24, 9:00 AM. Confirm or change:
> bookfront.ca/b/x7k2p Reply STOP to opt out."
>
> Could you please confirm:
> 1. Is this use allowed on VoIP.ms Canadian DIDs, when we send for several businesses?
> 2. Should each business have its own DID, or can one DID serve several businesses?
> 3. What are the daily and per-minute sending limits per DID and per account through the API?
> 4. Is any registration needed (carrier, toll-free verification or similar) for this kind of traffic?
> 5. Would a toll-free DID be better than a local DID for delivery?
>
> We expect about 300 texts a month per business, starting with 5 businesses.
>
> Thank you,
> Harpreet Singh, Director, Tru Agentic AI Inc. (Bookfront)

## 2. API login (fixed 2026-11-24; VoIP.ms had said "Username or Password is incorrect")
VoIP.ms has **three different secrets**. Only two go into our server:
| Secret | Where it's used | Goes in `.env` as |
|---|---|---|
| Your **portal login password** | logging in at voip.ms | nothing |
| **SIP password** (main account or sub-account) | the softphone apps (Linphone, Telephone) | nothing |
| **API password** (set on the API page) | our server | `VOIPMS_API_PASSWORD` |
`VOIPMS_API_USER` = the **email you log in to voip.ms with**.

The long "API key" you were shown: if the API page now issues a key, it may be what the API expects as the password. HQ will test both.

### Steps
1. voip.ms → **Main Menu → SOAP and REST/JSON API**.
2. **API Password:** type a new one (letters and numbers only, no spaces or `#`, `$`, quotes) → **Save API Password**. Don't reuse the softphone password.
3. **Enable/Disable API** → make sure it says **Enabled**.
4. **Enable IP Addresses:** add `72.61.11.37` → **Save IP Addresses**.
5. On the server: `nano /opt/bookfront/.env`
   - `VOIPMS_API_USER=` your voip.ms login email
   - `VOIPMS_API_PASSWORD=` the new API password from step 2
   - add back `VOIPMS_API_KEY=` the long key (HQ will test it, then remove what isn't needed)
   - Ctrl+O, Enter, Ctrl+X to save. No quotes or spaces around the `=`.
6. Tell HQ "done". HQ tests with `getBalance` and copies the keys to the test site.
