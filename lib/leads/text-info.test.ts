import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { smsSegments } from "@/lib/booking/texts";
import { leadsListCopy } from "@/lib/i18n/leads-list";
import {
  INFO_TEXT_MAX_SEGMENTS,
  NOT_SMS_MESSAGE,
  TEXTS_OFF_MESSAGE,
  appendInfoTextNote,
  consentNote,
  formatPromoEnds,
  infoTextNoteLine,
  infoTextPrices,
  leadInfoMessage,
  leadsTextInfoEnabled,
  voipmsCannotText,
  type InfoTextLocale,
  type InfoTextPrices,
} from "@/lib/leads/text-info";
import { infoTextTooSoon } from "@/lib/leads/text-info-time";
import { AI_TILE, CANCEL, EXTRAS, PRICING, PROMO_CODES, launchPrice, money } from "@/lib/pricing";
import { splitForSms } from "@/lib/sms";

const LINK = "bookfront.ca/demos";

describe("lead info text", () => {
  it("uses 50% monthly prices (CHRISTMAS50) and mentions 60% prepaid year (CHRISTMAS60) from lib/pricing.ts with no handwritten amounts", () => {
    const prices = infoTextPrices(LINK);
    expect(prices.monthly).toBe(money(PRICING.basicMonthlyMonthlyPromo));
    expect(prices.setup).toBe(money(PRICING.basicSetupMonthlyPromo));
    expect(prices.websiteMonthly).toBe(money(PRICING.basicMonthlyMonthlyPromo));
    expect(prices.websiteSetup).toBe(money(PRICING.basicSetupMonthlyPromo));
    expect(prices.bookingMonthly).toBe(money(PRICING.monthlyMonthlyPromo));
    expect(prices.bookingSetup).toBe(money(PRICING.setupMonthlyPromo));
    expect(prices.aiMonthly).toBe(money(launchPrice(AI_TILE.monthly, 50)));
    expect(prices.aiSetup).toBe(money(launchPrice(AI_TILE.setup, 50)));
    expect(prices.offPercent).toBe(PRICING.monthlyOffPercent);
    expect(prices.prepaidOffPercent).toBe(PRICING.prepaidOffPercent);
    expect(prices.monthlyCode).toBe(PROMO_CODES.monthly);
    expect(prices.prepaidCode).toBe(PROMO_CODES.prepaid);
    expect(prices.cancelDays).toBe(CANCEL.days);
    expect(prices.promoEnds).toBe(EXTRAS.promoEnds);
    expect(prices.phone).toBe(PRICING.contactPhoneDisplay);

    const src = readFileSync(join(process.cwd(), "lib/leads/text-info.ts"), "utf8");
    expect(src).not.toMatch(/\$\d/);

    const customPrices: InfoTextPrices = {
      websiteMonthly: "$17",
      websiteSetup: "$333",
      bookingMonthly: "$9",
      bookingSetup: "$8",
      aiMonthly: "$7",
      aiSetup: "$6",
      monthly: "$17",
      setup: "$333",
      offPercent: 41,
      prepaidOffPercent: 59,
      monthlyCode: "TEST50",
      prepaidCode: "TEST60",
      cancelDays: 9,
      promoEnds: "1 January 2099",
      phone: "403-000-0000",
      link: LINK,
    };
    const custom = leadInfoMessage("en", customPrices);
    expect(custom).toContain("$17/mo");
    expect(custom).toContain("$333");
    expect(custom).toContain("$9/mo");
    expect(custom).toContain("$8 setup");
    expect(custom).toContain("$7/mo");
    expect(custom).toContain("$6 setup");
    expect(custom).toContain("41%");
    expect(custom).toContain("59%");
    expect(custom).toContain("TEST50");
    expect(custom).toContain("TEST60");
    expect(custom).toContain("cancel anytime");
    expect(custom).toContain("after 9 days");
    expect(custom).toContain("1 January 2099");
    expect(custom).toContain("403-000-0000");
    expect(custom).not.toContain(money(PRICING.basicMonthlyMonthlyPromo));
    expect(custom).not.toContain(money(PRICING.basicSetupMonthlyPromo));
    expect(custom).not.toContain(money(PRICING.monthlyMonthlyPromo));
    expect(custom).not.toContain(money(launchPrice(AI_TILE.setup, 50)));
  });

  it("stays within 4 GSM-7 segments in EN, FR and ES, with STOP, the three plans, and the demo link", () => {
    const prices = infoTextPrices(LINK);
    for (const locale of ["en", "fr", "es"] as InfoTextLocale[]) {
      const body = leadInfoMessage(locale, prices);
      const seg = smsSegments(body);
      expect(seg.encoding, body).toBe("gsm7");
      expect(seg.units, body).toBeLessThanOrEqual(612);
      expect(seg.segments, `${locale} ${seg.units}`).toBeLessThanOrEqual(INFO_TEXT_MAX_SEGMENTS);
      expect(seg.segments, locale).toBeGreaterThan(0);
      expect(splitForSms(body).length, locale).toBeLessThanOrEqual(INFO_TEXT_MAX_SEGMENTS);
      expect(body).toContain("STOP");
      expect(body).toContain(LINK);
      expect(body).toContain(prices.websiteMonthly);
      expect(body).toContain(prices.websiteSetup);
      expect(body).toContain(prices.bookingMonthly);
      expect(body).toContain(prices.bookingSetup);
      expect(body).toContain(prices.aiMonthly);
      expect(body).toContain(prices.aiSetup);
      expect(body).toContain(formatPromoEnds(locale, prices.promoEnds));
      expect(body).toContain(prices.phone);
      expect(body).toContain(String(prices.offPercent));
      expect(body).toContain(String(prices.prepaidOffPercent));
      expect(body).toContain(prices.monthlyCode);
      expect(body).toContain(prices.prepaidCode);
      expect(body).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
    }
  });

  it("localizes the promo end date in FR and ES with no English month names and GSM-7 only", () => {
    const englishMonths =
      /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i;
    const prices = infoTextPrices(LINK);

    const en = leadInfoMessage("en", prices);
    const fr = leadInfoMessage("fr", prices);
    const es = leadInfoMessage("es", prices);

    expect(en).toContain("until 31 December 2026");
    expect(fr).toContain("jusqu'au 31 decembre 2026");
    expect(es).toContain("hasta el 31 de diciembre de 2026");

    expect(fr).not.toMatch(englishMonths);
    expect(es).not.toMatch(englishMonths);

    for (const [locale, body] of [
      ["en", en],
      ["fr", fr],
      ["es", es],
    ] as const) {
      const seg = smsSegments(body);
      expect(seg.encoding, locale).toBe("gsm7");
      expect(seg.segments, `${locale} (${seg.units} chars)`).toBeLessThanOrEqual(INFO_TEXT_MAX_SEGMENTS);
    }

    // All 12 months localize cleanly in FR/ES with plain GSM-7 letters.
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    for (const month of months) {
      const frDate = formatPromoEnds("fr", `15 ${month} 2027`);
      const esDate = formatPromoEnds("es", `15 ${month} 2027`);
      expect(frDate).not.toMatch(englishMonths);
      expect(esDate).not.toMatch(englishMonths);
      expect(smsSegments(frDate).encoding, frDate).toBe("gsm7");
      expect(smsSegments(esDate).encoding, esDate).toBe("gsm7");
    }
  });

  it("records a verbal yes and blocks a second text for 24 hours", () => {
    expect(consentNote("Ada")).toBe("verbal yes on call by Ada");
    expect(consentNote("  ")).toBe("verbal yes on call by the caller");
    const line = infoTextNoteLine("2026-12-02T18:00:00.000Z", "en", consentNote("Ada"));
    expect(appendInfoTextNote("Spoke to Sam.", line)).toBe(`Spoke to Sam.\n${line}`);
    const now = Date.parse("2026-12-02T18:00:00.000Z");
    expect(infoTextTooSoon("2026-12-02T17:30:00.000Z", now)).toBe(true);
    expect(infoTextTooSoon("2026-12-01T17:00:00.000Z", now)).toBe(false);
    expect(infoTextTooSoon(null, now)).toBe(false);
  });

  it("treats a VoIP.ms delivery failure as a number that cannot take texts", () => {
    expect(voipmsCannotText("sms_failed")).toBe(true);
    expect(voipmsCannotText("landline")).toBe(true);
    expect(voipmsCannotText("invalid_credentials")).toBe(false);
    expect(voipmsCannotText("invalid_dst")).toBe(false);
    expect(NOT_SMS_MESSAGE).toBe(leadsListCopy.en.textLandline);
    expect(TEXTS_OFF_MESSAGE).toBe(leadsListCopy.en.textOff);
  });

  it("stays off unless the flag is exactly 1", () => {
    expect(leadsTextInfoEnabled({ LEADS_TEXT_INFO_ENABLED: "1" })).toBe(true);
    expect(leadsTextInfoEnabled({})).toBe(false);
    expect(leadsTextInfoEnabled({ LEADS_TEXT_INFO_ENABLED: "true" })).toBe(false);
  });
});
