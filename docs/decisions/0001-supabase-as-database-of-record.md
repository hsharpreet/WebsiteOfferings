# ADR 0001 - Supabase is the database of record

Status: accepted (2026-09-18)

**Context.** The only server is one Hostinger VPS, a single point of failure. Harry already knows Supabase + RLS.

**Decision.** Postgres, auth and file storage live in Supabase. The VPS runs only the stateless Next.js container.

**Consequences.** VPS can be rebuilt from Git in under an hour. Adds a managed-service cost once past the free tier. Network hop between VPS and Supabase; choose the closest region.
