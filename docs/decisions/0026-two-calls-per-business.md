# 0026 Two calls at once per business

Date: 2026-11-25 · Owner, Telegram: "Two calls at once." Replaces the default in ADR 0025.

- The cap is 2, from `AI_RECEPTIONIST.simultaneousCalls` in `lib/pricing.ts`. The third call still forwards to the shop phone, or holds when no phone is set.
- Migration `0010` sets `ai_lines.max_concurrent` default to 2. It does not change existing rows. Not applied in this run.
- `/pricing` says "2 calls at once" in English, French and Spanish. Retell drafts say 2 only if asked.
- Ten shops at 2 fill Retell's free 20. Videos that still show 5 were not re-rendered (WEB-069).
