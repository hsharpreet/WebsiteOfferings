import { describe, expect, it } from "vitest";
import {
  bookingConfirmationSms,
  cancellationConfirmationSms,
  reminderDayBeforeSms,
  reminderMorningSms,
  rescheduleConfirmationSms,
  reviewRequestSms,
  type BookingSms,
} from "@/lib/sms-templates";

const base: BookingSms = {
  shopName: "Royal Fades",
  service: "Fresh fade",
  whenText: "Tue Oct 27, 2:00 pm",
  staffName: "Sam",
  manageUrl: "https://bookfront.ca/b/abc",
};

describe("booking SMS templates", () => {
  it("every message identifies Bookfront as the sender (carrier requirement)", () => {
    const all = [
      bookingConfirmationSms(base),
      reminderDayBeforeSms(base),
      reminderMorningSms(base),
      rescheduleConfirmationSms(base),
      cancellationConfirmationSms(base),
      reviewRequestSms({ shopName: "Royal Fades" }),
    ];
    for (const msg of all) expect(msg.startsWith("Bookfront: ")).toBe(true);
  });

  it("confirmation names the service, person, shop, time, a manage link and the opt-out line", () => {
    const msg = bookingConfirmationSms(base);
    expect(msg).toContain("Fresh fade with Sam");
    expect(msg).toContain("Royal Fades");
    expect(msg).toContain("Tue Oct 27, 2:00 pm");
    expect(msg).toContain("https://bookfront.ca/b/abc");
    expect(msg).toContain("Msg & data rates may apply. Reply STOP to opt out, HELP for help.");
  });

  it("omits the person when no staff is given, and the manage line when no URL", () => {
    const msg = bookingConfirmationSms({ shopName: "Royal Fades", service: "Beard trim", whenText: "Wed 3 pm" });
    expect(msg).toContain("Beard trim at Royal Fades");
    expect(msg).not.toContain(" with ");
    expect(msg).not.toContain("Manage or cancel");
  });

  it("day-before reminder says tomorrow", () => {
    expect(reminderDayBeforeSms(base)).toContain("tomorrow");
  });

  it("morning reminder says today", () => {
    expect(reminderMorningSms(base)).toContain("today");
  });

  it("reschedule shows the new time", () => {
    expect(rescheduleConfirmationSms(base)).toContain("has moved to Tue Oct 27, 2:00 pm");
  });

  it("cancellation confirms the cancel", () => {
    expect(cancellationConfirmationSms(base)).toContain("Your Fresh fade at Royal Fades on Tue Oct 27, 2:00 pm is cancelled");
  });

  it("review request includes the link when present", () => {
    expect(reviewRequestSms({ shopName: "Royal Fades", reviewUrl: "https://g.page/r/xyz" })).toContain("https://g.page/r/xyz");
    expect(reviewRequestSms({ shopName: "Royal Fades" })).toContain("helps them a lot.");
  });
});
