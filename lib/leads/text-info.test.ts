import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { smsSegments } from "@/lib/booking/texts";
import { leadsListCopy } from "@/lib/i18n/leads-list";
import {
  DEFAULT_CALLER_NAME,
  DEFAULT_INFO_TEXT_INTEREST,
  INFO_TEXT_ALL_MAX_PARTS,
  INFO_TEXT_GSM7_PART_LIMIT,
  INFO_TEXT_INTERESTS,
  INFO_TEXT_MAX_CHARS,
  INFO_TEXT_MAX_SEGMENTS,
  INFO_TEXT_SINGLE_MAX_PARTS,
  INFO_TEXT_SINGLE_MAX_SEGMENTS,
  INFO_TEXT_UCS2_PART_LIMIT,
  MAX_INFO_TEXT_NUMBERS,
  NOT_SMS_MESSAGE,
  SMS_TIMEOUT_MESSAGE,
  TEXTS_OFF_MESSAGE,
  appendInfoTextNote,
  consentNote,
  ensureInfoTextOptOut,
  formatLeadPhone,
  formatPromoEnds,
  hasInfoTextOptOut,
  infoTextCaller,
  infoTextDemoLink,
  infoTextMaxParts,
  infoTextMaxSegments,
  infoTextNoteLine,
  infoTextOptOutLine,
  infoTextPartUnits,
  infoTextPrices,
  infoTextPricingLink,
  infoTextSegments,
  isInfoInterest,
  leadInfoMessage,
  leadsTextInfoEnabled,
  normaliseLeadPhone,
  parseLeadPhones,
  splitInfoText,
  validateCustomInfoText,
  voipmsCannotText,
  voipmsTimedOut,
  type InfoTextInterest,
  type InfoTextLocale,
  type InfoTextPrices,
} from "@/lib/leads/text-info";
import { infoTextTooSoon } from "@/lib/leads/text-info-time";
import { AI_TILE, CANCEL, CHRISTMAS_CAP, EXTRAS, PRICING, PROMO_CODES, launchPrice, money } from "@/lib/pricing";
import { splitForSms } from "@/lib/sms";

const LINK = "bookfront.ca/demos";
const PRICING_LINK = "bookfront.ca/pricing";

const OWNER_APPROVED_EN_ALL_START =
  "Hi, it's Kimmi from Bookfront. We build custom websites, online booking with text confirmations, and an AI receptionist that books calls in hours you set.";

const LEGACY_435_CHAR_SAMPLE =
  "Hi, it's Kimmi from Bookfront. We build a custom website, online booking with text confirmations, and an AI receptionist that answers and books calls for you 24x7. Christmas deal for the first 100 businesses: CHRISTMAS60 = 60% off, websites from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime. 7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.";

