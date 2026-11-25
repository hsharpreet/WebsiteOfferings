import { describe, expect, it } from "vitest";
import {
  bookedText,
  cancelledText,
  confirmedText,
  rescheduledText,
  dueReminder,
  firstNameOf,
  previewText,
  reminderPlan,
  reminderText,
  whenText,
  type ReminderInput,
} from "@/lib/demo-shop/reminders";
import { displayPhone, normalisePhone } from "@/lib/sms";

const start = new Date("2026-11-30T23:00:00Z"); // Mon Nov 30, 5:00 PM Alberta (UTC-6)
const daysBefore = (n: number, extraMs = 0) => new Date(start.getTime() - n * 86_400_000 + extraMs);
const booking = (over: Partial<ReminderInput> = {}): ReminderInput => ({
  startsAt: start,
  createdAt: daysBefore(14),
  status: "booked",
  smsConsent: true,
  remindersSent: [],
  ...over,
});

describe("dueReminder", () => {
  it("sends nothing before the first reminder moment", () => {
    expect(dueReminder(booking(), daysBefore(8))).toEqual({ send: null, mark: [] });
  });

  it("sends each reminder at its moment, once", () => {
    expect(dueReminder(booking(), daysBefore(7, 60_000))).toEqual({ send: "7d", mark: ["7d"] });
    expect(dueReminder(booking({ remindersSent: ["7d"] }), daysBefore(7, 120_000))).toEqual({ send: null, mark: [] });
    expect(dueReminder(booking({ remindersSent: ["7d"] }), daysBefore(3, 1))).toEqual({ send: "3d", mark: ["3d"] });
    expect(dueReminder(booking({ remindersSent: ["7d", "3d"] }), daysBefore(1, 1))).toEqual({ send: "1d", mark: ["1d"] });
  });

  it("stops after a cancellation, and never texts without consent", () => {
    expect(dueReminder(booking({ status: "cancelled" }), daysBefore(1, 1)).send).toBeNull();
    expect(dueReminder(booking({ smsConsent: false }), daysBefore(1, 1)).send).toBeNull();
  });

  it("keeps reminding a confirmed booking", () => {
    expect(dueReminder(booking({ status: "confirmed", remindersSent: ["7d", "3d"] }), daysBefore(1, 1)).send).toBe("1d");
  });

  it("skips reminders whose moment had passed when the booking was made", () => {
    const lateBooking = booking({ createdAt: daysBefore(2) });
    // 7d and 3d are in the past: marked, not sent.
    expect(dueReminder(lateBooking, daysBefore(2, 60_000))).toEqual({ send: null, mark: ["7d", "3d"] });
    expect(dueReminder({ ...lateBooking, remindersSent: ["7d", "3d"] }, daysBefore(1, 1))).toEqual({ send: "1d", mark: ["1d"] });
  });

  it("does not send a 1-day reminder for a booking made under a day ahead", () => {
    const sameDay = booking({ createdAt: daysBefore(0, -3 * 3_600_000) });
    expect(dueReminder(sameDay, daysBefore(0, -2 * 3_600_000))).toEqual({ send: null, mark: ["7d", "3d", "1d"] });
  });

  it("after an outage sends only the nearest reminder", () => {
    expect(dueReminder(booking(), daysBefore(1, 1))).toEqual({ send: "1d", mark: ["7d", "3d", "1d"] });
  });

  it("sends nothing once the call has started", () => {
    expect(dueReminder(booking(), new Date(start.getTime() + 1))).toEqual({ send: null, mark: [] });
  });
});

describe("reminderPlan", () => {
  it("lists only the reminders the booking will actually get", () => {
    expect(reminderPlan(start, daysBefore(14)).map((r) => r.kind)).toEqual(["7d", "3d", "1d"]);
    expect(reminderPlan(start, daysBefore(2)).map((r) => r.kind)).toEqual(["1d"]);
    expect(reminderPlan(start, daysBefore(0, -3_600_000))).toEqual([]);
  });
});

