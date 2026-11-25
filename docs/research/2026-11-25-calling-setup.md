# Best way to make and take sales calls on VoIP.ms (MacBook Pro + iPad Pro)

_Run 30 (Antigravity), 2026-11-25. Docs only — no app code changed. Prices verified from public app stores and VoIP.ms wiki on 2026-11-25 (paid apps are optional; you decide)._

> ## Recommended setup (do these 7 steps once)
>
> **Goal:** Cold-call from `/leads` on your **MacBook Pro M1 Pro** (1-click `tel:` links), let your **iPad Pro M1** ring reliably even when the Mac is closed and the iPad screen is off, keep your **personal Android out of work**, and **never miss a call** when both devices are off.
>
> 1. **Pick one VoIP.ms server for everything:** VoIP.ms has **no Calgary server**. Use **`vancouver1.voip.ms`** (or `vancouver2.voip.ms`) — closest Canadian POP — on your **403 DID and every sub-account**. They must all match or incoming calls will fail.
> 2. **Create two free sub-accounts** (one per device, never share one): in the VoIP.ms portal go to **Sub Accounts → Create Sub Account** and make `_mac` (e.g. `123456_mac`) and `_ipad` (`123456_ipad`). Set **CallerID Number** to **`4037131007`** on both.
> 3. **Create a voicemail box that emails recordings:** **DID Numbers → Voicemail → Create Voicemail** → set a PIN, record/upload a Bookfront greeting, enter your email, and tick **Send Voicemail Message Attachment** (optional: enable voicemail transcription).
> 4. **Create a Ring Group:** **DID Numbers → Ring Groups → Create a new ring group** → add both `_mac` and `_ipad` as members, and select your voicemail box for the ring group.
> 5. **Point your 403 DID at the Ring Group + Voicemail failover:** **DID Numbers → Manage DID(s) → Edit `403-713-1007`** → set **POP Server** to `vancouver1.voip.ms`, **Routing** to your new **Ring Group**, **Ring Time** to **25 seconds**, click **Show Failover Options**, and set **Busy / Unreachable / No Answer** all to your **Voicemail** box → **Apply Changes**.
> 6. **Install one app per device:**
>    - **MacBook Pro (cold-calling desk):** **Telephone** (Free on Mac App Store — lightweight, handles `tel:` links from `/leads`) *or* keep **Linphone** (Free, already installed, adds local call recording). Sign in with `_mac`. Set it as your Mac's default calling app (**FaceTime → Settings → Default for calls**).
>    - **iPad Pro (always-on ringer):** Try the official **VoIP.ms Softphone** (**Free**, uses Acrobits cloud push + CallKit) first. If you want fewer quirks and built-in local call recording, upgrade to **Acrobits Groundwire** (**C$12.99 one-time**, no subscription). Sign in with `_ipad`, allow **Notifications**, and enable **Push Notifications**.
>    - **Personal Android:** Remove Linphone (or sign out) so work never rings your personal phone.
> 7. **Test all 3 cases from another phone:** (a) Mac awake + iPad locked → both ring; (b) Mac shut down + iPad locked → iPad still rings; (c) both on Aeroplane Mode → caller goes straight to voicemail and the audio lands in your email.

---

## 1. Why only your MacBook rang (and not your Android)

**HQ's guess was right.** VoIP.ms does **not** support registering two devices on the same main account or the same sub-account at the same time. Each SIP server keeps a single registration binding per account/sub-account, so whichever device registered or refreshed most recently overwrites the other — causing registration conflicts where only one device rings (your Mac "won" over Linphone on Android).

**The fix (free on VoIP.ms):**
- Create **one Sub Account per device** (VoIP.ms lets you create unlimited sub-accounts at no extra cost).
- Put all device sub-accounts into a **Ring Group** (up to 8 SIP/sub-account members + up to 4 call-forward numbers) and route your `403-713-1007` DID to that Ring Group.
- **Important server rule:** Your DID's POP server (`DID Numbers → Manage DID(s) → Edit → POP`) and every sub-account's server setting inside each app **must be the exact same VoIP.ms server** (e.g. `vancouver1.voip.ms`), otherwise incoming calls will not reach the device.

