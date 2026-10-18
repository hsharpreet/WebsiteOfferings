# ADR 0004 - Build the booking engine in-house

Status: accepted (2026-09-18)

**Context.** Open-source schedulers exist but carry licence limits on commercial embedding and far more surface than we need.

**Decision.** Build a small engine: pure slot function, six tables, GiST exclusion constraint as the final double-booking guard.

**Consequences.** Full control and one API for web, walk-in and voice. We own correctness, so week 5 invests in ~200 tests.