describe("texts", () => {
  const c = { firstName: "Sam", when: whenText(start), url: "bookfront.ca/b/x7k2p", confirmed: false };

  it("formats the time in Alberta time (UTC-6 all year)", () => {
    expect(whenText(start)).toBe("Mon, Nov 30 at 5:00 PM");
    expect(whenText(new Date("2027-07-10T16:30:00Z"))).toBe("Sat, Jul 10 at 10:30 AM");
  });

  it("every text starts with Bookfront and the business name, and ends with the STOP line", () => {
    const all = [bookedText(c), confirmedText(c), rescheduledText(c), reminderText("7d", c), reminderText("3d", c), reminderText("1d", c), cancelledText(c), previewText("1d", c)];
    for (const t of all) {
      expect(t.startsWith("Bookfront: Bookfront Demo Shop.")).toBe(true);
      expect(t.endsWith("Reply STOP to opt out.")).toBe(true);
    }
  });

  it("the booking text matches the owner's format", () => {
    expect(bookedText({ ...c, firstName: "Marcus", when: "Tue, Nov 24 at 9:00 AM" })).toBe(
      "Bookfront: Bookfront Demo Shop. Hi Marcus, your booking is confirmed for Tue, Nov 24 at 9:00 AM. Confirm or change: bookfront.ca/b/x7k2p Reply STOP to opt out.",
    );
  });

  it("asks to confirm until the person has, then offers change or cancel", () => {
    expect(reminderText("3d", c)).toContain("Confirm or change");
    expect(reminderText("1d", { ...c, confirmed: true })).toContain("Change or cancel");
    expect(reminderText("1d", { ...c, confirmed: true })).not.toContain("Confirm or change");
  });

  it("uses a short link, not the long manage link", () => {
    for (const t of [bookedText(c), rescheduledText(c), reminderText("1d", c)]) expect(t).toContain("bookfront.ca/b/x7k2p");
  });

  it("stays within two text segments", () => {
    for (const t of [bookedText(c), confirmedText(c), rescheduledText(c), cancelledText(c), reminderText("7d", c), reminderText("3d", c), reminderText("1d", c), previewText("3d", c)]) {
      expect(t.length).toBeLessThanOrEqual(306);
    }
  });

  it("uses the first name only", () => {
    expect(firstNameOf("  Sam   Lee ")).toBe("Sam");
  });

  it("the 30-minute confirmation matches the owner's sentence", () => {
    expect(bookedText({ ...c, firstName: "Marcus", when: "Tue, Nov 24 at 9:00 AM", type: "appt_30" })).toBe(
      "Bookfront: Bookfront Demo Shop. Hi Marcus, your 30-min appointment is confirmed for Tue, Nov 24 at 9:00 AM. Confirm or change: bookfront.ca/b/x7k2p Reply STOP to opt out.",
    );
  });

  it("keeps the 15-minute wording in English even if a locale is passed", () => {
    expect(bookedText({ ...c, type: "call_15", locale: "fr" })).toBe(bookedText(c));
    expect(bookedText({ ...c, locale: "es" })).toContain("your booking is confirmed");
  });

  it("writes the 30-minute texts in French and Spanish, still with STOP and the short link", () => {
    for (const locale of ["fr", "es"] as const) {
      const sample = { ...c, type: "appt_30" as const, locale };
      const all = [bookedText(sample), confirmedText(sample), rescheduledText(sample), reminderText("1d", sample), cancelledText(sample)];
      for (const t of all) {
        expect(t.startsWith("Bookfront: Bookfront Demo Shop.")).toBe(true);
        expect(t.endsWith("Reply STOP to opt out.")).toBe(true);
        expect(t.length).toBeLessThanOrEqual(306);
      }
      for (const t of [bookedText(sample), rescheduledText(sample), reminderText("1d", sample)]) {
        expect(t).toContain("bookfront.ca/b/x7k2p");
      }
      expect(bookedText(sample)).toContain(locale === "fr" ? "rendez-vous de 30 min" : "cita de 30 min");
    }
  });
});

describe("normalisePhone", () => {
  it("accepts Canadian and US numbers in common formats", () => {
    expect(normalisePhone("(403) 555-0199")).toBe("+14035550199");
    expect(normalisePhone("+1 780.222.3344")).toBe("+17802223344");
    expect(normalisePhone("17802223344")).toBe("+17802223344");
    expect(displayPhone("+17802223344")).toBe("(780) 222-3344");
  });

  it("rejects international, premium and malformed numbers", () => {
    expect(normalisePhone("+44 20 7946 0958")).toBeNull();
    expect(normalisePhone("900 555 1234")).toBeNull();
    expect(normalisePhone("123 456 7890")).toBeNull();
    expect(normalisePhone("403 055 0199")).toBeNull();
    expect(normalisePhone("")).toBeNull();
  });
});
