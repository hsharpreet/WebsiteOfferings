# ADR 0003 - Cache public pages at Cloudflare, never cache availability

Status: accepted (2026-09-18)

**Context.** Tenant pages change rarely; slots change constantly. One VPS must survive an ad-driven spike.

**Decision.** Tenant site HTML is cached at the edge and purged when the owner saves. /api/slots and /api/bookings send no-store.

**Consequences.** Sites stay up through short VPS outages. Need a reliable purge on save and cache keys that include hostname.
