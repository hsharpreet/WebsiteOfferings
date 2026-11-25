import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// after() only works inside a request; here it just runs the work, like the fallback does.
vi.mock("next/server", () => ({ after: (fn: () => unknown) => void fn() }));

const sends = vi.hoisted(() => ({ sms: vi.fn(), email: vi.fn() }));
const inserted = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));

vi.mock("@/lib/db", () => ({
  dbCount: vi.fn(async () => 0),
  dbSelect: vi.fn(async () => []),
  dbUpdate: vi.fn(async () => []),
  dbInsert: vi.fn(async (table: string, row: Record<string, unknown>) => {
    if (table === "demo_bookings") return { id: "b1", token: "a".repeat(20), status: "pending", reminders_sent: [], previews_sent: 0, created_at: new Date().toISOString(), ...row };
    inserted.rows.push(row);
    return row;
  }),
}));
vi.mock("@/lib/demo-shop/calcom", () => ({
  calSlots: vi.fn(async () => null),
  calBook: vi.fn(),
  calCancel: vi.fn(),
  calReschedule: vi.fn(),
}));
vi.mock("@/lib/email", () => ({ sendEmail: sends.email, notifyRecipients: () => ["owner@example.com"] }));
vi.mock("@/lib/short-links", () => ({
  createShortLink: vi.fn(async () => "abc123"),
  extendShortLink: vi.fn(),
  shortDisplay: (c: string) => `bookfront.ca/b/${c}`,
}));
vi.mock("@/lib/sms", async () => {
  const actual = await vi.importActual<typeof import("@/lib/sms")>("@/lib/sms");
  return { ...actual, sendDemoSms: sends.sms };
});

import { createBooking, openSlots } from "@/lib/demo-shop/service";

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("createBooking speed", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T15:00:00Z"));
    inserted.rows.length = 0;
    sends.sms.mockReset();
    sends.email.mockReset();
  });
  afterEach(() => vi.useRealTimers());

  async function firstSlot() {
    const { slots } = await openSlots(new Date(), "appt_30");
    return slots[0];
  }
  const input = (startIso: string) => ({
    name: "Sam Tester",
    phone: "+14035550123",
    email: "sam@example.com",
    smsConsent: true,
    startIso,
    appointmentType: "appt_30" as const,
    locale: "en" as const,
  });

  it("returns before a slow text and email finish, then still sends both", async () => {
    let finishSms!: (v: { ok: boolean }) => void;
    sends.sms.mockReturnValue(new Promise((res) => (finishSms = res)));
    let finishEmail!: (v: boolean) => void;
    sends.email.mockReturnValue(new Promise((res) => (finishEmail = res)));

    const result = await createBooking(input(await firstSlot()));
    expect("booking" in result).toBe(true);
    if ("booking" in result) expect(result.texted).toBe(true);
    expect(inserted.rows).toHaveLength(0); // text not logged yet: still in flight

    finishSms({ ok: true });
    finishEmail(true);
    await flush();
    await flush();
    expect(sends.sms).toHaveBeenCalledTimes(1);
    expect(sends.email).toHaveBeenCalledTimes(1);
  });

  it("a text or email failure never undoes the booking", async () => {
    sends.sms.mockRejectedValue(new Error("voip down"));
    sends.email.mockRejectedValue(new Error("resend down"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const result = await createBooking(input(await firstSlot()));
    await flush();
    await flush();
    expect("booking" in result).toBe(true);
    spy.mockRestore();
  });

  it("does not text someone who did not agree", async () => {
    sends.email.mockResolvedValue(true);
    const result = await createBooking({ ...input(await firstSlot()), smsConsent: false });
    await flush();
    expect("booking" in result && result.texted).toBe(false);
    expect(sends.sms).not.toHaveBeenCalled();
  });
});
