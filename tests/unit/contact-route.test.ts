import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/** WEB-045: the Contact us route validates, blocks spam and emails us. The email helper is mocked. */
type Sent = { to: string[]; subject: string; text: string; replyTo?: string };
const mocks = vi.hoisted(() => ({ sendEmail: vi.fn<(email: Sent) => Promise<boolean>>(async () => true) }));
vi.mock("@/lib/email", () => ({ sendEmail: mocks.sendEmail, notifyRecipients: () => ["hello@bookfront.ca"] }));

import { POST } from "@/app/api/contact/route";

let ip = 0;
const call = (body: unknown, fixedIp?: string) =>
  POST(new NextRequest("http://localhost/api/contact", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { "content-type": "application/json", "cf-connecting-ip": fixedIp ?? `198.51.100.${++ip % 250}` },
  }));

const good = { name: "Sam", reach: "sam@example.com", topic: "A new website", message: "Hello there", website: "" };

beforeEach(() => {
  mocks.sendEmail.mockReset();
  mocks.sendEmail.mockResolvedValue(true);
});

describe("POST /api/contact", () => {
  it("emails the message to us with the visitor as reply-to", async () => {
    const res = await call(good);
    expect(res.status).toBe(200);
    expect(mocks.sendEmail).toHaveBeenCalledTimes(1);
    const sent = mocks.sendEmail.mock.calls[0][0];
    expect(sent.to).toEqual(["hello@bookfront.ca"]);
    expect(sent.subject).toContain("Sam");
    expect(sent.text).toContain("Hello there");
    expect(sent.replyTo).toBe("sam@example.com");
  });

  it("does not use a phone number as reply-to", async () => {
    await call({ ...good, reach: "403-555-0123" });
    expect(mocks.sendEmail.mock.calls[0][0].replyTo).toBeUndefined();
  });

  it("rejects a missing name or message", async () => {
    expect((await call({ ...good, name: " " })).status).toBe(400);
    expect((await call({ ...good, message: "" })).status).toBe(400);
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("rejects bad JSON", async () => {
    expect((await call("{nope")).status).toBe(400);
  });

  it("pretends success but sends nothing when the honeypot is filled", async () => {
    const res = await call({ ...good, website: "http://spam.example" });
    expect(res.status).toBe(200);
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });

  it("returns 502 when the email could not be sent", async () => {
    mocks.sendEmail.mockResolvedValue(false);
    expect((await call(good)).status).toBe(502);
  });

  it("rate limits one address", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) statuses.push((await call(good, "192.0.2.77")).status);
    expect(statuses.slice(0, 5).every((s) => s === 200)).toBe(true);
    expect(statuses[5]).toBe(429);
  });
});
