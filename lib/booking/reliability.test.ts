import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { alertIfNotOk, resetBookingAlerts } from "@/lib/booking/alerts";
import { inhouseBookingOff } from "@/lib/booking/kill-switch";
import { bookingOpen } from "@/lib/booking/open";
import { getDevBookingRepo, resetDevBookingRepo } from "@/lib/booking/save";
import { runBookingSelfTest, SELF_TEST_SHOP } from "@/lib/booking/self-test";
import { getSite } from "@/lib/site/get-site";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
  vi.stubEnv("BOOKING_SAVE_ENABLED", "true");
  vi.stubEnv("BOOKING_INHOUSE_OFF", "");
  resetDevBookingRepo();
  resetBookingAlerts();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("kill switch", () => {
  it("turns one shop or every shop off", () => {
    expect(inhouseBookingOff("royal-fades", {})).toBe(false);
    expect(inhouseBookingOff("royal-fades", { BOOKING_INHOUSE_OFF: "other, Royal-Fades" })).toBe(true);
    expect(inhouseBookingOff("second", { BOOKING_INHOUSE_OFF: "royal-fades" })).toBe(false);
    expect(inhouseBookingOff("second", { BOOKING_INHOUSE_OFF: "all" })).toBe(true);
  });

  it("stops saves, even on a test host", async () => {
    const site = (await getSite(SELF_TEST_SHOP))!;
    expect(bookingOpen(site, "localhost", {})).toBe(true);
    expect(bookingOpen(site, "localhost", { BOOKING_INHOUSE_OFF: SELF_TEST_SHOP })).toBe(false);
  });
});

describe("booking self-test", () => {
  it("is ok and writes nothing", async () => {
    const insert = vi.spyOn(getDevBookingRepo(), "insert");
    expect(await runBookingSelfTest()).toEqual({ booking: "ok", reason: "ok" });
    expect(insert).not.toHaveBeenCalled();
  });

  it("is ok, not a fault, when booking is switched off", async () => {
    vi.stubEnv("BOOKING_INHOUSE_OFF", "all");
    expect(await runBookingSelfTest()).toEqual({ booking: "ok", reason: "switched_off" });
  });

  it("still checks bookings when only the demo shop is off", async () => {
    vi.stubEnv("BOOKING_INHOUSE_OFF", SELF_TEST_SHOP);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(getDevBookingRepo(), "busyFor").mockRejectedValue(new Error("db down"));
    expect(await runBookingSelfTest()).toEqual({ booking: "down", reason: "bookings_read_failed" });
  });

  it("is down with a fixed code when the bookings read fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(getDevBookingRepo(), "busyFor").mockRejectedValue(new Error("secret detail"));
    expect(await runBookingSelfTest()).toEqual({ booking: "down", reason: "bookings_read_failed" });
  });
});

describe("booking alerts", () => {
  const bad = { booking: "down", reason: "timeout" } as const;

  it("is off by default", async () => {
    vi.stubEnv("BOOKING_ALERTS_ENABLED", "");
    const sender = vi.fn(async () => {});
    expect(await alertIfNotOk(bad, sender)).toBe(false);
    expect(sender).not.toHaveBeenCalled();
  });

  it("sends once an hour per reason and never for ok", async () => {
    vi.stubEnv("BOOKING_ALERTS_ENABLED", "1");
    const sender = vi.fn(async () => {});
    await alertIfNotOk({ booking: "ok", reason: "ok" }, sender, 0);
    await alertIfNotOk(bad, sender, 0);
    await alertIfNotOk(bad, sender, 59 * 60_000);
    await alertIfNotOk({ booking: "degraded", reason: "no_slots" }, sender, 60_000);
    await alertIfNotOk(bad, sender, 60 * 60_000);
    expect(sender).toHaveBeenCalledTimes(3);
  });

  it("tries again after a failed send", async () => {
    vi.stubEnv("BOOKING_ALERTS_ENABLED", "1");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const sender = vi.fn().mockRejectedValueOnce(new Error("no network")).mockResolvedValue(undefined);
    expect(await alertIfNotOk(bad, sender, 0)).toBe(false);
    expect(await alertIfNotOk(bad, sender, 1)).toBe(true);
  });
});