describe("lead info text", () => {
  it("uses owner-approved Option B start for EN all and splits into 3 clean labeled texts", () => {
    const prices = infoTextPrices(LINK, PRICING_LINK);
    const body = leadInfoMessage("en", prices, "all");
    expect(body.startsWith(OWNER_APPROVED_EN_ALL_START)).toBe(true);
    const seg = smsSegments(body);
    expect(seg.encoding).toBe("gsm7");
    expect(seg.segments).toBe(3);

    const split = splitInfoText(body);
    expect(split.encoding).toBe("gsm7");
    expect(split.partLimit).toBe(INFO_TEXT_GSM7_PART_LIMIT);
    expect(split.parts).toEqual([
      `(1/3) ${OWNER_APPROVED_EN_ALL_START}`,
      `(2/3) New Year deal, first 100 businesses: websites from $16/mo. ${PROMO_CODES.prepaid}: 60% off year prepaid. ${PROMO_CODES.monthly}: 50% off monthly, cancel anytime. 7-day full refund.`,
      "(3/3) Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.",
    ]);
    for (const part of split.parts) {
      expect(infoTextPartUnits(part, "gsm7")).toBeLessThanOrEqual(160);
    }
  });

  it("uses caller name dynamically (default Kimmi) and folds accents to plain GSM-7", () => {
    expect(DEFAULT_CALLER_NAME).toBe("Kimmi");
    expect(infoTextCaller(undefined)).toBe("Kimmi");
    expect(infoTextCaller("")).toBe("Kimmi");
    expect(infoTextCaller("   ")).toBe("Kimmi");
    expect(infoTextCaller("Harpreet")).toBe("Harpreet");
    expect(infoTextCaller("Renée")).toBe("Renee");
    expect(infoTextCaller("José")).toBe("Jose");

    const prices = infoTextPrices(LINK, PRICING_LINK);
    for (const interest of INFO_TEXT_INTERESTS) {
      for (const locale of ["en", "fr", "es"] as InfoTextLocale[]) {
        const custom = leadInfoMessage(locale, prices, interest, "Harpreet");
        expect(custom, `${interest}/${locale}`).toContain("Harpreet");
        expect(custom, `${interest}/${locale}`).not.toContain("Kimmi");
        expect(custom, `${interest}/${locale}`).not.toContain("Harry");

        const fallback = leadInfoMessage(locale, prices, interest, "   ");
        expect(fallback, `${interest}/${locale} blank fallback`).toContain("Kimmi");
      }
    }
  });

  it("reads prices, codes, cap, refund days, phone, links, and end-of-offer from constants with no handwritten dollar amounts", () => {
    const prices = infoTextPrices(LINK, PRICING_LINK);
    expect(infoTextDemoLink("https://bookfront.ca")).toBe(LINK);
    expect(infoTextPricingLink("https://bookfront.ca")).toBe(PRICING_LINK);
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
    expect(prices.websiteMonthlyPrepaid).toBe(money(PRICING.basicMonthlyLaunch));
    expect(prices.bookingMonthlyPrepaid).toBe(money(PRICING.monthlyLaunch));
    expect(prices.aiMonthlyPrepaid).toBe(money(launchPrice(AI_TILE.monthly, 60)));
    expect(prices.bookingMonthly).toBe(money(PRICING.monthlyMonthlyPromo));
    expect(prices.bookingSetup).toBe(money(PRICING.setupMonthlyPromo));
    expect(prices.aiMonthly).toBe(money(launchPrice(AI_TILE.monthly, 50)));
    expect(prices.aiSetup).toBe(money(launchPrice(AI_TILE.setup, 50)));
    expect(prices.offPercent).toBe(PRICING.monthlyOffPercent);
    expect(prices.prepaidOffPercent).toBe(PRICING.prepaidOffPercent);
    expect(prices.monthlyCode).toBe(PROMO_CODES.monthly);
    expect(prices.prepaidCode).toBe(PROMO_CODES.prepaid);
    expect(prices.promoCap).toBe(CHRISTMAS_CAP);
    expect(prices.cancelDays).toBe(CANCEL.days);
    expect(prices.promoEnds).toBe(EXTRAS.promoEnds);
    expect(prices.phone).toBe(PRICING.contactPhoneDisplay);
    expect(prices.pricingLink).toBe(PRICING_LINK);
    expect(prices.link).toBe(LINK);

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
      websiteMonthlyPrepaid: "$13",
      bookingMonthlyPrepaid: "$47",
      aiMonthlyPrepaid: "$173",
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
      promoCap: 77,
      cancelDays: 9,
      promoEnds: "1 January 2099",
      phone: "403-000-0000",
      pricingLink: "example.ca/pricing",
      link: "example.ca/demos",
    };

    const customAll = leadInfoMessage("en", customPrices, "all", "Ada");
    expect(customAll).toBe(leadInfoMessage("en", customPrices, undefined, "Ada"));
    expect(customAll).toContain("Hi, it's Ada from Bookfront.");
    expect(customAll).toContain("first 77 businesses");
    expect(customAll).toContain("from $13/mo");
    expect(customAll).toContain("41%");
    expect(customAll).toContain("59%");
    expect(customAll).toContain("TEST50");
    expect(customAll).toContain("TEST60");
    expect(customAll).toContain("9-day full refund");
    expect(customAll).toContain("example.ca/pricing");
    expect(customAll).toContain("example.ca/demos");
    expect(customAll).toContain("403-000-0000");
    expect(customAll).not.toContain(money(PRICING.basicMonthlyLaunch));
    expect(customAll).not.toContain(PRICING.contactPhoneDisplay);
    expect(customAll).not.toContain("Kimmi");

    const customWeb = leadInfoMessage("en", customPrices, "website", "Ada");
    expect(customWeb).toContain("Ada");
    expect(customWeb).toContain("from $13/mo");
    expect(customWeb).toContain("first 77 businesses");
    expect(customWeb).toContain("TEST60");
    expect(customWeb).toContain("TEST50");
    expect(customWeb).toContain("59%");
    expect(customWeb).toContain("41%");
    expect(customWeb).toContain("9-day full refund");
    expect(customWeb).toContain("example.ca/pricing");
    expect(customWeb).toContain("403-000-0000");
    expect(customWeb).not.toContain(money(PRICING.basicMonthlyLaunch));

    const customBooking = leadInfoMessage("en", customPrices, "booking", "Ada");
    expect(customBooking).toContain("from $47/mo");
    expect(customBooking).not.toContain("$13");
    expect(customBooking).toContain("first 77 businesses");
    expect(customBooking).toContain("9-day full refund");
    expect(customBooking).toContain("example.ca/pricing");

    const customAi = leadInfoMessage("en", customPrices, "ai", "Ada");
    expect(customAi).toContain("from $173/mo");
    expect(customAi).not.toContain("$13");
    expect(customAi).not.toContain("$47");
    expect(customAi).toContain("first 77 businesses");
    expect(customAi).toContain("TEST60");
    expect(customAi).toContain("TEST50");
    expect(customAi).toContain("9-day full refund");
    expect(customAi).toContain("example.ca/pricing");
  });

  it("keeps every interest x locale within its GSM-7 segment cap, plain ASCII, no price list, and the right per-plan from price", () => {
    const prices = infoTextPrices(LINK, PRICING_LINK);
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
        expect(seg.segments, `${interest}/${locale} (${seg.units} chars): ${body}`).toBeLessThanOrEqual(cap);
        expect(seg.segments, `${interest}/${locale}`).toBeGreaterThan(0);
        expect(splitForSms(body).length, `${interest}/${locale}`).toBeLessThanOrEqual(cap);
        expect(body).toContain(DEFAULT_CALLER_NAME);
        expect(body).not.toContain("Harry");
        expect(body).not.toContain("1)");
        expect(body).not.toContain("2)");
        expect(body).not.toContain("3)");
        expect(body).not.toContain(money(PRICING.basicSetupRegular));
        expect(body).not.toContain(money(PRICING.setupRegular));
        expect(body).not.toContain(money(AI_TILE.setup));
        expect(body).toContain("STOP");
        expect(body).toContain(PRICING_LINK);
        expect(body).toContain(prices.phone);
        expect(body).toContain(prices.monthlyCode);
        expect(body).toContain(prices.prepaidCode);
        expect(body).toContain(String(prices.prepaidOffPercent));
        expect(body).toContain(String(prices.offPercent));
        expect(body).toContain(String(prices.promoCap));
        expect(body).toContain(String(prices.cancelDays));
        expect(body).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);

        if (interest === "website") {
          expect(body, `website/${locale} should include website from price`).toContain(prices.websiteMonthlyPrepaid);
          expect(body).not.toContain(prices.bookingMonthlyPrepaid);
          expect(body).not.toContain(prices.aiMonthlyPrepaid);
        } else if (interest === "booking") {
          expect(body, `booking/${locale} should include booking from price`).toContain(prices.bookingMonthlyPrepaid);
          expect(body).not.toContain(prices.websiteMonthlyPrepaid);
          expect(body).not.toContain(prices.aiMonthlyPrepaid);
        } else if (interest === "ai") {
          expect(body, `ai/${locale} should include AI from price`).toContain(prices.aiMonthlyPrepaid);
          expect(body).not.toContain(prices.websiteMonthlyPrepaid);
          expect(body).not.toContain(prices.bookingMonthlyPrepaid);
          expect(body).toMatch(/hours you set|a vos heures|en su horario/);
        } else {
          expect(body, `all/${locale} should include website from price`).toContain(prices.websiteMonthlyPrepaid);
          expect(body).toContain(LINK);
          expect(body).toMatch(/hours you set|a vos heures|en su horario/);
        }
        expect(body, `${interest}/${locale}: no round-the-clock claim (D-025)`).not.toMatch(/24x7|24\/7/);
      }
    }
  });

  it("localizes promo end dates in FR and ES with no English month names and GSM-7 only", () => {
    const englishMonths =
      /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i;

    expect(formatPromoEnds("en", EXTRAS.promoEnds)).toBe("31 January 2027");
    expect(formatPromoEnds("fr", EXTRAS.promoEnds)).toBe("31 janvier 2027");
    expect(formatPromoEnds("es", EXTRAS.promoEnds)).toBe("31 de enero de 2027");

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

  it("treats a VoIP.ms delivery failure as a number that cannot take texts, but never a timeout", () => {
    expect(voipmsCannotText("sms_failed")).toBe(true);
    expect(voipmsCannotText("landline")).toBe(true);
    expect(voipmsCannotText("sms_timeout")).toBe(false);
    expect(voipmsCannotText("unreachable")).toBe(false);
    expect(voipmsCannotText("invalid_credentials")).toBe(false);
    expect(voipmsCannotText("invalid_dst")).toBe(false);

    expect(voipmsTimedOut("sms_timeout")).toBe(true);
    expect(voipmsTimedOut("unreachable")).toBe(true);
    expect(voipmsTimedOut("timeout")).toBe(true);
    expect(voipmsTimedOut("sms_failed")).toBe(false);
    expect(voipmsTimedOut("landline")).toBe(false);

    expect(NOT_SMS_MESSAGE).toBe(leadsListCopy.en.textLandline);
    expect(SMS_TIMEOUT_MESSAGE).toBe(leadsListCopy.en.textTimeout);
    expect(TEXTS_OFF_MESSAGE).toBe(leadsListCopy.en.textOff);
    for (const locale of ["en", "fr", "es"] as const) {
      expect(leadsListCopy[locale].textTimeout.length).toBeGreaterThan(20);
      expect(leadsListCopy[locale].textResultStatus.sms_timeout).not.toBe(
        leadsListCopy[locale].textResultStatus.sms_failed,
      );
    }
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

  it("enforces STOP opt-out line and 1–600 char / 4-segment (GSM-7 & Unicode) limits on edited messages", () => {
    expect(INFO_TEXT_MAX_CHARS).toBe(600);
    expect(infoTextOptOutLine("en")).toBe("Reply STOP to opt out.");
    expect(infoTextOptOutLine("fr")).toBe("Repondez STOP pour vous desabonner.");
    expect(infoTextOptOutLine("es")).toBe("Responda STOP para cancelar.");

    // Standard messages already pass STOP detection across every interest & locale.
    const prices = infoTextPrices(LINK, PRICING_LINK);
    for (const interest of INFO_TEXT_INTERESTS) {
      for (const locale of ["en", "fr", "es"] as InfoTextLocale[]) {
        const standard = leadInfoMessage(locale, prices, interest);
        expect(hasInfoTextOptOut(standard), `${interest}/${locale}`).toBe(true);
        expect(ensureInfoTextOptOut(standard, locale)).toEqual({ text: standard, appended: false });
      }
    }

    // Unrelated "stop by" does NOT satisfy opt-out; localized STOP line is appended cleanly.
    expect(hasInfoTextOptOut("Hi Sam, stop by bookfront.ca/demos")).toBe(false);
    expect(ensureInfoTextOptOut("Hi Sam, stop by bookfront.ca/demos", "en")).toEqual({
      text: "Hi Sam, stop by bookfront.ca/demos Reply STOP to opt out.",
      appended: true,
    });
    expect(ensureInfoTextOptOut("Bonjour Sam, voir bookfront.ca/demos", "fr")).toEqual({
      text: "Bonjour Sam, voir bookfront.ca/demos Repondez STOP pour vous desabonner.",
      appended: true,
    });
    expect(ensureInfoTextOptOut("Hola Sam, mira bookfront.ca/demos", "es")).toEqual({
      text: "Hola Sam, mira bookfront.ca/demos Responda STOP para cancelar.",
      appended: true,
    });

    // Empty / whitespace rejected.
    expect(validateCustomInfoText("   \n\t ", "en")).toMatchObject({ ok: false, error: "bad_message" });

    // Valid edited GSM-7 text within 600 chars & 4 segments passes.
    const validGsm = validateCustomInfoText("  Hi Sam, great speaking with you! bookfront.ca/demos  ", "en");
    expect(validGsm).toMatchObject({
      ok: true,
      text: "Hi Sam, great speaking with you! bookfront.ca/demos Reply STOP to opt out.",
      stopAppended: true,
      segments: { encoding: "gsm7", segments: 1 },
    });

    // Over 600 chars rejected (even when STOP appended pushes it over 600).
    const tooLong = validateCustomInfoText("a".repeat(590), "en");
    expect(tooLong).toMatchObject({ ok: false, error: "message_too_long", stopAppended: true });

    // Exactly 600 GSM-7 chars (with STOP included) fits 4 segments and passes.
    const exact600Body = `${"a".repeat(577)} Reply STOP to opt out.`;
    expect(exact600Body.length).toBe(600);
    expect(validateCustomInfoText(exact600Body, "en")).toMatchObject({
      ok: true,
      chars: 600,
      segments: { encoding: "gsm7", segments: 4 },
      stopAppended: false,
    });

    // Unicode (UCS-2): 4 segments max = 268 UTF-16 code units; <= 268 passes, > 268 fails with message_too_many_segments.
    const validUnicode = validateCustomInfoText("Hi Sam 👋 check bookfront.ca/demos Reply STOP to opt out.", "en");
    expect(validUnicode).toMatchObject({
      ok: true,
      segments: { encoding: "ucs2", segments: 1 },
      stopAppended: false,
    });
    const tooManyUnicode = validateCustomInfoText(`Hi 👋 ${"a".repeat(250)} Reply STOP to opt out.`, "en");
    expect(tooManyUnicode).toMatchObject({
      ok: false,
      error: "message_too_many_segments",
      segments: { encoding: "ucs2", segments: 5 },
    });

    // Note line records (edited) and exact sent copy when edited, unchanged when unedited.
    const editedNote = infoTextNoteLine(
      "2026-12-03T18:00:00.000Z",
      "en",
      "Kimmi",
      "website",
      ["+14035550199"],
      "Hi Sam,\nbookfront.ca/demos Reply STOP to opt out.",
    );
    expect(editedNote).toBe(
      "2026-12-03T18:00:00.000Z Info text sent (edited): website to (403) 555-0199 (verbal yes, Kimmi) [en]. Text: Hi Sam, bookfront.ca/demos Reply STOP to opt out.",
    );
  });

  it("splits a longer custom multi-sentence SMS cleanly at sentence boundaries with (k/n) labels, each <=160, and STOP whole in the last part", () => {
    const split = splitInfoText(LEGACY_435_CHAR_SAMPLE);
    expect(split.encoding).toBe("gsm7");
    expect(split.partLimit).toBe(INFO_TEXT_GSM7_PART_LIMIT);
    expect(split.parts).toEqual([
      "(1/4) Hi, it's Kimmi from Bookfront.",
      "(2/4) We build a custom website, online booking with text confirmations, and an AI receptionist that answers and books calls for you 24x7.",
      "(3/4) Christmas deal for the first 100 businesses: CHRISTMAS60 = 60% off, websites from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime.",
      "(4/4) 7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.",
    ]);
    for (const part of split.parts) {
      expect(infoTextPartUnits(part, "gsm7")).toBeLessThanOrEqual(160);
      expect(part.length).toBeLessThanOrEqual(160);
    }
    expect(split.parts[split.parts.length - 1]).toContain("Reply STOP to opt out.");
  });

  it("splits all 12 EN/FR/ES templates within target part counts (<=2 single-interest, <=3 all), GSM-7 <=160 per part, and STOP whole in last part", () => {
    const prices = infoTextPrices(LINK, PRICING_LINK);
    expect(INFO_TEXT_SINGLE_MAX_PARTS).toBe(2);
    expect(INFO_TEXT_ALL_MAX_PARTS).toBe(3);

    for (const interest of INFO_TEXT_INTERESTS) {
      const maxParts = infoTextMaxParts(interest);
      expect(maxParts).toBe(interest === "all" ? 3 : 2);

      for (const locale of ["en", "fr", "es"] as InfoTextLocale[]) {
        const body = leadInfoMessage(locale, prices, interest);
        const split = splitInfoText(body);
        expect(split.encoding, `${interest}/${locale}`).toBe("gsm7");
        expect(split.parts.length, `${interest}/${locale}`).toBeLessThanOrEqual(maxParts);
        expect(split.parts.length, `${interest}/${locale}`).toBe(maxParts);
        split.parts.forEach((part, idx) => {
          expect(part.startsWith(`(${idx + 1}/${split.parts.length}) `), `${interest}/${locale} part ${idx + 1}`).toBe(true);
          expect(infoTextPartUnits(part, "gsm7"), `${interest}/${locale} part ${idx + 1}`).toBeLessThanOrEqual(160);
          expect(part, `${interest}/${locale} part ${idx + 1} plain ASCII`).toMatch(/^[\x20-\x7e]+$/);
        });
        const joined = split.parts.map((p) => p.replace(/^\(\d+\/\d+\)\s+/, "")).join(" ");
        expect(joined, `${interest}/${locale} preserves words`).toBe(body);
        expect(hasInfoTextOptOut(split.parts[split.parts.length - 1]), `${interest}/${locale} STOP in last part`).toBe(true);
        // STOP line must be whole in the last part (and never split across earlier parts).
        expect(split.parts.slice(0, -1).some((p) => /\bSTOP\b/i.test(p)), `${interest}/${locale} STOP only in last part`).toBe(false);
        // Never splits inside links, phone number, or promo codes.
        expect(split.parts.some((p) => p.includes(PRICING_LINK)), `${interest}/${locale} pricing link whole`).toBe(true);
        expect(split.parts.some((p) => p.includes(prices.phone)), `${interest}/${locale} phone whole`).toBe(true);
        expect(split.parts.some((p) => p.includes(PROMO_CODES.monthly)), `${interest}/${locale} ${PROMO_CODES.monthly} whole`).toBe(true);
        expect(split.parts.some((p) => p.includes(PROMO_CODES.prepaid)), `${interest}/${locale} ${PROMO_CODES.prepaid} whole`).toBe(true);
      }
    }
  });

  it("omits labels on single-part GSM-7 and Unicode messages", () => {
    const shortGsm = "Hi Sam, check bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.";
    const resGsm = splitInfoText(shortGsm);
    expect(resGsm).toEqual({ encoding: "gsm7", partLimit: 160, parts: [shortGsm] });
    expect(resGsm.parts[0]).not.toMatch(/^\(1\/1\)/);

    const shortUnicode = "Hi Sam 👋 see bookfront.ca/demos Reply STOP to opt out.";
    const resUni = splitInfoText(shortUnicode);
    expect(resUni).toEqual({ encoding: "ucs2", partLimit: 70, parts: [shortUnicode] });
    expect(resUni.parts[0]).not.toMatch(/^\(1\/1\)/);
  });

  it("splits Unicode messages at <=70 UTF-16 units incl. labels, keeps STOP whole in the last part, and never splits codes/links/phones", () => {
    const unicodeMsg =
      "Hi 👋 it's Kimmi from Bookfront. Custom website + booking with CHRISTMAS50 at bookfront.ca/pricing or call (403) 713-1007 Reply STOP to opt out.";
    const split = splitInfoText(unicodeMsg);
    expect(split.encoding).toBe("ucs2");
    expect(split.partLimit).toBe(INFO_TEXT_UCS2_PART_LIMIT);
    expect(split.parts.length).toBeGreaterThan(1);
    split.parts.forEach((part, idx) => {
      expect(part.startsWith(`(${idx + 1}/${split.parts.length}) `)).toBe(true);
      expect(part.length, part).toBeLessThanOrEqual(70);
    });
    expect(split.parts[split.parts.length - 1]).toContain("Reply STOP to opt out.");
    expect(split.parts.some((p) => p.includes("CHRISTMAS50"))).toBe(true);
    expect(split.parts.some((p) => p.includes("bookfront.ca/pricing"))).toBe(true);
    expect(split.parts.some((p) => p.includes("(403) 713-1007"))).toBe(true);
  });
});
