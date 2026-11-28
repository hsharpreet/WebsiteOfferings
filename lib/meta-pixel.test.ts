import { describe, expect, it } from "vitest";
import { isEmbedPath } from "@/lib/embed-path";
import {
  DEFAULT_PIXEL_ID,
  resolvePixelId,
  PIXEL_SCRIPT,
  bootCalls,
  eventsForPath,
  fbqArgs,
  initiateCheckoutEvent,
  leadEvent,
  pixelScriptUrl,
  purchaseEvent,
  readPixelId,
  sanitizeParams,
} from "@/lib/meta-pixel";

const ID = "123456789012345";
const HOST = "bookfront.ca";

describe("pixel load gate (WEB-078)", () => {
  it("does not load with no id", () => {
    expect(readPixelId(undefined)).toBe("");
    expect(readPixelId("")).toBe("");
    expect(readPixelId("  ")).toBe("");
    expect(pixelScriptUrl({ pixelId: "", marketing: true, hostname: HOST })).toBeNull();
    expect(pixelScriptUrl({ pixelId: undefined, marketing: true, hostname: HOST })).toBeNull();
  });

  it("does not load a non-numeric id", () => {
    expect(readPixelId("G-EPWLW6BHQG")).toBe("");
    expect(readPixelId(`${ID}";alert(1)`)).toBe("");
    expect(pixelScriptUrl({ pixelId: "not-a-pixel", marketing: true, hostname: HOST })).toBeNull();
  });

  it("does not load without marketing consent, including analytics-only and essential-only", () => {
    expect(pixelScriptUrl({ pixelId: ID, marketing: false, hostname: HOST })).toBeNull();
    expect(pixelScriptUrl({ pixelId: ID, marketing: undefined, hostname: HOST })).toBeNull();
  });

  it("does not load off the live host", () => {
    expect(pixelScriptUrl({ pixelId: ID, marketing: true, hostname: "localhost" })).toBeNull();
    expect(pixelScriptUrl({ pixelId: ID, marketing: true, hostname: "bookfront-test.truagenticai.com" })).toBeNull();
  });

  it("loads on bookfront.ca when marketing is accepted and the id is set", () => {
    expect(pixelScriptUrl({ pixelId: ID, marketing: true, hostname: HOST })).toBe(PIXEL_SCRIPT);
    expect(pixelScriptUrl({ pixelId: ` ${ID} `, marketing: true, hostname: "www.bookfront.ca" })).toBe(PIXEL_SCRIPT);
  });

  it("boots with automatic config off and no user data on init", () => {
    expect(bootCalls(ID)).toEqual([
      ["set", "autoConfig", false, ID],
      ["init", ID],
    ]);
    expect(bootCalls("")).toEqual([]);
    expect(bootCalls(ID)[1]).toHaveLength(2);
  });
});

describe("default pixel id (r58)", () => {
  it("uses the default when env is empty or invalid, and lets a valid env override", () => {
    expect(resolvePixelId(undefined)).toBe(DEFAULT_PIXEL_ID);
    expect(resolvePixelId("")).toBe(DEFAULT_PIXEL_ID);
    expect(resolvePixelId("G-EPWLW6BHQG")).toBe(DEFAULT_PIXEL_ID);
    expect(resolvePixelId(ID)).toBe(ID);
    expect(DEFAULT_PIXEL_ID).toBe("1888380088828762");
  });

  it("the default id loads only with consent on bookfront hosts", () => {
    expect(pixelScriptUrl({ pixelId: DEFAULT_PIXEL_ID, marketing: true, hostname: HOST })).toBe(PIXEL_SCRIPT);
    expect(pixelScriptUrl({ pixelId: DEFAULT_PIXEL_ID, marketing: false, hostname: HOST })).toBeNull();
    expect(pixelScriptUrl({ pixelId: DEFAULT_PIXEL_ID, marketing: true, hostname: "bookfront-test.truagenticai.com" })).toBeNull();
    expect(pixelScriptUrl({ pixelId: DEFAULT_PIXEL_ID, marketing: true, hostname: "example.com" })).toBeNull();
  });

  it("never runs on /book/* pages", () => {
    expect(isEmbedPath("/book/some-shop")).toBe(true);
    expect(isEmbedPath("/book")).toBe(true);
    expect(isEmbedPath("/pricing")).toBe(false);
  });
});

describe("pixel events (WEB-078)", () => {
  it("fires PageView on every page and ViewContent only on /pricing", () => {
    expect(eventsForPath("/").map((e) => e.name)).toEqual(["PageView"]);
    expect(eventsForPath("/request").map((e) => e.name)).toEqual(["PageView"]);
    expect(eventsForPath("/pricing").map((e) => e.name)).toEqual(["PageView", "ViewContent"]);
    expect(eventsForPath("/pricing").find((e) => e.name === "ViewContent")?.params).toEqual({ content_name: "pricing" });
    expect(eventsForPath("/pricing/extra").map((e) => e.name)).toEqual(["PageView"]);
  });

  it("fires Lead when step 1 of /request is submitted", () => {
    expect(leadEvent()).toEqual({ name: "Lead" });
    expect(fbqArgs(leadEvent())).toEqual(["track", "Lead"]);
  });

  it("fires InitiateCheckout with CAD value when they go to Stripe", () => {
    expect(initiateCheckoutEvent(550)).toEqual({
      name: "InitiateCheckout",
      params: { value: 550, currency: "CAD" },
    });
    expect(initiateCheckoutEvent(19.995)).toEqual({
      name: "InitiateCheckout",
      params: { value: 20, currency: "CAD" },
    });
    expect(initiateCheckoutEvent(Number.NaN)).toBeNull();
    expect(initiateCheckoutEvent(-1)).toBeNull();
  });

  it("fires Purchase with CAD value and a session event id, and rejects anything else", () => {
    const event = purchaseEvent(1024, "cs_test_abcdefghij");
    expect(event).toEqual({
      name: "Purchase",
      params: { value: 1024, currency: "CAD" },
      eventId: "cs_test_abcdefghij",
    });
    expect(fbqArgs(event!)).toEqual([
      "track",
      "Purchase",
      { value: 1024, currency: "CAD" },
      { eventID: "cs_test_abcdefghij" },
    ]);
    expect(purchaseEvent(10, "owner@shop.ca")).toBeNull();
    expect(purchaseEvent(10, "cs_short")).toBeNull();
    expect(purchaseEvent(Number.POSITIVE_INFINITY, "cs_test_abcdefghij")).toBeNull();
  });

  it("drops personal data from event parameters", () => {
    expect(
      sanitizeParams({
        value: 50,
        currency: "CAD",
        email: "a@b.ca",
        phone: "4035550142",
        name: "Ada",
        content_name: "pricing",
      }),
    ).toEqual({ value: 50, currency: "CAD", content_name: "pricing" });
  });
});
