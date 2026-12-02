import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { smsSegments } from "@/lib/booking/texts";
import { leadsListCopy } from "@/lib/i18n/leads-list";
import {
  DEFAULT_INFO_TEXT_INTEREST,
  INFO_TEXT_INTERESTS,
  INFO_TEXT_MAX_SEGMENTS,
  INFO_TEXT_SINGLE_MAX_SEGMENTS,
  MAX_INFO_TEXT_NUMBERS,
  NOT_SMS_MESSAGE,
  TEXTS_OFF_MESSAGE,
  appendInfoTextNote,
  consentNote,
  formatLeadPhone,
  formatPromoEnds,
  infoTextMaxSegments,
  infoTextNoteLine,
  infoTextPrices,
  infoTextSegments,
  isInfoInterest,
  leadInfoMessage,
  leadsTextInfoEnabled,
  normaliseLeadPhone,
  parseLeadPhones,
  voipmsCannotText,
  type InfoTextInterest,
  type InfoTextLocale,
  type InfoTextPrices,
} from "@/lib/leads/text-info";
import { infoTextTooSoon } from "@/lib/leads/text-info-time";
import { AI_TILE, CANCEL, EXTRAS, PRICING, PROMO_CODES, launchPrice, money } from "@/lib/pricing";
import { splitForSms } from "@/lib/sms";

const LINK = "bookfront.ca/demos";

