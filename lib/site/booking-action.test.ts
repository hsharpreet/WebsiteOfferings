import { describe, expect, it } from "vitest";
import { siteChrome } from "@/lib/i18n/chrome";
import { royalFades } from "@/lib/clients/royal-fades";
import { northline } from "@/lib/demo/northline";
import { directionsUrl, phoneTelHref, resolveSiteActions, safeBookingUrl } from "@/lib/site/booking-action";
import type { TenantSite } from "@/lib/site/types";

const CAL_URL = "https://cal.com/royal-fades/fresh-fade";

const clientWithBooking: TenantSite = {
  ...royalFades,
  isDemo: false,
  bookingUrl: CAL_URL,
  phoneE164: "+14035550199",
};

const clientWithoutBooking: TenantSite = {
  ...royalFades,
  isDemo: false,
  bookingUrl: undefined,
  phoneE164: "+14035550199",
};

describe("safeBookingUrl", () => {
  it("accepts http(s) URLs and rejects empty or unsafe schemes", () => {
    expect(safeBookingUrl(CAL_URL)).toBe(CAL_URL);
    expect(safeBookingUrl(`  ${CAL_URL}  `)).toBe(CAL_URL);
    expect(safeBookingUrl("http://cal.com/shop/cut")).toBe("http://cal.com/shop/cut");
    expect(safeBookingUrl("")).toBeNull();
    expect(safeBookingUrl(undefined)).toBeNull();
    expect(safeBookingUrl("javascript:alert(1)")).toBeNull();
    expect(safeBookingUrl("data:text/html,hi")).toBeNull();
    expect(safeBookingUrl("not a url")).toBeNull();
  });
});

describe("phoneTelHref and directionsUrl", () => {
  it("prefers phoneE164 and falls back to formatted contact phone", () => {
    expect(phoneTelHref(clientWithoutBooking)).toBe("tel:+14035550199");
    expect(phoneTelHref({ ...royalFades, phoneE164: undefined })).toBe("tel:+14037131007");
    expect(
      phoneTelHref({
        phoneE164: undefined,
        content: { ...royalFades.content, contact: { ...royalFades.content.contact, phone: "" } },
      }),
    ).toBeNull();
  });

  it("builds a Google Maps directions URL from mapQuery or address", () => {
    expect(directionsUrl(royalFades)).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=Chelsea%2C%20Chestermere%2C%20AB",
    );
    expect(
      directionsUrl({
        content: { ...royalFades.content, contact: { ...royalFades.content.contact, mapQuery: "", address: "123 Main St" } },
      }),
    ).toBe("https://www.google.com/maps/dir/?api=1&destination=123%20Main%20St");
  });
});

describe("resolveSiteActions (WEB-085 step 14)", () => {
  it("uses bookingUrl in a new tab for header and MobileBookBar in EN, FR and ES", () => {
    const expected = {
      en: "Book",
      fr: "Réserver",
      es: "Reservar",
    } as const;

    for (const locale of ["en", "fr", "es"] as const) {
      const actions = resolveSiteActions(clientWithBooking, siteChrome[locale]);
      expect(actions).toEqual({
        mode: "booking_url",
        header: { href: CAL_URL, label: expected[locale], newTab: true },
        mobile: [{ href: CAL_URL, label: expected[locale], newTab: true }],
      });
    }
  });

  it("falls back to call (header) and call + directions (mobile) when bookingUrl is absent on a client site", () => {
    const expected = {
      en: { call: "Call", directions: "Directions" },
      fr: { call: "Appeler", directions: "Itinéraire" },
      es: { call: "Llamar", directions: "Cómo llegar" },
    } as const;

    for (const locale of ["en", "fr", "es"] as const) {
      const actions = resolveSiteActions(clientWithoutBooking, siteChrome[locale]);
      expect(actions.mode).toBe("fallback");
      if (actions.mode === "fallback") {
        expect(actions.header).toEqual({ href: "tel:+14035550199", label: expected[locale].call, newTab: false });
        expect(actions.mobile).toEqual([
          { href: "tel:+14035550199", label: expected[locale].call, newTab: false },
          {
            href: "https://www.google.com/maps/dir/?api=1&destination=Chelsea%2C%20Chestermere%2C%20AB",
            label: expected[locale].directions,
            newTab: true,
          },
        ]);
      }
    }
  });

  it("falls back to directions in the header when phone is missing", () => {
    const noPhone: TenantSite = {
      ...clientWithoutBooking,
      phoneE164: undefined,
      content: { ...clientWithoutBooking.content, contact: { ...clientWithoutBooking.content.contact, phone: "" } },
    };
    const actions = resolveSiteActions(noPhone, siteChrome.en);
    expect(actions.mode).toBe("fallback");
    if (actions.mode === "fallback") {
      expect(actions.header?.label).toBe("Directions");
      expect(actions.header?.newTab).toBe(true);
      expect(actions.mobile).toHaveLength(1);
    }
  });

  it("keeps the demo BookingSheet mode for demos without bookingUrl", () => {
    const actions = resolveSiteActions(northline, siteChrome.en);
    expect(actions).toEqual({
      mode: "demo_sheet",
      headerLabel: "Book",
      mobileLabel: northline.content.hero.ctaLabel,
    });
  });

  it("treats an invalid bookingUrl as absent and falls back cleanly", () => {
    const bad: TenantSite = { ...clientWithoutBooking, bookingUrl: "javascript:alert(1)" };
    const actions = resolveSiteActions(bad, siteChrome.en);
    expect(actions.mode).toBe("fallback");
  });
});
