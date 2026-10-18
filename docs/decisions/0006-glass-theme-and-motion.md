# ADR 0006 - Glass theme first, scroll motion with the motion library

Status: accepted (2026-10-18)

**Context.** Harry asked for a modern glass look with animation when scrolling up and down. The template is the main sales tool.

**Decision.** Ship the "Shop window" glass theme first. Use `motion` (v14, the successor to framer-motion) for scroll-linked effects, so they reverse on scroll up. Animate only transform and opacity on panes; keep backdrop blur static for phone performance.

**Consequences.** Adds one client library (~40 KB gz). Every effect is disabled under prefers-reduced-motion. Other themes reuse the same components with new tokens.
