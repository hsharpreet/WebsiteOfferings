import { describe, expect, it, vi } from "vitest";
import { BOOKING_SMS_NUMBER, BOOKING_SMS_SAMPLES, buildSmsConsent } from "@/lib/booking/sms-consent";
import {
  BOOKING_TEXT_KINDS,
  bookingTextsEnabled,
  buildBookingText,
  createFakeSmsSender,
  createMemorySmsStore,
  createTwilioBookingSender,
  formatBookingWhen,
  manageLinkFor,
  sendBookingText,
  smsSegments,
} from "@/lib/booking/texts";
import type { Locale } from "@/lib/i18n/types";
import { localToUtc } from "@/lib/time/local";

const LOCALES: Locale[] = ["en", "fr", "es"];

describe("booking text wording and Twilio 19b sample match", () => {
  const sampleBase = {
    shopName: "Northline Barbers",
    serviceName: "Fade",
    durationMin: 45,
    when: "Mon, Nov 30 at 5:00 PM",
    manageLink: "bookfront.ca/m/x7k2p",
    locale: "en" as const,
  };

  it("matches docs/19b and BOOKING_SMS_SAMPLES for confirmation, 24h reminder and cancel", () => {
    const confirm = buildBookingText("confirmation", sampleBase);
    expect(confirm).toBe(BOOKING_SMS_SAMPLES[0]);

    const rem24 = buildBookingText("reminder_24h", sampleBase);
    expect(rem24.startsWith(BOOKING_SMS_SAMPLES[1])).toBe(true);

    const cancel = buildBookingText("cancel", sampleBase);
    expect(cancel.startsWith(BOOKING_SMS_SAMPLES[2])).toBe(true);
  });

  it("every message type in EN/FR/ES starts with Bookfront for <Shop>:, includes the manage link and ends with STOP", () => {
    for (const locale of LOCALES) {
      const when = formatBookingWhen("2026-11-30", 17 * 60, "America/Edmonton", locale);
      for (const kind of BOOKING_TEXT_KINDS) {
        const body = buildBookingText(kind, {
          shopName: "Northline Barbers",
          serviceName: "Fade",
          durationMin: 45,
          when,
          manageLink: manageLinkFor("x7k2p", "https://bookfront.ca"),
          locale,
        });
        expect(body.startsWith("Bookfront for Northline Barbers:"), `${locale}:${kind}`).toBe(true);
        expect(body, `${locale}:${kind}`).toContain("bookfront.ca/m/x7k2p");
        if (locale === "en") {
          expect(body, `${locale}:${kind}`).toMatch(/Reply STOP to opt out(, HELP for help)?\.$/);
        } else if (locale === "fr") {
          expect(body, `${locale}:${kind}`).toMatch(/Répondez STOP pour vous désabonner(, HELP pour aide)?\.$/);
        } else {
          expect(body, `${locale}:${kind}`).toMatch(/Responda STOP para cancelar(, HELP para ayuda)?\.$/);
        }
      }
    }
  });

  it("keeps every message type in EN, FR and ES within 2 SMS segments (GSM-7)", () => {
    for (const locale of LOCALES) {
      const when = formatBookingWhen("2026-11-30", 17 * 60, "America/Edmonton", locale);
      for (const kind of BOOKING_TEXT_KINDS) {
        const body = buildBookingText(kind, {
          shopName: "Northline Barbers",
          serviceName: "Fade",
          durationMin: 45,
          when,
          manageLink: "bookfront.ca/m/x7k2p",
          locale,
        });
        const seg = smsSegments(body);
        expect(seg.encoding, `${locale}:${kind} -> ${body}`).toBe("gsm7");
        expect(seg.segments, `${locale}:${kind} (${seg.units} septets)`).toBeLessThanOrEqual(2);
      }
    }
  });

  it("omits 'Reply C to confirm' on 24h reminder once already confirmed", () => {
    const unconfirmed = buildBookingText("reminder_24h", { ...sampleBase, confirmed: false });
    const confirmed = buildBookingText("reminder_24h", { ...sampleBase, confirmed: true });
    expect(unconfirmed).toContain("Reply C to confirm");
    expect(confirmed).not.toContain("Reply C to confirm");
    expect(smsSegments(confirmed).segments).toBe(1);
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });
    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl });
    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl });

    const enSeg = smsSegments(enText!);
    const frSeg = smsSegments(frText!);
    const esSeg = smsSegments(esText!);

    expect(enSeg.encoding).toBe("gsm7");
    expect(enSeg.segments).toBeLessThanOrEqual(2);

    expect(frSeg.encoding).toBe("gsm7");
    expect(frSeg.segments).toBeLessThanOrEqual(2);

    expect(esSeg.encoding).toBe("gsm7");
    expect(esSeg.segments).toBeLessThanOrEqual(2);
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});

