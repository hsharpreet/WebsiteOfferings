import { describe, expect, it } from "vitest";
import { CONSENT_VERSION, makeConsent, parseConsent } from "@/lib/consent";

describe("parseConsent", () => {
  it("returns null for missing or empty input", () => {
    expect(parseConsent(null)).toBeNull();
    expect(parseConsent("")).toBeNull();
  });

  it("returns null for malformed JSON", () => {
    expect(parseConsent("{not json")).toBeNull();
  });

  it("returns null for a non-object payload", () => {
    expect(parseConsent("true")).toBeNull();
    expect(parseConsent('"nope"')).toBeNull();
  });

  it("returns null when the stored version is outdated (so we re-ask)", () => {
    const raw = JSON.stringify({ version: CONSENT_VERSION - 1, analytics: true, marketing: false, decidedAt: "2026-01-01T00:00:00.000Z" });
    expect(parseConsent(raw)).toBeNull();
  });

  it("returns null when analytics or marketing is not a boolean", () => {
    const raw = JSON.stringify({ version: CONSENT_VERSION, analytics: "yes", marketing: false, decidedAt: "2026-01-01T00:00:00.000Z" });
    expect(parseConsent(raw)).toBeNull();
    const noMarketing = JSON.stringify({ version: CONSENT_VERSION, analytics: true, decidedAt: "2026-01-01T00:00:00.000Z" });
    expect(parseConsent(noMarketing)).toBeNull();
  });

  it("parses a valid stored choice", () => {
    const raw = JSON.stringify({ version: CONSENT_VERSION, analytics: true, marketing: false, decidedAt: "2026-10-24T12:00:00.000Z" });
    expect(parseConsent(raw)).toEqual({
      version: CONSENT_VERSION,
      analytics: true,
      marketing: false,
      decidedAt: "2026-10-24T12:00:00.000Z",
    });
  });
});

describe("makeConsent", () => {
  it("records analytics and marketing separately", () => {
    const state = makeConsent(true, false, new Date("2026-10-24T12:00:00.000Z"));
    expect(state).toEqual({
      version: CONSENT_VERSION,
      analytics: true,
      marketing: false,
      decidedAt: "2026-10-24T12:00:00.000Z",
    });
  });

  it("round-trips through parseConsent", () => {
    const analyticsOnly = makeConsent(true, false, new Date("2026-10-24T12:00:00.000Z"));
    const both = makeConsent(true, true, new Date("2026-10-24T12:00:00.000Z"));
    const essential = makeConsent(false, false, new Date("2026-10-24T12:00:00.000Z"));
    expect(parseConsent(JSON.stringify(analyticsOnly))).toEqual(analyticsOnly);
    expect(parseConsent(JSON.stringify(both))).toEqual(both);
    expect(parseConsent(JSON.stringify(essential))).toEqual(essential);
  });
});
