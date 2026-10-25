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
    const raw = JSON.stringify({ version: CONSENT_VERSION - 1, analytics: true, decidedAt: "2026-01-01T00:00:00.000Z" });
    expect(parseConsent(raw)).toBeNull();
  });

  it("returns null when analytics is not a boolean", () => {
    const raw = JSON.stringify({ version: CONSENT_VERSION, analytics: "yes", decidedAt: "2026-01-01T00:00:00.000Z" });
    expect(parseConsent(raw)).toBeNull();
  });

  it("parses a valid stored choice", () => {
    const raw = JSON.stringify({ version: CONSENT_VERSION, analytics: false, decidedAt: "2026-10-24T12:00:00.000Z" });
    expect(parseConsent(raw)).toEqual({
      version: CONSENT_VERSION,
      analytics: false,
      decidedAt: "2026-10-24T12:00:00.000Z",
    });
  });
});

describe("makeConsent", () => {
  it("records the choice with the current version and an ISO timestamp", () => {
    const state = makeConsent(true, new Date("2026-10-24T12:00:00.000Z"));
    expect(state).toEqual({ version: CONSENT_VERSION, analytics: true, decidedAt: "2026-10-24T12:00:00.000Z" });
  });

  it("round-trips through parseConsent", () => {
    const state = makeConsent(false, new Date("2026-10-24T12:00:00.000Z"));
    expect(parseConsent(JSON.stringify(state))).toEqual(state);
  });
});