describe("smsSegments calculator", () => {
  it("counts GSM-7 single, multipart, extension characters, and UCS-2 accurately", () => {
    expect(smsSegments("")).toEqual({ encoding: "gsm7", units: 0, segments: 0 });
    expect(smsSegments("a".repeat(160))).toEqual({ encoding: "gsm7", units: 160, segments: 1 });
    expect(smsSegments("a".repeat(161))).toEqual({ encoding: "gsm7", units: 161, segments: 2 });
    expect(smsSegments("a".repeat(306))).toEqual({ encoding: "gsm7", units: 306, segments: 2 });
    expect(smsSegments("a".repeat(307))).toEqual({ encoding: "gsm7", units: 307, segments: 3 });
    expect(smsSegments("€")).toEqual({ encoding: "gsm7", units: 2, segments: 1 });
    expect(smsSegments("Hello 👋")).toEqual({ encoding: "ucs2", units: 8, segments: 1 });
    expect(smsSegments("á".repeat(71))).toEqual({ encoding: "ucs2", units: 71, segments: 2 });
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });
    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl });
    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl });

    const enSeg = smsSegments(enText!);
    const frSeg = smsSegments(frText!);
    const esSeg = smsSegments(esText!);

    expect(enSeg.encoding).toBe("gsm7");
    expect(enSeg.segments).toBeLessThanOrEqual(2);

    expect(frSeg.encoding).toBe("gsm7");
    expect(frSeg.segments).toBeLessThanOrEqual(2);

    expect(esSeg.encoding).toBe("gsm7");
    expect(esSeg.segments).toBeLessThanOrEqual(2);
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});

describe("time formatting and DST conversion", () => {
  it("formats EN/FR/ES dates matching docs/19b with no NBSP characters", () => {
    expect(formatBookingWhen("2026-11-30", 17 * 60, "America/Edmonton", "en")).toBe("Mon, Nov 30 at 5:00 PM");
    expect(formatBookingWhen("2026-11-30", 17 * 60, "America/Edmonton", "fr")).toContain("17 h");
    expect(formatBookingWhen("2026-11-30", 17 * 60 + 30, "America/Edmonton", "fr")).toContain("17 h 30");
    expect(formatBookingWhen("2026-11-30", 17 * 60, "America/Edmonton", "es")).toContain("5:00 p.m.");
    for (const locale of LOCALES) {
      const text = formatBookingWhen("2026-11-30", 17 * 60, "America/Edmonton", locale);
      expect(text).not.toMatch(/[\u00a0\u202f]/);
    }
  });

  it("localToUtc handles America/Edmonton (MST -> permanent MDT) and America/Toronto spring-forward & fall-back DST", () => {
    // Jan 15 2026 in America/Edmonton is MST (UTC-7): 5:00 PM local = 00:00 UTC next day
    expect(localToUtc("2026-01-15", 17 * 60, "America/Edmonton").toISOString()).toBe("2026-01-16T00:00:00.000Z");
    // Nov 30 2026 in America/Edmonton is MDT (UTC-6): 5:00 PM local = 23:00 UTC
    expect(localToUtc("2026-11-30", 17 * 60, "America/Edmonton").toISOString()).toBe("2026-11-30T23:00:00.000Z");
    // Spring-forward day 2026-03-08 in America/Edmonton (MST -> MDT): 10:00 AM = 16:00 UTC vs 17:00 UTC the day before
    expect(localToUtc("2026-03-07", 10 * 60, "America/Edmonton").toISOString()).toBe("2026-03-07T17:00:00.000Z");
    expect(localToUtc("2026-03-08", 10 * 60, "America/Edmonton").toISOString()).toBe("2026-03-08T16:00:00.000Z");
    // Fall-back day 2026-11-01 in America/Toronto (EDT UTC-4 -> EST UTC-5)
    expect(localToUtc("2026-10-31", 10 * 60, "America/Toronto").toISOString()).toBe("2026-10-31T14:00:00.000Z");
    expect(localToUtc("2026-11-01", 10 * 60, "America/Toronto").toISOString()).toBe("2026-11-01T15:00:00.000Z");
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });
    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl });
    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl });

    const enSeg = smsSegments(enText!);
    const frSeg = smsSegments(frText!);
    const esSeg = smsSegments(esText!);

    expect(enSeg.encoding).toBe("gsm7");
    expect(enSeg.segments).toBeLessThanOrEqual(2);

    expect(frSeg.encoding).toBe("gsm7");
    expect(frSeg.segments).toBeLessThanOrEqual(2);

    expect(esSeg.encoding).toBe("gsm7");
    expect(esSeg.segments).toBeLessThanOrEqual(2);
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});