_Sources: [VoIP.ms Wiki — Sub Accounts](https://wiki.voip.ms/article/Sub_Accounts) · [VoIP.ms Wiki — Ring Groups](https://wiki.voip.ms/article/Ring_Groups) · [VoIP.ms Wiki — Servers](https://wiki.voip.ms/article/Servers)_

---

## 2. Never miss a call when your devices are off

Even if your MacBook is shut down **and** your iPad has a dead battery or no Wi-Fi, VoIP.ms handles the call on its servers so the caller never gets a dead line or endless ringing.

### Exact VoIP.ms portal steps (Ring Group → Voicemail by email)

1. **Create your Voicemail box** (skip if already done from `docs/23-voipms-setup.md`):
   - **DID Numbers → Voicemail → Create Voicemail** (or **Main Menu → Voicemail**).
   - Set a **Mailbox Number**, **PIN**, your **Email Address**, and tick **Send Voicemail Message Attachment** (so the `.wav`/`.mp3` arrives right in your inbox).
   - Record or upload a short Bookfront greeting (e.g. *"Hi, you've reached Harpreet at Bookfront in Calgary. Leave your name and shop number and I'll call you right back."*).
   - Limits to know: up to 100 stored messages per box, max 5 minutes per message.
2. **Create Sub Accounts (one per device):**
   - **Sub Accounts → Create Sub Account** → create `xxxxxx_mac` and `xxxxxx_ipad` (strong unique passwords; never paste into chat or Git).
   - On each sub-account, set **CallerID Number** to **`4037131007`**.
   - Make sure both apps register to the same server (`vancouver1.voip.ms`) and show green **Registered** on the portal home page.
3. **Create the Ring Group:**
   - **DID Numbers → Ring Groups → Click here to create a new ring group**.
   - Name it (e.g. `Sales Devices`).
   - Add **`xxxxxx_mac`** and **`xxxxxx_ipad`** as members.
   - Select your **Voicemail** box in the Ring Group's voicemail dropdown and save.
4. **Route the `403` DID + set Failovers:**
   - **DID Numbers → Manage DID(s)** → click the **Edit** (pencil) icon next to **`403-713-1007`**.
   - **DID Point of Presence (POP):** `vancouver1.voip.ms` (same server as the apps).
   - **Routing:** select **Ring Group** → choose `Sales Devices`.
   - **Ring Time:** set to **25 seconds** (roughly 4–5 rings; gives your iPad push notification 2–3 seconds to wake up and still lets you pick up).
   - Click **Show Failover Options** and set:
     - **Busy:** Voicemail → your Bookfront box
     - **Unreachable:** Voicemail → your Bookfront box *(fires immediately if both Mac and iPad are offline)*
     - **No Answer:** Voicemail → your Bookfront box
   - Click **Apply Changes**.

### Optional: Failover to a cell phone (only if you ever change your mind)
You said you'd rather keep your personal Android out of work, so **leave call forwarding off**. If you ever *do* want missed calls forwarded to a mobile later:
- **DID Numbers → Call Forwarding → Add Forwarding** → enter the 10-digit number → set **CallerID Override** to `4037131007` (so you immediately recognize it's a Bookfront call, not a personal call).
- Then assign that forwarding entry to **Failover → No Answer / Unreachable** on your DID (or add it to the Ring Group). Note: forwarded calls are billed per minute on both the inbound and outbound leg.

_Sources: [VoIP.ms Wiki — Voicemail](https://wiki.voip.ms/article/Voicemail) · [VoIP.ms Wiki — Ring Groups](https://wiki.voip.ms/article/Ring_Groups) · [VoIP.ms Wiki — Call Forwarding](https://wiki.voip.ms/article/Call_Forwarding)_

---

## 3. Best app per device (iPad Pro M1 vs MacBook Pro M1 Pro)

### iPad Pro M1 (iPadOS) — must have cloud Push Notifications

iPadOS aggressively puts background apps to sleep to save battery. Standard SIP apps lose their connection minutes after you lock the screen **unless** the app uses a cloud **Push Notification (APNs) proxy** that listens to VoIP.ms on your behalf and wakes your iPad when a call arrives.

| App (iPadOS) | Cost | Background Push (screen off) | CallKit (native call screen) | Local call recording | Notes for VoIP.ms |
|---|---|---|---|---|---|
| **VoIP.ms Softphone** *(official, powered by Acrobits)* | **Free** *(pay normal VoIP.ms rates)* | **Yes** — native Acrobits cloud push | **Yes** | Via VoIP.ms portal | Easiest $0 start. Includes SMS tab (can be finicky; email forward in `docs/23` is more reliable). Runs in iPhone-sized/scaled window on iPad. |
| **Acrobits Groundwire** | **C$12.99 CAD / US$9.99 one-time** *(no subscription; Apple ID covers iPad + iPhone)* | **Yes** — gold-standard Acrobits cloud push | **Yes** | **Yes** (tap Record or auto-record; download via Wi-Fi Web Access) | Certified by VoIP.ms (pick VoIP.ms from built-in list). More polished, provider-agnostic, attended transfers. Also uses scaled iPhone UI on iPad. |
| **Zoiper** (iOS/iPadOS) | Free app, **but Push costs ~US$0.99/mo or US$9.99/yr** | **Paid only** — free version misses calls when closed | **Yes** | Paid add-on | No reason to pay a yearly subscription when Groundwire is a one-time buy and VoIP.ms Softphone is free. |
| **Linphone** (iOS/iPadOS) | **Free** (open source) | **Unreliable with VoIP.ms** — VoIP.ms has no native Apple PushKit proxy for Linphone | **Yes** | **Yes** | Fine when open on screen, but iPadOS kills background SIP sockets — you will miss calls when the iPad sleeps. Skip for iPad. |

**Recommendation for iPad:** Start with **VoIP.ms Softphone (Free)** today. If you want cleaner reliability or built-in local call recording, pay the **C$12.99 one-time** for **Acrobits Groundwire** (no recurring fee).

### MacBook Pro M1 Pro (macOS)

*(Note: Acrobits Groundwire does **not** have a macOS desktop app.)*

| App (macOS) | Cost | `tel:` links from `/leads` | Local call recording | Notes |
|---|---|---|---|---|
| **Telephone** *(Mac App Store)* | **Free** *(Pro ~US$2.99/mo or US$29.99/yr only for full call history & 30 lines)* | **Yes** — native `tel:` / `sip:` support | **No** *(use VoIP.ms server recording if needed)* | Lightweight, clean, minimal memory use. Free tier shows an occasional upgrade prompt, otherwise works great for 1 line. Matches `docs/23-voipms-setup.md`. |
| **Linphone** *(macOS)* | **Free** (open source) | **Yes** *(may need FaceTime Settings or `SwiftDefaultApps` to bind `tel:`)* | **Yes** | You already have it installed. Good choice if you want free local recording on your Mac. |
| **Zoiper 5** *(macOS)* | Free (1 account, basic) · **Pro ~€49.95 (~US$55) one-time** | **Yes** | Paid Pro only | Overkill for 1 VoIP.ms line; free tier locks recording and transfers. |

**Recommendation for Mac:** Use **Telephone (Free)** for the cleanest 1-click `/leads` workflow — or keep **Linphone (Free)** if you prefer built-in local recording and already like it.

### Can the iPad open `tel:` links from `/leads` straight into the VoIP app?

- **On MacBook Pro: Yes.** Once you set Telephone (or Linphone) as your default calling app (**FaceTime → Settings → Default for calls**, or via the free open-source [SwiftDefaultApps](https://github.com/Lord-Kamina/SwiftDefaultApps) helper on newer macOS if it doesn't show up in FaceTime settings), clicking **Call** on `/leads` dials straight through VoIP.ms.
- **On iPad Pro: Usually no, out of the box.** Safari on iPadOS sends `tel:` taps to Apple's system calling handler (FaceTime). Although **iPadOS 18.2+** added **Settings → Apps → Default Apps → Calling**, a third-party VoIP app only appears in that list if its developer added Apple's `com.apple.developer.calling-app` entitlement — and SIP apps like Groundwire, VoIP.ms Softphone, and Linphone generally do not register as the system `tel:` handler yet.
  - **Best workflow:** Do your outbound `/leads` cold-calling sessions on the **MacBook Pro** (1-click `tel:` links + easy note-taking on `/leads`), and keep the **iPad Pro** beside you or around the house as your **always-on incoming phone** for callbacks when the Mac is closed.
  - **If you do dial from `/leads` on the iPad:** Long-press the phone number → **Copy** → paste into Groundwire / VoIP.ms Softphone's dialpad (takes ~3 seconds).

_Sources: [VoIP.ms Wiki — Softphones](https://wiki.voip.ms/article/Softphones) · [VoIP.ms Wiki — VoIP.ms Softphone](https://wiki.voip.ms/article/VoIP.ms_Softphone) · [VoIP.ms Wiki — Acrobits](https://wiki.voip.ms/article/Acrobits) · [VoIP.ms Wiki — Linphone](https://wiki.voip.ms/article/Linphone) · [VoIP.ms Wiki — Telephone](https://wiki.voip.ms/article/Telephone) · [Apple Support — Change default apps on iPhone/iPad](https://support.apple.com/en-ca/120956)_

---

## 4. Outgoing Caller ID (`403-713-1007`) and CNAM in Canada

### Showing your 403 number (reliable)
1. Go to **Sub Accounts → Manage Sub Accounts** → **Edit** each sub-account (`_mac` and `_ipad`).
2. Set **CallerID Number** to **`4037131007`** (10 digits, no dashes or leading `1`) and save.
3. Make a test call to your Android cell to confirm `403-713-1007` shows up.

### Setting a Caller ID Name / CNAM (low reliability on Canadian mobiles)
- **You cannot set a Canadian CNAM in the VoIP.ms portal** (VoIP.ms only offers CNAM database registration for US numbers).
- For Canadian calls, VoIP.ms passes whatever **Display Name / Caller ID Name** your softphone sends in the SIP header. If you want to set it in Telephone, Linphone, VoIP.ms Softphone, or Groundwire, follow VoIP.ms's formatting rule: **max 15 characters, ALL CAPS, no special characters** — e.g. **`BOOKFRONT`**.
- **How reliable is it on Canadian mobile phones?** **Not reliable.** Canada has no single centralized CNAM lookup database like the US, and many Canadian mobile carriers (Rogers, Bell, Telus, and their sub-brands) strip or ignore SIP-passed caller names from off-net VoIP calls. Many Calgary landlines/VoIP phones will display `BOOKFRONT`, while most mobile phones will just display **`403-713-1007`** (often with *"Calgary, AB"*). That is normal — a local `403` number already gives you local trust.

_Source: [VoIP.ms Wiki — Caller ID](https://wiki.voip.ms/article/Caller_ID)_

---

## 5. Call recording and notes

- **If you want recordings** (helpful for reviewing your pitch or keeping verifiable CASL consent if someone asks you to text a demo link):
  - **Local in-app (free):** **Groundwire** (iPad) and **Linphone** (Mac) both have a one-tap **Record** button. **Telephone** (Mac) does not record locally.
  - **Server-side on VoIP.ms (works on every device automatically):** **US$0.0025/min** (a quarter of a cent per minute, no monthly fee). Turn on per DID (**Manage DID(s) → Record calls: Yes**) for incoming, and per Sub Account for outgoing. Listen, download, or auto-email from the VoIP.ms portal.
- **Canada rule (one line):** Under OPC / PIPEDA guidance, if you record a sales call, tell the caller upfront (*"Quick heads-up, this call may be recorded"*) and respect anyone who prefers not to be recorded — if you are **not** recording, don't say the line. Full Canadian B2B calling, DNCL, CASL, and recording rules are in [docs/research/2026-11-25-cold-call-opening.md](2026-11-25-cold-call-opening.md#L207-L210).

_Source: [VoIP.ms Wiki — Call Recordings](https://wiki.voip.ms/article/Call_Recordings) · [Bookfront Cold-Call Research (Section 5)](2026-11-25-cold-call-opening.md#L169-L211)_

---

## 6. Headset recommendation

For cold calls, a **wired USB-C headset with a boom or inline mic** is the most reliable choice: it plugs straight into both your **MacBook Pro M1 Pro** and your **iPad Pro M1**, never drops audio or runs out of battery mid-pitch, and sounds much clearer than laptop speakers or AirPods mics. If you prefer wireless while pacing around, pick any decent **multipoint Bluetooth headset with noise-cancelling mic (ENC)** so it can stay paired to both your Mac and iPad at the same time.

---

## Sources

- VoIP.ms Wiki — [Sub Accounts](https://wiki.voip.ms/article/Sub_Accounts) (one sub-account per device; outbound Caller ID number per sub-account)
- VoIP.ms Wiki — [Ring Groups](https://wiki.voip.ms/article/Ring_Groups) (simultaneous ringing across up to 8 SIP/sub-account + 4 forwarding members; ring-group voicemail)
- VoIP.ms Wiki — [Voicemail](https://wiki.voip.ms/article/Voicemail) (voicemail-to-email audio attachments, transcription, limits)
- VoIP.ms Wiki — [Call Forwarding](https://wiki.voip.ms/article/Call_Forwarding) (external forwarding and Caller ID Override)
- VoIP.ms Wiki — [Servers / Choosing a Server](https://wiki.voip.ms/article/Servers) (no Calgary POP; Vancouver POPs for Western Canada; DID + device POP match requirement)
- VoIP.ms Wiki — [Caller ID](https://wiki.voip.ms/article/Caller_ID) (10-digit Caller ID number; Canadian CNAM passed via device SIP header, max 15 uppercase chars, carrier-dependent)
- VoIP.ms Wiki — [Call Recordings](https://wiki.voip.ms/article/Call_Recordings) (per-DID / per-sub-account server recording, US$0.0025/min, email/portal playback)
- VoIP.ms Wiki — [Softphones](https://wiki.voip.ms/article/Softphones), [VoIP.ms Softphone](https://wiki.voip.ms/article/VoIP.ms_Softphone), [Acrobits](https://wiki.voip.ms/article/Acrobits), [Linphone](https://wiki.voip.ms/article/Linphone), [Zoiper](https://wiki.voip.ms/article/Zoiper), [Telephone](https://wiki.voip.ms/article/Telephone)
- Apple Support — [Change default apps on iPhone or iPad (iOS/iPadOS 18.2+)](https://support.apple.com/en-ca/120956)
- Internal Bookfront docs — [docs/23-voipms-setup.md](../23-voipms-setup.md) · [docs/research/2026-11-25-cold-call-opening.md](2026-11-25-cold-call-opening.md) · [docs/research/2026-11-24-browser-calling.md](2026-11-24-browser-calling.md)
