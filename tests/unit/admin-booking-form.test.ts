import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StorageBanner } from "@/components/admin/StorageBanner";
import {
  centsToDollars,
  dollarsToCents,
  errorAt,
  fromTime,
  saveOutcome,
  toForm,
  toPayload,
  toTime,
} from "@/lib/admin/booking-form";
import { parseSettings, settingsFromSite } from "@/lib/booking/settings";
import { adminBookingCopy } from "@/lib/i18n/admin-booking";
import { getSite } from "@/lib/site/get-site";

describe("dollars and cents", () => {
  it.each([
    ["45", 4500],
    ["45.5", 4550],
    ["19.99", 1999],
    ["45,50", 4550],
    ["$1,200", 120000],
    ["0", 0],
    ["", null],
    ["abc", -1],
    ["-3", -1],
    ["1.999", -1],
  ])("%s -> %s", (raw, cents) => {
    expect(dollarsToCents(raw)).toBe(cents);
  });

  it("shows cents as dollars", () => {
    expect([centsToDollars(4500), centsToDollars(4550), centsToDollars(null)]).toEqual(["45", "45.50", ""]);
  });
});

describe("times", () => {
  it("round-trips, with 00:00 closing meaning midnight", () => {
    expect([toTime(545), fromTime("09:05"), toTime(1440), fromTime("00:00", true), fromTime("")]).toEqual([
      "09:05",
      545,
      "00:00",
      1440,
      -1,
    ]);
  });
});

describe("form round trip", () => {
  it("what the screen sends for an untouched shop passes validation unchanged", async () => {
    const settings = settingsFromSite((await getSite("royal-fades"))!, "2026-12-15");
    const parsed = parseSettings(toPayload(toForm(settings)), "2026-12-15");
    expect(parsed).toEqual({ ok: true, settings });
  });
});

describe("save outcome", () => {
  it("maps each answer of the settings route", () => {
    expect(saveOutcome(200, {})).toEqual({ kind: "saved" });
    expect(saveOutcome(400, { error: "invalid", fields: { phone: "Bad." } })).toEqual({
      kind: "fields",
      errors: { phone: "Bad." },
    });
    expect(saveOutcome(503, { error: "storage_not_set_up" })).toEqual({ kind: "storage" });
    expect(saveOutcome(503, null)).toEqual({ kind: "failed" });
    expect(saveOutcome(401, null)).toEqual({ kind: "signedOut" });
    expect(saveOutcome(500, { error: "failed" })).toEqual({ kind: "failed" });
  });

  it("puts each field error on its own row", () => {
    const errors = { "services.1.priceCents": "Price.", "services.10.name.en": "Name.", services: "Add one." };
    expect(errorAt(errors, "services.1")).toBe("Price.");
    expect(errorAt(errors, "services.10.name.en")).toBe("Name.");
    expect(errorAt(errors, "services", true)).toBe("Add one.");
    expect(errorAt(errors, "phone")).toBe("");
  });
});

describe("503 banner", () => {
  const message = adminBookingCopy.en.storage;

  it("says saving is not switched on, only when asked", () => {
    expect(message).toBe("Saving isn't switched on yet (database step pending)");
    const html = renderToStaticMarkup(createElement(StorageBanner, { show: true, message }));
    expect(html).toContain('role="alert"');
    expect(html).toContain("database step pending");
    expect(renderToStaticMarkup(createElement(StorageBanner, { show: false, message }))).toBe("");
  });
});
