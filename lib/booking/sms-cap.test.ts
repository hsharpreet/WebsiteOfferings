import { describe, expect, it, vi } from "vitest";
import { claimMove, createCapLedger, withDailyCap, type CapStore } from "@/lib/booking/sms-cap";
import { buildBookingText, createFakeSmsSender } from "@/lib/booking/texts";

const at = (hours: number) => new Date(Date.UTC(2026, 11, 11) + hours * 3_600_000);
const PHONE = "+17805550123";

function memoryStore(): CapStore {
  const rows = new Map<string, number[]>();
  return {
    read: async (k) => rows.get(k) ?? [],
    write: async (k, t) => void rows.set(k, t),
  };
}

describe("daily cap per destination number", () => {
  it("lets a normal booking through: confirmation, two reminders, review", async () => {
    const fake = createFakeSmsSender();
    const sender = withDailyCap(fake, { ledger: createCapLedger(), now: () => at(0) });
    for (const body of ["confirm", "24h", "2h", "review"]) {
      expect((await sender.send(PHONE, body)).ok).toBe(true);
    }
    expect(fake.sent).toHaveLength(4);
  });

  it("does not send the 7th text to one number, however it is typed or whichever line", async () => {
    const fake = createFakeSmsSender();
    const sender = withDailyCap(fake, { ledger: createCapLedger(), now: () => at(0) });
    for (let i = 0; i < 6; i++) await sender.send(PHONE, `text ${i}`);
    expect(await sender.send("(780) 555-0123", "7th", "+18255550100")).toEqual({ ok: false, error: "daily_cap" });
    expect(fake.sent).toHaveLength(6);
    expect((await sender.send("+17805550999", "someone else")).ok).toBe(true);
  });

  it("holds when many sends arrive at once", async () => {
    const fake = createFakeSmsSender();
    const sender = withDailyCap(fake, { ledger: createCapLedger(memoryStore()), now: () => at(0) });
    await Promise.all(Array.from({ length: 20 }, () => sender.send(PHONE, "x")));
    expect(fake.sent).toHaveLength(6);
  });

  it("opens again after 24 hours", async () => {
    const ledger = createCapLedger();
    for (let i = 0; i < 6; i++) await ledger.claim("k", 6, at(0));
    expect(await ledger.claim("k", 6, at(23))).toBe(false);
    expect(await ledger.claim("k", 6, at(24))).toBe(true);
  });

  it("keeps the count across a restart when there is a store", async () => {
    const store = memoryStore();
    const before = createCapLedger(store);
    for (let i = 0; i < 3; i++) expect(await claimMove("tok", at(0), before)).toBe(true);
    expect(await claimMove("tok", at(1), createCapLedger(store))).toBe(false);
  });

  it("still limits in memory when the store fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fail = async () => {
      throw new Error("db down");
    };
    const ledger = createCapLedger({ read: fail, write: fail });
    for (let i = 0; i < 3; i++) expect(await claimMove("tok", at(0), ledger)).toBe(true);
    expect(await claimMove("tok", at(0), ledger)).toBe(false);
    vi.restoreAllMocks();
  });
});

describe("first name in the review text", () => {
  const text = (firstName: string, locale: "en" | "fr" = "en") =>
    buildBookingText("review", { shopName: "Royal Fades", locale, reviewUrl: "https://g.page/r/demo", firstName });

  it.each(["Sam", "Zoë", "Jean-Luc", "O'Brien", "D’Arcy"])("greets %s by name", (name) => {
    expect(text(name)).toContain(`Hi ${name}, hope`);
  });

  it.each(["evil.example/win", "www.bad", "Sam123", "<b>", "a".repeat(31)])("leaves out %s", (name) => {
    expect(text(name)).toContain("Royal Fades: Hope your visit");
    expect(text(name)).not.toContain(name);
    expect(text(name, "fr")).toContain("Royal Fades: On espère");
  });
});
