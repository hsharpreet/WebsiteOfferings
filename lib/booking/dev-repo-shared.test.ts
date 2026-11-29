import { afterEach, describe, expect, it, vi } from "vitest";

describe("shared dev stores survive separate module graphs", () => {
  afterEach(async () => {
    const { resetDevBookingRepo } = await import("@/lib/booking/save");
    const { resetDevSmsStore } = await import("@/lib/booking/texts");
    resetDevBookingRepo();
    resetDevSmsStore();
  });

  it("getDevBookingRepo returns the same repo after vi.resetModules()", async () => {
    const a = await import("@/lib/booking/save");
    const repoA = a.getDevBookingRepo();
    vi.resetModules();
    const b = await import("@/lib/booking/save");
    expect(b).not.toBe(a);
    expect(b.getDevBookingRepo()).toBe(repoA);
  });

  it("resetDevBookingRepo clears the global so a new repo is created", async () => {
    const { getDevBookingRepo, resetDevBookingRepo } = await import("@/lib/booking/save");
    const first = getDevBookingRepo();
    resetDevBookingRepo();
    expect(getDevBookingRepo()).not.toBe(first);
  });

  it("getDevSmsStore returns the same store after vi.resetModules()", async () => {
    const a = await import("@/lib/booking/texts");
    const storeA = a.getDevSmsStore();
    vi.resetModules();
    const b = await import("@/lib/booking/texts");
    expect(b.getDevSmsStore()).toBe(storeA);
  });
});
