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
  infoTextNoteLine,
  infoTextPrices,
  leadInfoMessage,
  leadsTextInfoEnabled,
  voipmsCannotText,
  type InfoTextLocale,
  type InfoTextPrices,
} from "@/lib/leads/text-info";
import { infoTextTooSoon } from "@/lib/leads/text-info-time";
import { AI_TILE, CANCEL, EXTRAS, PRICING, launchPrice, money } from "@/lib/pricing";
import { splitForSms } from "@/lib/sms";

const LINK = "bookfront.ca/demos";

describe("lead info text", () => {
  it("uses launch prices from lib/pricing.ts and no handwritten amounts", () => {
    const prices = infoTextPrices(LINK);
    expect(prices.monthly).toBe(money(PRICING.basicMonthlyLaunch));
    expect(prices.setup).toBe(money(PRICING.basicSetupLaunch));
    expect(prices.websiteMonthly).toBe(money(PRICING.basicMonthlyLaunch));
    expect(prices.websiteSetup).toBe(money(PRICING.basicSetupLaunch));
    expect(prices.bookingMonthly).toBe(money(PRICING.monthlyLaunch));
    expect(prices.bookingSetup).toBe(money(PRICING.setupLaunch));
    expect(prices.aiMonthly).toBe(money(launchPrice(AI_TILE.monthly)));
    expect(prices.aiSetup).toBe(money(launchPrice(AI_TILE.setup)));
    expect(prices.offPercent).toBe(PRICING.launchOffPercent);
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
    expect(custom).toContain("after 9 days");
    expect(custom).toContain("1 January 2099");
    expect(custom).toContain("403-000-0000");
    expect(custom).not.toContain(money(PRICING.basicMonthlyLaunch));
    expect(custom).not.toContain(money(PRICING.basicSetupLaunch));
    expect(custom).not.toContain(money(PRICING.monthlyLaunch));
    expect(custom).not.toContain(money(launchPrice(AI_TILE.setup)));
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
      expect(body).toContain(prices.promoEnds);
      expect(body).toContain(prices.phone);
      expect(body).toContain(String(prices.offPercent));
      expect(body).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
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
