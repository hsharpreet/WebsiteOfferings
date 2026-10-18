# ADR 0002 - Tenant isolation enforced with Postgres RLS

Status: accepted (2026-09-18)

**Context.** Multi-tenant app holding each shop's client list. App-only checks fail silently when one query forgets a filter.

**Decision.** Every tenant-owned table has tenant_id and RLS policies via tenant_members. Public access only through safe server functions. Service role limited to the call sites listed in docs/04.

**Consequences.** Every new table needs a policy and an RLS test. Slightly more work per table; far smaller blast radius for bugs.
