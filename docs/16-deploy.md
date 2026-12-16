# 16. Deploy — Bookfront on the shared Hostinger VPS

_Plan to put Bookfront live at **bookfront.ca** on the same VPS as TruAgenticAI, without touching the
existing apps. Domain registered at whc.ca (2026-10-25), activating. Based on a read-only look at the
Hostinger panel on 2026-10-25._

## The VPS (srv1138035.hstgr.cloud)
- **IP:** `72.61.11.37` · **OS:** Ubuntu 24.04 · **Plan:** KVM 2 · **Root SSH:** `ssh root@72.61.11.37`
- **Location:** US (Boston). Fine via Cloudflare; note for data-residency disclosure (Supabase region is
  chosen separately).
- **Load is tiny** (CPU ~2%, memory ~16%, 9 GB of 100 GB disk) — plenty of room for Bookfront.
- **Managed with Hostinger's Docker Manager** (not Coolify). A **Web console** (browser SSH) is available.

### What's already running — DO NOT TOUCH
One Docker Compose app named **`root`** (6 containers), all Running:
- **`root-traefik-1`** — **Traefik reverse proxy on ports 80 + 443** (this is the shared entrypoint + TLS)
- `root_n8n_1`, `root_postgres_1`, `root_wordpress_1`, `root_lovable_1`, `root_db_1`
- A second app `traefik-pabx` (1 container) is **Stopped**.
TruAgenticAI.com is served through this stack (likely the `lovable` or `wordpress` container via Traefik).

## Deploy approach
Bookfront goes on as a **separate Docker Compose app** (Docker Manager → **Compose**) that **joins
Traefik's network** and declares routing labels for `bookfront.ca`. Traefik then routes the domain to
the Bookfront container and issues its TLS certificate — no change to the `root` stack.

- **Image:** built from this repo's `Dockerfile` (Next.js 16 **standalone**, pnpm). Build on the VPS
  (git clone → `compose` with `build: .`) or push to a registry.
- **Port:** the container listens on **3000** (Traefik targets it; the port is not published to the host).
- **Env vars:** provide at runtime via a `.env` on the VPS (never in git) — Supabase, Stripe, Resend,
  Twilio, Retell, `NEXT_PUBLIC_APP_URL=https://bookfront.ca`, `NEXT_PUBLIC_ROOT_DOMAIN=bookfront.ca`.

### Two things to confirm on the box first (read-only, via Web console)
Traefik's exact network + cert-resolver names decide the compose labels. Run and note the output:
```
docker network ls
docker inspect root-traefik-1 --format '{{json .Config.Labels}}{{println}}{{json .Args}}'
```
From that: the **external network name** (e.g. `root_default`) and the **certresolver** name Traefik
uses (e.g. `letsencrypt` / `mytlschallenge`). Fill them into the compose below.

### Compose template (fill the two placeholders)
```yaml
services:
  bookfront:
    build: .
    image: bookfront:latest
    restart: unless-stopped
    env_file: .env
    networks: [web]
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.bookfront.rule=Host(`bookfront.ca`) || Host(`www.bookfront.ca`)"
      - "traefik.http.routers.bookfront.entrypoints=websecure"
      - "traefik.http.routers.bookfront.tls=true"
      - "traefik.http.routers.bookfront.tls.certresolver=<CERTRESOLVER>"
      - "traefik.http.services.bookfront.loadbalancer.server.port=3000"
networks:
  web:
    external: true
    name: <TRAEFIK_NETWORK>
```

## DNS (once bookfront.ca is active at whc.ca)
Point the domain at the VPS. Two options:
- **Recommended — Cloudflare** (needed later for `*.bookfront.ca` tenant subdomains + CDN): add
  bookfront.ca to Cloudflare, change the nameservers at whc.ca to Cloudflare's, then in Cloudflare add
  `A @ → 72.61.11.37`, `A www → 72.61.11.37` (start **DNS-only / grey cloud** so Traefik's HTTP-01 cert
  challenge works; switch to proxied + Full-Strict later). The wildcard `A * → 72.61.11.37` for tenant
  subdomains needs a **wildcard cert via Traefik DNS-01 + a Cloudflare API token** — set that up when we
  onboard the first real tenant.
- **Simplest to start** — set `A @` and `A www` → `72.61.11.37` directly at **whc.ca**. Gets the main
  site live with Traefik TLS; move to Cloudflare before tenant subdomains.

## Order of operations
1. (done) `Dockerfile`, `.dockerignore`, `output: "standalone"` in `next.config.ts`.
2. Confirm Traefik network + certresolver on the box (above).
3. DNS: bookfront.ca → `72.61.11.37` (Cloudflare or whc.ca).
4. On the VPS: clone the repo, create `.env`, drop in the finished `compose.yml`, deploy via Docker
   Manager → Compose.
5. Verify https://bookfront.ca loads; check the Traefik cert issued.
6. `security-reviewer` before taking real payments/bookings.

## Releases: Cloudflare and certificates (2026-12-16, WEB-131)
This replaces the DNS and `mytlschallenge` notes elsewhere in this file.
- bookfront.ca is behind Cloudflare (orange cloud).
- Certificates come from the Traefik `cfdns` resolver (DNS challenge), which uses `/root/cloudflare.env` on the server.
- A live release rsyncs the repo over `/opt/bookfront`, so `compose.yml` here must keep `certresolver=cfdns`.
- **Undo:** set the records to grey cloud in Cloudflare **and** change the label back to `mytlschallenge`, in the repo and on the server.

## Confirmed & finalized (2026-10-25)
Inspected the working TruAgenticAI service (`root_lovable_1`, an nginx container serving
`truagenticai.com`). Bookfront mirrors its Traefik pattern exactly:
- **External network to join:** `proxy`
- **Entrypoint:** `websecure` · **Cert-resolver:** `mytlschallenge` · **Container port:** 3000
- The finished compose is committed as **`compose.yml`** at the repo root (no placeholders left).

**Deploy steps (VPS web console / SSH):**
```
git clone https://github.com/hsharpreet/WebsiteOfferings.git /opt/bookfront
cd /opt/bookfront
cp .env.example .env     # set NEXT_PUBLIC_APP_URL=https://bookfront.ca, NEXT_PUBLIC_ROOT_DOMAIN=bookfront.ca
docker compose up -d --build
```
Then open https://bookfront.ca — Traefik requests the cert via `mytlschallenge` on first hit (DNS must
already resolve to 72.61.11.37). Check `docker logs bookfront` and the Docker Manager for the new app.

**Build-time env (later):** Next.js inlines `NEXT_PUBLIC_*` during `pnpm build`. The marketing site +
demos build without them. When the Supabase/Stripe **client** code lands, pass those `NEXT_PUBLIC_*` as
Docker **build args** (add `ARG`/`ENV` in the Dockerfile + `args:` in compose) and rebuild.

## Notes
- Public pages can sit behind Cloudflare's cache later; **availability/booking endpoints must never be
  cached** (CLAUDE.md rule 6).
- Keep the Bookfront app isolated from the `root` stack — shared Traefik `proxy` network only, no shared db.
- TruAgenticAI.com = the `lovable` nginx container; don't change the `root` compose.