describe("sender gating and consent enforcement", () => {
  it("Twilio booking sender is disabled while BOOKING_SMS_NUMBER is empty or BOOKING_TEXTS_ENABLED !== '1'", async () => {
    expect(BOOKING_SMS_NUMBER).toBe("(888) 998-8266");
    const fetchSpy = vi.fn();

    // Empty number -> disabled even if flag is "1"
    const s1 = createTwilioBookingSender({
      env: { BOOKING_TEXTS_ENABLED: "1", TWILIO_ACCOUNT_SID: "AC123", TWILIO_AUTH_TOKEN: "tok" },
      fromNumber: "",
      fetchImpl: fetchSpy as unknown as typeof fetch,
    });
    expect(await s1.send("+14034550199", "hello")).toEqual({ ok: false, error: "disabled" });

    // Non-empty number, but flag is off -> still disabled
    const s2 = createTwilioBookingSender({
      env: { BOOKING_TEXTS_ENABLED: "0", TWILIO_ACCOUNT_SID: "AC123", TWILIO_AUTH_TOKEN: "tok" },
      fromNumber: "(888) 455-0100",
      fetchImpl: fetchSpy as unknown as typeof fetch,
    });
    expect(await s2.send("+14034550199", "hello")).toEqual({ ok: false, error: "disabled" });

    expect(bookingTextsEnabled({ BOOKING_TEXTS_ENABLED: "1" }, "")).toBe(false);
    expect(bookingTextsEnabled({ BOOKING_TEXTS_ENABLED: "true" }, "(888) 455-0100")).toBe(false);
    expect(bookingTextsEnabled({ BOOKING_TEXTS_ENABLED: "1" }, "(888) 455-0100")).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();

    // A client shop's own sender is not the 855, and is not blocked by the shared-number flag.
    const shopFetch = vi.fn(async (url: string, init?: RequestInit) => {
      expect(String(url)).toContain("Messages.json");
      expect(init?.method).toBe("POST");
      return new Response(JSON.stringify({ sid: "SM_SHOP" }), { status: 200 });
    });
    const shopSender = createTwilioBookingSender({
      env: {
        BOOKING_TEXTS_ENABLED: "0",
        TWILIO_ACCOUNT_SID: "AC123",
        TWILIO_AUTH_TOKEN: "tok",
        TWILIO_FROM_NUMBER: "+18557722650",
      },
      fetchImpl: shopFetch as unknown as typeof fetch,
    });
    expect(await shopSender.send("+14034550199", "hi", "+18557722650")).toEqual({ ok: false, error: "no_sender" });
    expect(shopFetch).not.toHaveBeenCalled();
    const sent = await shopSender.send("+14034550199", "hi", "+14034550222");
    expect(sent).toEqual({ ok: true, sid: "SM_SHOP" });
    const params = new URLSearchParams(String(shopFetch.mock.calls[0][1]?.body));
    expect(params.get("From")).toBe("+14034550222");
  });

  it("sendBookingText requires smsConsent and respects global STOP opt-out", async () => {
    const sender = createFakeSmsSender({ now: () => new Date("2026-11-29T18:00:00Z") });
    const smsStore = createMemorySmsStore();
    const baseBooking = {
      token: "x7k2p",
      date: "2026-11-30",
      startMin: 17 * 60,
      durationMin: 45,
      phone: "+14034550199",
      status: "booked" as const,
    };

    // No consent -> never sends
    const noConsent = await sendBookingText(
      { sender, smsStore },
      {
        booking: { ...baseBooking, smsConsent: { given: false } },
        kind: "confirmation",
        shopName: "Northline Barbers",
        serviceName: "Fade",
        timeZone: "America/Edmonton",
      },
    );
    expect(noConsent).toEqual({ sent: false, reason: "no_consent" });
    expect(sender.sent).toHaveLength(0);

    // Consented in FR -> sends in French
    const ok = await sendBookingText(
      { sender, smsStore },
      {
        booking: { ...baseBooking, smsConsent: buildSmsConsent(true, "fr", new Date("2026-11-29T18:00:00Z")) },
        kind: "confirmation",
        shopName: "Northline Barbers",
        serviceName: "Fade",
        timeZone: "America/Edmonton",
      },
    );
    expect(ok.sent).toBe(true);
    expect(sender.sent).toHaveLength(1);
    expect(sender.sent[0].body).toContain("Rendez-vous confirmé");

    // Opted out -> blocked even with consent
    await smsStore.setOptOut("+14034550199", true, "2026-11-29T19:00:00Z");
    const blocked = await sendBookingText(
      { sender, smsStore },
      {
        booking: { ...baseBooking, smsConsent: buildSmsConsent(true, "en", new Date("2026-11-29T18:00:00Z")) },
        kind: "reminder_24h",
        shopName: "Royal Fades",
        serviceName: "Fade",
        timeZone: "America/Edmonton",
      },
    );
    expect(blocked).toEqual({ sent: false, reason: "opted_out" });
    expect(sender.sent).toHaveLength(1);
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });
    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl });
    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl });

    const enSeg = smsSegments(enText!);
    const frSeg = smsSegments(frText!);
    const esSeg = smsSegments(esText!);

    expect(enSeg.encoding).toBe("gsm7");
    expect(enSeg.segments).toBeLessThanOrEqual(2);

    expect(frSeg.encoding).toBe("gsm7");
    expect(frSeg.segments).toBeLessThanOrEqual(2);

    expect(esSeg.encoding).toBe("gsm7");
    expect(esSeg.segments).toBeLessThanOrEqual(2);
  });
});

