# WEB-130 Sentry error alerts · WEB-131 Cloudflare in front of bookfront.ca
- Owner Tg 1515 (2026-12-05): "Let's go ahead and add Sentry and Cloudflare." Tracker BD-004.

## WEB-130 Sentry (free plan)
- Owner: sign up at sentry.io with hello@bookfront.ca → create a **Next.js** project named `bookfront` → send HQ the **DSN** (Settings → Projects → bookfront → Client Keys (DSN); it's meant to be public).
- Build: `@sentry/nextjs` via the official setup (`instrumentation-client.ts` + server/edge config), DSN from env `NEXT_PUBLIC_SENTRY_DSN` (add to `.env.example`). Errors only at first (tracesSampleRate 0.1, no session replay: privacy page stays true). Scrub emails/phones (`beforeSend`). Update the Privacy page "Where your information is stored" with Sentry (EN/FR/ES).
- Test site first, then live with the owner's "release".
- Steps:
  - [x] 1. Owner account + DSN
  - [x] 2. SDK + config + privacy text (EN/FR/ES) + tests (run 108)
  - [x] 3. Test site (HQ 2026-12-05 16:55 UTC): backup /root/backups/bookfront-test-src-20261205-1651.tgz + image bookfront:test-pre-sentry-20261205-1651; built with DSN; smoke 16/16; DSN in client bundle; /privacy lists Sentry. Laptop ingest test 200 (r108). Test route not enabled (needs admin login).
  - [ ] 4. Live after "release"

## WEB-131 Cloudflare (free plan, full setup)
Baseline DNS today (WHC, 2026-12-05): NS parking1/2.whc.ca · A @ 72.61.11.37 · www CNAME @ · MX mx/mx2/mx3.zoho.com (10/20/30) · TXT SPF `v=spf1 include:zohomail.com ~all`, zoho-verification, facebook-domain-verification, google-site-verification · resend._domainkey TXT · send CNAME send.forge.rmta.net (+ its MX/TXT for Resend) · _dmarc TXT `v=DMARC1; p=none; rua=mailto:admin@bookfront.ca` · zmail._domainkey (Zoho DKIM) · test / bookfront-test subdomains.
- Owner: create a free Cloudflare account → Add a domain → bookfront.ca → Free plan → let it scan DNS → **stop before changing nameservers** and tell HQ.
- HQ: compare every record with the baseline above (and WHC's zone list). Nothing missing, especially mail (Zoho MX/DKIM/SPF, Resend, DMARC).
- **Important:** our server gets its HTTPS certificates through the Let's Encrypt TLS challenge (Traefik `mytlschallenge`). That breaks behind Cloudflare's proxy (orange cloud). So: start with every record **DNS only (grey cloud)**, switch nameservers at WHC, check mail + site. Then later move Traefik to a DNS challenge with a Cloudflare API token (or Cloudflare origin certs) before turning the proxy on. SSL mode **Full (strict)**.
- DNSSEC must be off at WHC before the switch.
- Steps:
  - [ ] 1. Owner account + scan (no nameserver change)
  - [ ] 2. HQ record check
  - [x] 3. Owner changes nameservers at WHC (live on Google DNS by 17:17 UTC 2026-12-05)
  - [x] 4. Check (HQ 17:17 UTC): site, www, test site 200 on 72.61.11.37; LE cert valid to 24 Jan 2027; Zoho MX, send CNAME, DMARC, Resend DKIM resolve via 8.8.8.8
  - [ ] 5. Traefik DNS challenge, then proxy on + Full (strict) + basic WAF (needs owner OK: live change)
