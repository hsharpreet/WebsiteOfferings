# 6. Pricing and unit economics

Launch at $49 CAD/month as a real, capped founding price for the first 50 shops, against a $79 list price. Variable cost per shop is about $5, so gross margin is near 90%.

> OPEN: Harry to confirm $79/$49 vs the original "$100 crossed out to $49". A permanent crossed-out price is a legal risk in Canada (see docs/08); a capped founding price gives the same urgency honestly.

| Plan | Price (CAD) | Includes |
|---|---|---|
| Founding (first 50 shops) | $49/mo, locked while subscribed | Site, booking, up to 8 barbers, email + SMS reminders, subdomain or own domain |
| Standard | $79/mo | Same |
| Annual | 10 months' price for 12 | Adds one .com/.ca domain registered for the shop |
| AI receptionist (phase 2) | +$99/mo | 250 call minutes, then $0.35/min; books into the same calendar |
| Custom design work | $299 one-time | Bespoke section or brand styling beyond themes |

## Variable cost per shop per month (approximate)
| Item | Cost | Note |
|---|---|---|
| Stripe fee on $49 | ~$1.75 | Verify Canadian rates |
| SMS reminders | $1-3 | ~100-200 messages; verify Twilio Canada rates |
| Email, AI copy, storage | < $0.50 | Mostly free tiers |
| Custom hostname | $0 for first 100, then US$0.10 | Cloudflare for SaaS |
| Domain (annual plan only) | ~US$0.90 | ~US$10.46/yr at cost |

## Domain registrars (.com renewal, USD, mid-2026)
Cloudflare ~$10.46 (at cost; requires Cloudflare DNS, which we use) · Porkbun ~$11.08 · Namecheap ~$10 yr 1 then $15-16 · GoDaddy $20+ (avoid). Verisign raises .com wholesale on Nov 1, 2026. .ca pricing not yet checked.

## Voice platforms for phase 2 (USD/min, approximate - confirm on vendor pricing pages)
| Platform | All-in | Fit |
|---|---|---|
| Retell | $0.07 base; ~$0.13-0.31 with LLM + telephony | Best turn-taking; recommended |
| Vapi | $0.05-0.07 + LLM, voice, telephony | Most flexible, most setup |
| Bland | ~$0.09-0.14 bundled | Outbound at volume |
| Synthflow | $0.13-0.20 managed | No-code |

Add-on maths: 250 min x US$0.15 = ~US$38 cost vs $99 CAD revenue. The minute cap protects the margin.
