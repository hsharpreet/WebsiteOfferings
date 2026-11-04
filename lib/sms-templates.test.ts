import { describe, expect, it } from "vitest";
import {
  BOOKFRONT_SMS_OPT_IN,
  bookingConfirmationSms,
  cancellationConfirmationSms,
  changeDoneSms,
  detailsNeededSms,
  goLiveSms,
  reminderDayBeforeSms,
  reminderMorningSms,
  requestReceivedSms,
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

const signup = { businessName: "Northline Barber Co.", url: "https://bookfront.ca/onboarding" };

describe("Bookfront's own sign-up texts", () => {
  it("every message starts with Bookfront, the registered sender", () => {
    const all = [requestReceivedSms(signup), detailsNeededSms(signup), goLiveSms(signup), changeDoneSms(signup)];
    for (const msg of all) expect(msg.startsWith("Bookfront: ")).toBe(true);
  });

  it("the first text carries the rates and opt-out line", () => {
    const msg = requestReceivedSms(signup);
    expect(msg).toContain("Northline Barber Co.");
    expect(msg).toContain("Msg & data rates may apply. Reply STOP to opt out, HELP for help.");
  });

  it("links are included when given", () => {
    expect(detailsNeededSms(signup)).toContain("https://bookfront.ca/onboarding");
    expect(goLiveSms({ businessName: "X" })).not.toContain("undefined");
  });

  it("the opt-in box names the business, number, frequency, rates, keywords and that it is optional", () => {
    expect(BOOKFRONT_SMS_OPT_IN).toContain("Bookfront (Tru Agentic AI Inc.)");
    expect(BOOKFRONT_SMS_OPT_IN).toContain("(855) 772-2650");
    expect(BOOKFRONT_SMS_OPT_IN).toContain("Msg frequency varies");
    expect(BOOKFRONT_SMS_OPT_IN).toContain("Reply STOP to opt out, HELP for help");
    expect(BOOKFRONT_SMS_OPT_IN).toContain("Optional");
  });
});

describe("a shop's booking texts", () => {
  it("every message starts with the shop's name, never Bookfront", () => {
    const all = [
      bookingConfirmationSms(base),
      reminderDayBeforeSms(base),
      reminderMorningSms(base),
      rescheduleConfirmationSms(base),
      cancellationConfirmationSms(base),
      reviewRequestSms({ shopName: "Royal Fades" }),
    ];
    for (const msg of all) {
      expect(msg.startsWith("Royal Fades: ")).toBe(true);
      expect(msg).not.toContain("Bookfront");
    }
  });

  it("confirmation names the service, person, time, a manage link and the opt-out line", () => {
    const msg = bookingConfirmationSms(base);
    expect(msg).toContain("Fresh fade with Sam");
    expect(msg).toContain("Tue Oct 27, 2:00 pm");
    expect(msg).toContain("https://bookfront.ca/b/abc");
    expect(msg).toContain("Msg & data rates may apply. Reply STOP to opt out, HELP for help.");
  });

  it("omits the person when no staff is given, and the manage line when no URL", () => {
    const msg = bookingConfirmationSms({ shopName: "Royal Fades", service: "Beard trim", whenText: "Wed 3 pm" });
    expect(msg).toContain("Your Beard trim is booked");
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
    expect(cancellationConfirmationSms(base)).toContain("Your Fresh fade on Tue Oct 27, 2:00 pm is cancelled");
  });

  it("review request includes the link when present", () => {
    expect(reviewRequestSms({ shopName: "Royal Fades", reviewUrl: "https://g.page/r/xyz" })).toContain("https://g.page/r/xyz");
    expect(reviewRequestSms({ shopName: "Royal Fades" })).toContain("helps us a lot.");
  });
});
