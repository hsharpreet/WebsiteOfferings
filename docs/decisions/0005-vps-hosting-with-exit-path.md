# ADR 0005 - Host on the existing VPS with a planned exit

Status: accepted (2026-09-18)

**Context.** Harry owns an under-used Hostinger VPS (8 or 16 GB). Budget is tight before revenue.

**Decision.** Run the app as a Docker image under Coolify behind Cloudflare. Keep the image host-agnostic.

**Consequences.** Near-zero hosting cost at launch. Revisit at ~100 shops or the first serious outage; moving is a DNS change.
