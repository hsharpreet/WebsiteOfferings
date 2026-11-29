import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isEmbedPath } from "@/lib/embed-path";
import { legalCopy } from "@/lib/i18n/legal";
import type { Locale } from "@/lib/i18n/types";
import {
  BOOKING_SMS_CONSENT_VERSION,
  BOOKING_SMS_NUMBER,
  BOOKING_SMS_SAMPLES,
  bookingSmsConsentText,
  buildSmsConsent,
  bookingSmsLegalLine,
  BOOKING_SMS_TERMS_URL,
  BOOKING_SMS_PRIVACY_URL,
} from "./sms-consent";

const LOCALES: Locale[] = ["en", "fr", "es"];
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("booking-text opt-in wording", () => {
  it("EN wording is exactly the owner's text (with a number)", () => {
    expect(bookingSmsConsentText("en", "Royal Fades", "(587) 555-0100")).toBe(
      "Text me booking confirmations and reminders for Royal Fades from Bookfront at (587) 555-0100. Msg frequency varies (usually 1–4 per booking). Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional, not needed to book.",
    );
  });

  it("shows the booking number (888) 998-8266 in EN/FR/ES", () => {
    expect(BOOKING_SMS_NUMBER).toBe("(888) 998-8266");
    for (const l of LOCALES) {
      const text = bookingSmsConsentText(l, "Royal Fades");
      expect(text).toContain("Royal Fades");
      expect(text).toContain("Bookfront");
      expect(text).toContain("(888) 998-8266");
    }
    expect(bookingSmsConsentText("en", "X")).toContain("from Bookfront at (888) 998-8266. Msg frequency");
  });

  it("says 'from Bookfront' with no number when given an empty one", () => {
    for (const l of LOCALES) {
      const text = bookingSmsConsentText(l, "Royal Fades", "");
      expect(text).not.toMatch(/ at \S*\d|\b(au|desde el) \(?\d/);
    }
    expect(bookingSmsConsentText("en", "X", "")).toContain("from Bookfront. Msg frequency");
  });

  it("FR and ES keep STOP/HELP, frequency, rates and 'optional'", () => {
    for (const l of LOCALES) {
      const text = bookingSmsConsentText(l, "Shop", "(587) 555-0100");
      expect(text).toContain("STOP");
      expect(text).toContain("HELP");
      expect(text).toContain("(587) 555-0100");
      expect(text).toMatch(/1[–-]4|1 à 4|1 a 4/);
    }
  });
});

describe("consent record in the booking payload", () => {
  it("unticked records no consent", () => {
    expect(buildSmsConsent(false, "en")).toEqual({ given: false });
  });

  it("ticked records wording version, UTC time and language", () => {
    const rec = buildSmsConsent(true, "fr", new Date("2026-11-27T20:00:00.000Z"));
    expect(rec).toEqual({ given: true, version: BOOKING_SMS_CONSENT_VERSION, at: "2026-11-27T20:00:00.000Z", locale: "fr" });
  });
});

describe("the /book form", () => {
  const src = read("components/booking/EmbedBooking.tsx");
  it("has an unticked-by-default checkbox and still books without it", () => {
    expect(src).toContain("useState(false)");
    expect(src).toMatch(/type="checkbox"[\s\S]*checked=\{smsOptIn\}/);
    expect(src).not.toMatch(/\bsmsOptIn\b[^;\n]*&&[^;\n]*setSubmitted/);
    expect(src).toContain("smsConsent: buildSmsConsent(smsOptIn, locale)");
    expect(src).toContain("if (!(nameOk && phoneOk && emailOk)) return;");
  });

  it("draws the unchecked box white with a dark border (run 75)", () => {
    const m = src.match(/SMS_OPTIN_BOX_CLASS =([\s\S]*?);\n/);
    const cls = (m?.[1] ?? "").replace(/["+\s]+/g, " ");
    for (const c of ["appearance-none", "size-6", "rounded-md", "bg-white", "border-2", "border-slate-700", "cursor-pointer", "focus-visible:outline-2"]) {
      expect(cls).toContain(` ${c} `.trimStart().replace(/ $/, ""));
    }
    expect(src).toContain("className={SMS_OPTIN_BOX_CLASS}");
    expect(src).not.toMatch(/type="checkbox"[^>]*\bchecked(?!=\{smsOptIn\})/);
    expect(src).toContain("useState(false)");
  });
});

describe("opt-in legal line (run 74)", () => {
  it("says consent is not required, EN/FR/ES", () => {
    const l = (x: Locale) => Object.values(bookingSmsLegalLine(x)).join("");
    expect(l("en")).toBe("Consent is not required to book. See our Terms and Privacy Policy.");
    expect(l("fr")).toBe("Le consentement n’est pas requis pour réserver. Consultez nos Conditions et notre Politique de confidentialité.");
    expect(l("es")).toBe("El consentimiento no es necesario para reservar. Consulte nuestros Términos y nuestra Política de privacidad.");
  });
  it("links point at /terms and /privacy and render as new-tab anchors in the form and /messaging", () => {
    expect(BOOKING_SMS_TERMS_URL).toBe("https://bookfront.ca/terms");
    expect(BOOKING_SMS_PRIVACY_URL).toBe("https://bookfront.ca/privacy");
    const comp = read("components/booking/SmsLegalLine.tsx");
    expect(comp).toContain("BOOKING_SMS_TERMS_URL");
    expect(comp).toContain("BOOKING_SMS_PRIVACY_URL");
    expect(comp).toContain('target="_blank"');
    expect(read("components/booking/EmbedBooking.tsx")).toContain("<SmsLegalLine");
    expect(read("app/messaging/page.tsx")).toContain("<SmsLegalLine");
  });
});

describe("no absolute 'never texts on behalf of other businesses' (both numbers)", () => {
  const bad = /never texts on behalf|n'envoie jamais de textos au nom|nunca envía textos en nombre/i;
  it("Privacy and Terms are true for both numbers, in EN/FR/ES", () => {
    for (const l of LOCALES) {
      const all = [...legalCopy[l].privacy, ...legalCopy[l].terms].map((s) => s.p).join("\n");
      expect(all).not.toMatch(bad);
      expect(all).toContain("(855) 772-2650");
      expect(all).toContain("Bookfront for");
    }
  });

  it("the /messaging page no longer says it, and has a Booking texts section", () => {
    const page = read("app/messaging/page.tsx");
    expect(page).not.toMatch(/never texts\s+on\s+behalf/i);
    expect(page).toContain("Booking texts");
    expect(page).toContain("BOOKING_SMS_SAMPLES");
  });

  it("every booking sample starts 'Bookfront for Northline Barbers:'", () => {
    expect(BOOKING_SMS_SAMPLES).toHaveLength(3);
    for (const s of BOOKING_SMS_SAMPLES) expect(s.startsWith("Bookfront for Northline Barbers:")).toBe(true);
  });
});

describe("no consent banner, Google Analytics or Meta Pixel on /book/*", () => {
  it("isEmbedPath matches /book and below only", () => {
    expect(isEmbedPath("/book/royal-fades")).toBe(true);
    expect(isEmbedPath("/book")).toBe(true);
    expect(isEmbedPath("/booking-info")).toBe(false);
    expect(isEmbedPath("/pricing")).toBe(false);
    expect(isEmbedPath("/")).toBe(false);
    expect(isEmbedPath(null)).toBe(false);
  });

  it("the banner, GA and the pixel all check it", () => {
    for (const f of ["ConsentBanner", "Analytics", "MetaPixel"]) {
      const src = read(`components/legal/${f}.tsx`);
      expect(src).toContain("isEmbedPath(pathname)");
    }
  });
});
