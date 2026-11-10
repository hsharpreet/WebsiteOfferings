import { describe, expect, it } from "vitest";
import {
  BOOKFRONT_HELP_REPLY,
  BOOKFRONT_OPT_IN_CONFIRMATION,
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

const ONBOARDING = "https://bookfront.ca/onboarding";

describe("Bookfront's own sign-up texts", () => {
  it("match the samples registered with Twilio word for word (docs/19)", () => {
    expect(requestReceivedSms({ firstName: "Jordan" })).toBe(
      "Bookfront: Thanks Jordan, we received your website request. We'll email next steps within 1 business day. Msg & data rates may apply. Reply STOP to opt out, HELP for help.",
    );
    expect(detailsNeededSms({ url: ONBOARDING })).toBe(
      "Bookfront: To start building your website, please add your services and hours: https://bookfront.ca/onboarding. Reply STOP to opt out.",
    );
    expect(goLiveSms()).toBe(
      "Bookfront: Your Bookfront website is live! Questions? Email hello@bookfront.ca. Reply STOP to opt out.",
    );
  });

  it("every message starts with Bookfront and offers STOP", () => {
    const all = [
      requestReceivedSms({}),
      detailsNeededSms({ url: ONBOARDING }),
      goLiveSms(),
      changeDoneSms(),
      BOOKFRONT_OPT_IN_CONFIRMATION,
      BOOKFRONT_HELP_REPLY,
    ];
    for (const msg of all) {
      expect(msg.startsWith("Bookfront: ")).toBe(true);
      expect(msg).toContain("Reply STOP to opt out");
    }
  });

  it("works without a first name", () => {
    expect(requestReceivedSms({})).toContain("Bookfront: Thanks, we received");
  });

  it("the opt-in box is the exact registered wording", () => {
    expect(BOOKFRONT_SMS_OPT_IN).toBe(
      "Text me updates about my sign-up from Bookfront (Tru Agentic AI Inc.) at (855) 772-2650: request received, details still needed, and when my site goes live. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional, not needed to sign up.",
    );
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
