import { describe, expect, it } from "vitest";
import { whenText } from "@/lib/demo-shop/reminders";
import { buildCustomerEmail, buildIcs } from "@/lib/demo-shop/customer-email";

// The time text comes from whenText (Alberta zone), so tests compare against it, not a hard-coded clock.
const base = { name: "Sam Tester", startsAt: "2026-12-01T17:15:00Z", type: "appt_30" as const, manageUrl: "https://bookfront.ca/d/abc" };

describe("customer email", () => {
  it("English booking has the Alberta time, type and manage link", () => {
    const m = buildCustomerEmail({ ...base, kind: "booked", locale: "en" });
    expect(m.text).toContain("Hi Sam,");
    expect(m.text).toContain(whenText(new Date(base.startsAt)));
    expect(m.text).toContain("30-minute appointment");
    expect(m.text).toContain("https://bookfront.ca/d/abc");
    expect(m.subject).toContain("Bookfront Demo Shop");
  });

  it("French and Spanish bodies", () => {
    const fr = buildCustomerEmail({ ...base, kind: "booked", locale: "fr" });
    expect(fr.text).toContain("Bonjour Sam");
    expect(fr.text).toContain("Rendez-vous de 30 minutes");
    const es = buildCustomerEmail({ ...base, kind: "rescheduled", locale: "es" });
    expect(es.text).toContain("Hola Sam");
    expect(es.text).toContain("Cita de 30 minutos");
    expect(es.subject).toContain("Movida");
  });

  it("cancel says so and points to booking again", () => {
    const m = buildCustomerEmail({ ...base, kind: "cancelled", locale: "en", manageUrl: "https://bookfront.ca/demo-shop" });
    expect(m.text).toContain("cancelled");
    expect(m.text).toContain("https://bookfront.ca/demo-shop");
  });

  it("ics has start, end and the link; 15-minute call is 15 minutes", () => {
    const ics = buildIcs({ uid: "tok", startsAt: base.startsAt, type: "call_15", locale: "en", manageUrl: base.manageUrl });
    expect(ics).toContain("DTSTART:20261201T171500Z");
    expect(ics).toContain("DTEND:20261201T173000Z");
    expect(ics).toContain("UID:tok@bookfront.ca");
    expect(ics).toContain("https://bookfront.ca/d/abc");
  });
});
