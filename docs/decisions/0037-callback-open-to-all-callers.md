# 0037: Call-back open to every caller who hangs up fast (855 line)

Date: 2026-12-24. Decided by the owner (HQ dashboard, card C-02).

- `CALLBACK_OPEN=1` (off by default) rings any North American caller who hangs up within 15 s.
- Limits: 1 per number and 20 in total per 24 h; calling hours unchanged; no toll-free or own numbers.
- Replaces the earlier "lawyer before any other number" condition. The owner accepts the CRTC risk
  and expects few call-backs; no legal review has been done.
- Undo: unset `CALLBACK_OPEN` (allow list only) or `CALLBACK_DEMO_ENABLED` (all off).
