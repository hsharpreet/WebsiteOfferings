import { describe, expect, it } from "vitest";
import { purchaseFromAmounts } from "@/lib/meta-purchase";

const ID = "cs_test_abcdefghij";

describe("purchaseFromAmounts (WEB-078)", () => {
  it("returns dollars CAD and the session id for a paid session", () => {
    expect(purchaseFromAmounts({ id: ID, amountTotal: 102400, currency: "cad", paymentStatus: "paid" })).toEqual({
      eventId: ID,
      value: 1024,
    });
  });

  it("treats a missing currency as CAD and keeps a zero amount", () => {
    expect(purchaseFromAmounts({ id: ID, amountTotal: 0, currency: null, paymentStatus: "paid" })).toEqual({
      eventId: ID,
      value: 0,
    });
  });

  it("does not build a purchase when the session is unpaid, not CAD, or has no amount", () => {
    expect(purchaseFromAmounts({ id: ID, amountTotal: 100, currency: "cad", paymentStatus: "unpaid" })).toBeNull();
    expect(purchaseFromAmounts({ id: ID, amountTotal: 100, currency: "cad", paymentStatus: "complete" })).toBeNull();
    expect(purchaseFromAmounts({ id: ID, amountTotal: 100, currency: "usd", paymentStatus: "paid" })).toBeNull();
    expect(purchaseFromAmounts({ id: ID, amountTotal: null, currency: "cad", paymentStatus: "paid" })).toBeNull();
    expect(purchaseFromAmounts({ id: "not-a-session", amountTotal: 100, currency: "cad", paymentStatus: "paid" })).toBeNull();
  });

  it("does not put an email or a name in the result", () => {
    const hit = purchaseFromAmounts({ id: ID, amountTotal: 55000, currency: "cad", paymentStatus: "paid" });
    expect(hit && Object.keys(hit).sort()).toEqual(["eventId", "value"]);
  });
});