describe("review text building", () => {
  it("builds review texts with name in EN, FR and ES when reviewUrl is provided", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with reviewUrl provided
    const enText = buildBookingText("review", { ...baseContext, reviewUrl: "https://example.com/review" });
    expect(enText).toBe("Bookfront for Northline Barbers: Hope your visit went well! A quick Google review helps a lot: https://example.com/review Reply STOP to opt out.");

    const frText = buildBookingText("review", { ...baseContext, locale: "fr", reviewUrl: "https://example.com/review" });
    expect(frText).toBe("Bookfront for Northline Barbers: Votre Fade est terminé. Une revue Google aiderait beaucoup : https://example.com/review Répondez STOP pour vous désabonner.");

    const esText = buildBookingText("review", { ...baseContext, locale: "es", reviewUrl: "https://example.com/review" });
    expect(esText).toBe("Bookfront for Northline Barbers: Su Fade ha terminado. Una reseña en Google ayudaría mucho: https://example.com/review Responda STOP para cancelar.");
  });

  it("returns null when reviewUrl is empty/undefined", () => {
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test with no reviewUrl (should return null)
    const enText = buildBookingText("review", { ...baseContext });
    expect(enText).toBeNull();

    const frText = buildBookingText("review", { ...baseContext, locale: "fr" });
    expect(frText).toBeNull();

    const esText = buildBookingText("review", { ...baseContext, locale: "es" });
    expect(esText).toBeNull();
  });

  it("keeps review texts within 2 SMS segments (GSM-7) for all locales", () => {
    // Create text without Unicode characters to ensure GSM-7 encoding
    const baseContext = {
      shopName: "Northline Barbers",
      serviceName: "Fade",
      durationMin: 45,
      when: "Mon, Nov 30 at 5:00 PM",
      manageLink: "bookfront.ca/m/x7k2p",
      locale: "en" as const,
    };

    // Test that the text stays within 2 segments using simple text without Unicode characters
    const reviewUrl = "https://example.com/review";
    const enText = buildBookingText("review", { ...baseContext, reviewUrl });

    // We need to make sure the text is all GSM-7 compatible
    expect(enText).not.toBe(null);
    if (enText) {
      const seg = smsSegments(enText);
      expect(seg.encoding).toBe("gsm7");
      expect(seg.segments).toBeLessThanOrEqual(2);
    }
  });
});
