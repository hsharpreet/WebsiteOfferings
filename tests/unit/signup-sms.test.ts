import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** WEB-012: sign-up thank-you text, request number, inbound Twilio webhook. No network. */
const mocks = vi.hoisted(() => ({
  sendEmail: vi.fn(async () => true),
  dbSelect: vi.fn(async () => [] as unknown[]),
  dbInsert: vi.fn(async () => ({})),
}));
vi.mock("@/lib/email", () => ({ sendEmail: mocks.sendEmail, notifyRecipients: () => ["harry@example.com"] }));
vi.mock("@/lib/db", () => ({ dbSelect: mocks.dbSelect, dbInsert: mocks.dbInsert, isDbConfigured: () => true }));

import { requestNumber, sendSignupThankYou, signupThankYouSms, smsLanguage } from "@/lib/signup-sms";
import { buildSignupRecord, type PaidSession } from "@/lib/signup-notify";
import { keywordOf, twilioSignature } from "@/lib/twilio-inbound";
import { POST } from "@/app/api/sms/twilio/route";

const paid = (opt: string): PaidSession => ({
  id: "cs_test_a1B2c3XyZ789",
  created: 1_763_000_000,
  livemode: false,
  amount_total: 50000,
  currency: "cad",
  customer_details: { email: "o@example.com" },
  metadata: { business_name: "Northline", owner_name: "Sam Lee", phone: "(403) 555-0142", sms_opt_in: opt },
});

describe("sign-up thank-you text", () => {
  it("request number is short and stable", () => {
    expect(requestNumber("cs_test_a1B2c3XyZ789")).toBe("BF-XYZ789");
    expect(requestNumber("cs_test_a1B2c3XyZ789")).toBe(requestNumber("cs_test_a1B2c3XyZ789"));
  });

  it("opt-in yes: one text, to the E.164 number, with the number in it", async () => {
    const send = vi.fn(async (...args: [string, string]) => ({ ok: args.length > 0, sid: "SM1" }));
    expect(await sendSignupThankYou(buildSignupRecord(paid("yes")), send)).toBe("sent");
    expect(send).toHaveBeenCalledOnce();
    const [to, body] = send.mock.calls[0];
    expect(to).toBe("+14035550142");
    expect(body).toContain("#BF-XYZ789");
    expect(body).toContain("STOP");
  });

  it("opt-in no: nothing is sent", async () => {
    const send = vi.fn(async (...args: [string, string]) => ({ ok: args.length > 0 }));
    expect(await sendSignupThankYou(buildSignupRecord(paid("no")), send)).toBe("skipped");
    expect(send).not.toHaveBeenCalled();
  });

  it("a Twilio failure or crash never throws", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendSignupThankYou(buildSignupRecord(paid("yes")), async () => ({ ok: false, error: "21610" }))).toBe("failed");
    expect(
      await sendSignupThankYou(buildSignupRecord(paid("yes")), async () => {
        throw new Error("boom");
      }),
    ).toBe("failed");
    err.mockRestore();
  });

  it("speaks the customer's language (EN/FR/ES)", () => {
    expect(smsLanguage("French,English")).toBe("fr");
    expect(smsLanguage("Spanish")).toBe("es");
    expect(smsLanguage("")).toBe("en");
    expect(signupThankYouSms("BF-1", "fr")).toContain("Merci");
    expect(signupThankYouSms("BF-1", "es")).toContain("Gracias");
    expect(signupThankYouSms("BF-1", "en")).toContain("Thanks for signing up");
  });
});

describe("inbound Twilio webhook", () => {
  const url = "https://bookfront.ca/api/sms/twilio";
  const send = (params: Record<string, string>, sig?: string) =>
    POST(
      new NextRequest(url, {
        method: "POST",
        body: new URLSearchParams(params).toString(),
        headers: { "content-type": "application/x-www-form-urlencoded", "x-twilio-signature": sig ?? twilioSignature("tok", url, params) },
      }),
    );

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.TWILIO_AUTH_TOKEN = "tok";
    delete process.env.TWILIO_INBOUND_URL;
    delete process.env.TWILIO_REPLY_KEYWORDS;
    delete process.env.NEXT_PUBLIC_APP_URL;
    mocks.sendEmail.mockResolvedValue(true);
    mocks.dbSelect.mockResolvedValue([
      { stripe_session: "cs_test_a1B2c3XyZ789", email: "o@example.com", business_name: "Northline", record: { phone: "(403) 555-0142", owner_name: "Sam Lee" } },
    ]);
  });

  it("rejects a bad signature", async () => {
    expect((await send({ From: "+14035550142", Body: "hi" }, "nope")).status).toBe(403);
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("another reply is emailed to the owner, reply-to the customer, and logged to sms_log", async () => {
    const res = await send({ From: "+14035550142", Body: "Please use blue", MessageSid: "SM_IN_1" });
    expect(res.status).toBe(200);
    expect(mocks.sendEmail).toHaveBeenCalledOnce();
    const mail = (mocks.sendEmail.mock.calls[0] as unknown as [{ subject: string; text: string; replyTo?: string }])[0];
    expect(mail.subject).toContain("Text reply from Sam Lee (#BF-XYZ789)");
    expect(mail.text).toContain("Please use blue");
    expect(mail.replyTo).toBe("o@example.com");
    expect(mocks.dbInsert).toHaveBeenCalledWith(
      "sms_log",
      expect.objectContaining({ kind: "inbound_reply", to_phone: "+14035550142", body: "Please use blue", provider: "twilio", twilio_sid: "SM_IN_1", ok: true }),
    );
  });

  it("an unknown number is still emailed", async () => {
    mocks.dbSelect.mockResolvedValue([]);
    await send({ From: "+14035559999", Body: "hello" });
    expect(mocks.sendEmail).toHaveBeenCalledOnce();
  });

  it("STOP and START: no email, no reply (Twilio answers them)", async () => {
    for (const Body of ["STOP", "start"]) {
      const res = await send({ From: "+14035550142", Body });
      expect(await res.text()).not.toContain("<Message>");
    }
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("HELP: owner is told, no double reply unless we own the keywords", async () => {
    let res = await send({ From: "+14035550142", Body: "HELP" });
    expect(await res.text()).not.toContain("<Message>");
    expect(mocks.sendEmail).toHaveBeenCalledOnce();
    process.env.TWILIO_REPLY_KEYWORDS = "1";
    res = await send({ From: "+14035550142", Body: "help" });
    expect(await res.text()).toContain("<Message>Bookfront: For help");
  });

  it("keyword matching", () => {
    expect(keywordOf(" Stop ")).toBe("stop");
    expect(keywordOf("stop texting me about blue")).toBeNull();
  });
});
