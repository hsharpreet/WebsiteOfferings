# Calling from the browser with VoIP.ms (research only, 2026-11-24)

Goal: press Call on /leads and talk through the laptop or phone browser, with no softphone app.
Step 1 (a `tel:` link that opens the Mac softphone "Telephone") is built (WEB-042). This is step 2,
research only. Nothing here is built. Prices are from memory and **not checked against voip.ms
today**: confirm on voip.ms/rates before deciding.

## What VoIP.ms gives us

- A SIP account (a "sub account") with a SIP server, e.g. a Calgary or Toronto POP.
- Outbound calls to Canada/US at roughly 1 cent or less per minute on the Premium route (value routes are cheaper). Incoming on a DID is billed per minute too, plus the DID's monthly fee.
- Calls are SIP over UDP/TCP/TLS with RTP audio. **A browser cannot speak that.** It needs a WebRTC to SIP bridge.
- VoIP.ms has **no hosted WebRTC gateway** of its own. (They have a browser softphone only in some reseller/white-label offers; not a free feature.)

## Options

| # | Option | How it works | Cost | Effort | Notes |
|---|---|---|---|---|---|
| 1 | **Keep the softphone** (done, step 1) | `tel:` opens "Telephone" on the Mac, registered to the VoIP.ms sub account | $0 | none | Works today. One click, then the app dials. |
| 2 | **SIP.js or JsSIP in the page + a WebRTC gateway** | The browser registers over WSS to a gateway that talks SIP to VoIP.ms | $0 software; gateway on our VPS | 2 to 4 days | Gateway choices: Asterisk (PJSIP + WebRTC), FreeSWITCH (mod_verto or WSS), Kamailio + RTPengine, or the small "drachtio". Needs a TLS cert for the WSS name, TURN/STUN (coturn, free) and open UDP ports on the VPS. We already run Coolify on the VPS (72.61.11.37), so Asterisk in Docker is realistic. Biggest risk: one-way audio from NAT/ports. |
| 3 | **Hosted WebRTC to SIP trunk** (Twilio Voice SDK, Telnyx WebRTC, SignalWire) | Their browser SDK handles WebRTC; they bridge to the phone network | Twilio about $0.0140 per minute outbound (CA) plus number; Telnyx about $0.005 to $0.01 per minute. A number is $1 to $2 a month | 1 to 2 days | Easiest and most reliable, but **it replaces VoIP.ms for calling**, and Twilio's approval so far covers texts only. A new paid service needs the owner's OK (CLAUDE.md). |
| 4 | **Use VoIP.ms from a phone app** (Linphone, Zoiper, Groundwire) | Softphone on the owner's iPhone, same sub account | $0 to about $10 once | none | Good fallback for calling away from the desk. Not in-browser. |
| 5 | **Callback ("click-to-call" bridge)** | We call the owner's phone through the VoIP.ms API first, then connect to the lead | Two call legs per call | 1 day | VoIP.ms has no simple public API for originating a bridge call; would need Asterisk anyway. Skip. |

## Recommendation

1. Stay on option 1 for the November launch. It costs nothing and works now.
2. If in-browser calling is wanted later, build option 2 only after the first customers are paying; it is a day or two of work plus ongoing upkeep of a phone server on the VPS (security, TLS, ports).
3. If time matters more than cost, option 3 (Telnyx or Twilio) is quicker but is a new paid service: it needs a line in `docs/DECISIONS.md` first.

## Things to know before any build

- Caller ID: the DID must be set as the outbound caller ID on the sub account (docs/23-voipms-setup.md, step c).
- Call recording: Alberta is a one-party-consent province, but telling people "this call may be recorded" is the safe default; we are not recording.
- Canada's CRTC unsolicited telemarketing rules (National DNCL) apply to the cold-call list; see docs/08 and docs/20.
- WebRTC needs HTTPS (we have it) and microphone permission in the browser.