describe("lead info text", () => {
  it("uses regular + CHRISTMAS50 + CHRISTMAS60 prices from lib/pricing.ts with no handwritten amounts", () => {
    const prices = infoTextPrices(LINK);
    expect(prices.websiteMonthlyRegular).toBe(money(PRICING.basicMonthlyRegular));
    expect(prices.websiteSetupRegular).toBe(money(PRICING.basicSetupRegular));
    expect(prices.bookingMonthlyRegular).toBe(money(PRICING.monthlyRegular));
    expect(prices.bookingSetupRegular).toBe(money(PRICING.setupRegular));
    expect(prices.aiMonthlyRegular).toBe(money(AI_TILE.monthly));
    expect(prices.aiSetupRegular).toBe(money(AI_TILE.setup));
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
      websiteMonthlyRegular: "$34",
      websiteSetupRegular: "$666",
      bookingMonthlyRegular: "$18",
      bookingSetupRegular: "$16",
      aiMonthlyRegular: "$14",
      aiSetupRegular: "$12",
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

    const customAll = leadInfoMessage("en", customPrices);
    expect(customAll).toBe(leadInfoMessage("en", customPrices, "all"));
    expect(customAll).toContain("$17/mo");
    expect(customAll).toContain("$333");
    expect(customAll).toContain("$9/mo");
    expect(customAll).toContain("$8 setup");
    expect(customAll).toContain("$7/mo");
    expect(customAll).toContain("$6 setup");
    expect(customAll).toContain("41%");
    expect(customAll).toContain("59%");
    expect(customAll).toContain("TEST50");
    expect(customAll).toContain("TEST60");
    expect(customAll).toContain("cancel anytime");
    expect(customAll).toContain("after 9 days");
    expect(customAll).toContain("1 January 2099");
    expect(customAll).toContain("403-000-0000");
    expect(customAll).not.toContain(money(PRICING.basicMonthlyMonthlyPromo));
    expect(customAll).not.toContain(money(PRICING.basicSetupMonthlyPromo));
    expect(customAll).not.toContain(money(PRICING.monthlyMonthlyPromo));
    expect(customAll).not.toContain(money(launchPrice(AI_TILE.setup, 50)));

    const customWeb = leadInfoMessage("en", customPrices, "website");
    expect(customWeb).toContain("$666");
    expect(customWeb).toContain("$34/mo");
    expect(customWeb).toContain("$333");
    expect(customWeb).toContain("$17/mo");
    expect(customWeb).toContain("TEST50");
    expect(customWeb).toContain("TEST60");
    expect(customWeb).toContain("59%");
    expect(customWeb).toContain("403-000-0000");
    expect(customWeb).not.toContain(money(PRICING.basicSetupRegular));
    expect(customWeb).not.toContain(money(PRICING.basicMonthlyRegular));

    const customBooking = leadInfoMessage("en", customPrices, "booking");
    expect(customBooking).toContain("$16");
    expect(customBooking).toContain("$18/mo");
    expect(customBooking).toContain("$8");
    expect(customBooking).toContain("$9/mo");
    expect(customBooking).not.toContain(money(PRICING.setupRegular));

    const customAi = leadInfoMessage("en", customPrices, "ai");
    expect(customAi).toContain("$12");
    expect(customAi).toContain("$14/mo");
    expect(customAi).toContain("$6");
    expect(customAi).toContain("$7/mo");
    expect(customAi).not.toContain(money(AI_TILE.setup));
  });

  it("keeps every interest x locale within its GSM-7 segment cap, plain ASCII in FR/ES, and 1 segment in EN for single plans", () => {
    const prices = infoTextPrices(LINK);
    expect(DEFAULT_INFO_TEXT_INTEREST).toBe("all");
    expect(isInfoInterest("website")).toBe(true);
    expect(isInfoInterest("booking")).toBe(true);
    expect(isInfoInterest("ai")).toBe(true);
    expect(isInfoInterest("all")).toBe(true);
    expect(isInfoInterest("other")).toBe(false);
    expect(isInfoInterest("")).toBe(false);

    for (const interest of INFO_TEXT_INTERESTS) {
      const cap = infoTextMaxSegments(interest);
      expect(cap).toBe(interest === "all" ? INFO_TEXT_MAX_SEGMENTS : INFO_TEXT_SINGLE_MAX_SEGMENTS);

      for (const locale of ["en", "fr", "es"] as InfoTextLocale[]) {
        const body = leadInfoMessage(locale, prices, interest);
        const seg = smsSegments(body);
        expect(infoTextSegments(body)).toEqual(seg);
        expect(seg.encoding, `${interest}/${locale}: ${body}`).toBe("gsm7");
        expect(body, `${interest}/${locale} plain ASCII GSM-7`).toMatch(/^[\x20-\x7e]+$/);
        expect(seg.segments, `${interest}/${locale} (${seg.units} chars)`).toBeLessThanOrEqual(cap);
        expect(seg.segments, `${interest}/${locale}`).toBeGreaterThan(0);
        expect(splitForSms(body).length, `${interest}/${locale}`).toBeLessThanOrEqual(cap);
        expect(body).toContain("STOP");
        expect(body).toContain(LINK);
        expect(body).toContain(prices.phone);
        expect(body).toContain(prices.monthlyCode);
        expect(body).toContain(prices.prepaidCode);
        expect(body).toContain(String(prices.prepaidOffPercent));
        expect(body).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);

        if (interest !== "all" && locale === "en") {
          expect(seg.units, `EN ${interest} should fit 1 segment: ${body}`).toBeLessThanOrEqual(160);
          expect(seg.segments, `EN ${interest}`).toBe(1);
          expect(body).toContain("cancel anytime");
        }
        if (interest === "website") {
          expect(body).toContain(prices.websiteSetupRegular);
          expect(body).toContain(prices.websiteMonthlyRegular);
          expect(body).toContain(prices.websiteSetup);
          expect(body).toContain(prices.websiteMonthly);
        } else if (interest === "booking") {
          expect(body).toContain(prices.bookingSetupRegular);
          expect(body).toContain(prices.bookingMonthlyRegular);
          expect(body).toContain(prices.bookingSetup);
          expect(body).toContain(prices.bookingMonthly);
        } else if (interest === "ai") {
          expect(body).toContain(prices.aiSetupRegular);
          expect(body).toContain(prices.aiMonthlyRegular);
          expect(body).toContain(prices.aiSetup);
          expect(body).toContain(prices.aiMonthly);
        } else {
          expect(body).toContain(prices.websiteMonthly);
          expect(body).toContain(prices.websiteSetup);
          expect(body).toContain(prices.bookingMonthly);
          expect(body).toContain(prices.bookingSetup);
          expect(body).toContain(prices.aiMonthly);
          expect(body).toContain(prices.aiSetup);
          expect(body).toContain(formatPromoEnds(locale, prices.promoEnds));
          expect(body).toContain(String(prices.offPercent));
        }
      }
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

  it("records a verbal yes with the chosen interest and recipients, and blocks a second text for 24 hours", () => {
    expect(consentNote("Ada")).toBe("verbal yes on call by Ada");
    expect(consentNote("  ")).toBe("verbal yes on call by the caller");
    const defaultLine = infoTextNoteLine("2026-12-02T18:00:00.000Z", "en", "Ada", "all", ["+14035550199"]);
    expect(defaultLine).toContain("Info text sent: all to (403) 555-0199 (verbal yes, Ada)");
    const webLine = infoTextNoteLine("2026-12-02T18:00:00.000Z", "en", "Kimmi", "website", ["+14035550199", "+15875550144"]);
    expect(webLine).toContain("Info text sent: website to (403) 555-0199, (587) 555-0144 (verbal yes, Kimmi)");
    expect(appendInfoTextNote("Spoke to Sam.", webLine)).toBe(`Spoke to Sam.\n${webLine}`);
    const now = Date.parse("2026-12-02T18:00:00.000Z");
    expect(infoTextTooSoon("2026-12-02T17:30:00.000Z", now)).toBe(true);
    expect(infoTextTooSoon("2026-12-01T17:00:00.000Z", now)).toBe(false);
    expect(infoTextTooSoon(null, now)).toBe(false);
  });

  it("parses and validates comma-separated North American numbers up to max 3", () => {
    expect(MAX_INFO_TEXT_NUMBERS).toBe(3);
    expect(normaliseLeadPhone("(403) 555-0199")).toBe("+14035550199");
    expect(normaliseLeadPhone("+1 587.555.0144")).toBe("+15875550144");
    expect(normaliseLeadPhone("12345")).toBeNull();
    expect(normaliseLeadPhone("abc4035550199")).toBeNull();
    expect(normaliseLeadPhone("555-555-0199")).toBeNull();
    expect(formatLeadPhone("+14035550199")).toBe("(403) 555-0199");

    const two = parseLeadPhones("403-555-0199, +1 587 555 0144");
    expect(two.valid.map((p) => p.e164)).toEqual(["+14035550199", "+15875550144"]);
    expect(two.valid.map((p) => p.display)).toEqual(["(403) 555-0199", "(587) 555-0144"]);
    expect(two.invalid).toEqual([]);
    expect(two.tooMany).toBe(false);

    const mixed = parseLeadPhones("403-555-0199, bad-num, 123");
    expect(mixed.valid.map((p) => p.e164)).toEqual(["+14035550199"]);
    expect(mixed.invalid).toEqual(["bad-num", "123"]);
    expect(mixed.tooMany).toBe(false);

    const four = parseLeadPhones("403-555-0101, 403-555-0102, 403-555-0103, 403-555-0104");
    expect(four.tooMany).toBe(true);
    expect(four.totalEntries).toBe(4);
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

  it("supports every interest value cleanly", () => {
    const interests: InfoTextInterest[] = ["website", "booking", "ai", "all"];
    expect(interests).toEqual([...INFO_TEXT_INTERESTS]);
  });
});
