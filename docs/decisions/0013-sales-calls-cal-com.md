# 0013 — Harry's sales calls are booked through Cal.com

Date: 2026-11-01 · Status: accepted (Harry)

- **Decision:** the Bookfront agent and the website book Harry's free 30-minute calls through one Cal.com event, connected to Harry's Google Calendar. Retell has a Cal.com integration, so no code is needed.
- **Hours (America/Edmonton):** Mon-Fri 5:00 and 5:30 PM; Sat every 30 minutes, 10 AM to 2 PM. 12 hours' notice, no buffer, 4 bookings a day at most if the free plan allows it.
- **Why:** callers and site visitors share one set of open times, and Harry's other events block slots. A Google share link can't take bookings.
- **Website:** a plain link, not an embedded widget, so no third-party script or cookie change.
- **Scope:** Harry's own calls only. Customer shops keep ADR 0010: our `appointments` table is the source of truth.
- **Open:** how a customer's AI receptionist books into that shop's calendar (WEB-014). Settle this before relying on the "booking appointments" promise on the AI page.
- **Check:** the Retell connection on Cal.com's free plan isn't confirmed by either vendor's docs; test it first.
