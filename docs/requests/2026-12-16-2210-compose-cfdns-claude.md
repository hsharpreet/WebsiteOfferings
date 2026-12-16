# compose.yml: bookfront router uses the Cloudflare certificate resolver (keep the server change on the next release)
- From: HQ, 2026-12-16 22:10 UTC. The owner OK'd Cloudflare protection (WEB-131), terminal: "It's a clear yes from my side."
- HQ added a Traefik resolver `cfdns` (DNS challenge via Cloudflare) on the server and changed the live `/opt/bookfront/compose.yml` label to `traefik.http.routers.bookfront.tls.certresolver=cfdns`. A certificate was issued that way at 22:00 UTC. Live releases rsync the repo over /opt/bookfront, so the repo must carry the same label, or the next release switches back to `mytlschallenge`. That would fail behind Cloudflare at renewal.
- Engine: claude · cap $2 (tiny)

## Build
1. In the repo's `compose.yml`, change only the bookfront router's certresolver from `mytlschallenge` to `cfdns`. Leave the test service and anything else alone.
2. Add a short note to the live-release runbook (docs/runbooks or docs/17-agent-go-live.md, whichever covers releases): bookfront.ca is behind Cloudflare (orange cloud), and certificates come from the Traefik `cfdns` resolver using `/root/cloudflare.env` on the server.
   - Undo: grey cloud in Cloudflare, plus the label back to `mytlschallenge`.

## Rules
- Read/Grep/Glob/Edit/Write only, plus `npm run build` to be safe. No deploy.

## Done means
Add a Result section at the end of this file.

## Result
**Changed**
- `compose.yml`: bookfront router certresolver is now `cfdns`. No other line changed.
- `docs/16-deploy.md`: new "Releases: Cloudflare and certificates" section with the undo. I used this file because neither `docs/runbooks` nor `docs/17-agent-go-live.md` covers releases.
- `docs/BOARD.md`, `docs/STATUS.md`: notes added.

**Checked:** `npm run build`, `npm test` (1,501 passed) and `npm run lint` (0 errors, 3 old warnings). None of these exercises Traefik; the server side rests on HQ's report and was not checked here.

**Left**
- Release from a branch that includes this change (currently `feat/pricing-and-home-redesign`). Not deployed.
- The comment at the top of `compose.yml` (line 3) still says `mytlschallenge`. Left as is, since only the label was to change.
- `compose.yml` has no test service, so there was nothing to leave alone there.
- No subagents or qa-tester: two-file change.
