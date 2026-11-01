# 0013 — Harry's sales calls are booked through Cal.com

Date: 2026-11-01 · Status: accepted (Harry)

- **Decision:** the Bookfront agent and the website book Harry's free 15-minute calls through one Cal.com event, connected to Harry's Google Calendar. Retell has a Cal.com integration, so no code is needed.
- **Update 2026-11-01 (Harry):** calls are 15 minutes, not 30. Event: https://cal.com/harpreet-singh-qs7u6a/15min. Hours live only in Cal.com; the agent and the site never state them, so they can't disagree.
- **Why:** callers and site visitors share one set of open times, and Harry's other events block slots. A Google share link can't take bookings.
- **Website:** a plain link, not an embedded widget, so no third-party script or cookie change.
- **Scope:** Harry's own calls only. Customer shops keep ADR 0010: our `appointments` table is the source of truth.
- **Open:** how a customer's AI receptionist books into that shop's calendar (WEB-014). Settle this before relying on the "booking appointments" promise on the AI page.
- **Check:** the Retell connection on Cal.com's free plan isn't confirmed by either vendor's docs; test it first.
