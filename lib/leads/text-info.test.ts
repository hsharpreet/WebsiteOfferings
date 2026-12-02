import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { smsSegments } from "@/lib/booking/texts";
import { leadsListCopy } from "@/lib/i18n/leads-list";
import {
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
} from "@/lib/leads/text-info";
import { infoTextTooSoon } from "@/lib/leads/text-info-time";
import { CANCEL, PRICING, money } from "@/lib/pricing";
import { splitForSms } from "@/lib/sms";

const LINK = "bookfront.ca/demos";

describe("lead info text", () => {
  it("uses launch prices from lib/pricing.ts and no handwritten amounts", () => {
    const prices = infoTextPrices(LINK);
    expect(prices.monthly).toBe(money(PRICING.basicMonthlyLaunch));
    expect(prices.setup).toBe(money(PRICING.basicSetupLaunch));
    expect(prices.offPercent).toBe(PRICING.launchOffPercent);
    expect(prices.cancelDays).toBe(CANCEL.days);

    const src = readFileSync(join(process.cwd(), "lib/leads/text-info.ts"), "utf8");
    expect(src).not.toMatch(/\$\d/);

    const custom = leadInfoMessage("en", { monthly: "$17", setup: "$333", offPercent: 41, cancelDays: 9, link: LINK });
    expect(custom).toContain("$17/mo");
    expect(custom).toContain("$333");
    expect(custom).toContain("41%");
    expect(custom).toContain("after 9 days");
    expect(custom).not.toContain(money(PRICING.basicMonthlyLaunch));
    expect(custom).not.toContain(money(PRICING.basicSetupLaunch));
  });

  it("stays within 3 GSM-7 segments in EN, FR and ES, with STOP and the demo link", () => {
    const prices = infoTextPrices(LINK);
    for (const locale of ["en", "fr", "es"] as InfoTextLocale[]) {
      const body = leadInfoMessage(locale, prices);
      const seg = smsSegments(body);
      expect(seg.encoding, body).toBe("gsm7");
      expect(seg.segments, `${locale} ${seg.units}`).toBeLessThanOrEqual(3);
      expect(seg.segments, locale).toBeGreaterThan(0);
      expect(splitForSms(body).length, locale).toBeLessThanOrEqual(3);
      expect(body).toContain("STOP");
      expect(body).toContain(LINK);
      expect(body).toContain(prices.monthly);
      expect(body).toContain(prices.setup);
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
