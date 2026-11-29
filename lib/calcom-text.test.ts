import { describe, expect, it, vi } from "vitest";
import {
  CLIENT_CAL_SHOPS,
  bookfrontCalShop,
  calText,
  parseCalShopMapEnv,
  parseCalWebhook,
  processCalWebhook,
  signCalBody,
  verifyCalSignature,
  type CalDeps,
  type CalJob,
  type CalShopConfig,
} from "@/lib/calcom-text";

const SLUGS = ["15min"];

function body(over: Record<string, unknown> = {}, trigger = "BOOKING_CREATED") {
  return {
    triggerEvent: trigger,
    payload: {
      uid: "abc123UID",
      type: "15min",
      startTime: "2026-11-27T00:00:00.000Z",
      attendees: [{ name: "Sam", email: "s@example.com", phoneNumber: "+1 (403) 555-0123", language: { locale: "en" } }],
      ...over,
    },
  };
}

function job(over: Partial<CalJob> = {}): CalJob {
  return { event: "booked", uid: "abc123UID", startIso: "2026-11-27T00:00:00.000Z", phone: "+14035550123", lang: "en", ...over };
}

function deps(over: Partial<CalDeps> = {}): CalDeps {
  const seen = new Set<string>();
  return {
    isDemoBooking: async () => false,
    isOptedOut: async () => false,
    claim: async (k) => (seen.has(k) ? false : (seen.add(k), true)),
    release: async (k) => void seen.delete(k),
    setStatus: async () => {},
    send: vi.fn(async () => ({ ok: true, sid: "SM1" })),
    log: vi.fn(async () => {}),
    ...over,
  };
}

describe("signature", () => {
  it("accepts the right signature and rejects wrong, missing or empty-secret ones", () => {
    const raw = JSON.stringify(body());
    const good = signCalBody(raw, "s3cret");
    expect(verifyCalSignature(raw, "s3cret", good)).toBe(true);
    expect(verifyCalSignature(raw, "other", good)).toBe(false);
    expect(verifyCalSignature(raw + " ", "s3cret", good)).toBe(false);
    expect(verifyCalSignature(raw, "s3cret", null)).toBe(false);
    expect(verifyCalSignature(raw, "s3cret", "zz")).toBe(false);
    expect(verifyCalSignature(raw, "", good)).toBe(false);
  });
});

describe("parseCalWebhook", () => {
  it("maps the three triggers and reads phone and start", () => {
    for (const [t, e] of [["BOOKING_CREATED", "booked"], ["BOOKING_RESCHEDULED", "rescheduled"], ["BOOKING_CANCELLED", "cancelled"]] as const) {
      const r = parseCalWebhook(body({}, t), SLUGS);
      expect(r.kind).toBe("job");
      if (r.kind === "job") {
        expect(r.job.event).toBe(e);
        expect(r.job.phone).toBe("+14035550123");
      }
    }
  });
  it("ignores PING, other triggers, other event types and demo-shop bookings", () => {
    expect(parseCalWebhook({ triggerEvent: "PING", payload: {} }, SLUGS)).toEqual({ kind: "ignore", reason: "trigger" });
    expect(parseCalWebhook(body({}, "MEETING_ENDED"), SLUGS).kind).toBe("ignore");
    expect(parseCalWebhook(body({ type: "30min-client-haircut" }), SLUGS)).toEqual({ kind: "ignore", reason: "event_type" });
    expect(parseCalWebhook(body({ metadata: { source: "bookfront-demo-shop" } }), SLUGS)).toEqual({ kind: "ignore", reason: "demo_shop" });
    expect(parseCalWebhook(body({ uid: "" }), SLUGS)).toEqual({ kind: "ignore", reason: "bad_payload" });
  });
  it("finds the phone in booking-form answers and returns null when there is none", () => {
    const r = parseCalWebhook(
      body({ attendees: [{ name: "A", email: "a@b.c" }], responses: { attendeePhoneNumber: { value: "403-555-0188" } } }),
      SLUGS,
    );
    expect(r.kind === "job" && r.job.phone).toBe("+14035550188");
    const none = parseCalWebhook(body({ attendees: [{ name: "A", email: "a@b.c" }] }), SLUGS);
    expect(none.kind === "job" && none.job.phone).toBeNull();
  });
  it("picks the language from the attendee, else English", () => {
    const lang = (l: unknown) => {
      const r = parseCalWebhook(body({ attendees: [{ phoneNumber: "4035550123", language: l }] }), SLUGS);
      return r.kind === "job" ? r.job.lang : null;
    };
    expect(lang({ locale: "fr" })).toBe("fr");
    expect(lang({ locale: "es-MX" })).toBe("es");
    expect(lang("fr")).toBe("fr");
    expect(lang({ locale: "de" })).toBe("en");
    expect(lang(undefined)).toBe("en");
  });
});

describe("calText", () => {
  it("English texts are one segment, in Mountain time, with STOP and the reschedule link", () => {
    const t = calText("booked", "2026-11-27T00:00:00.000Z", "abc123UID", "en");
    // Alberta stays on UTC-6 from 2026-11-01 (see STATUS), so 00:00Z is 6 PM the day before.
    expect(t).toContain("Thu, Nov 26 at 6:00 PM MT");
    expect(t).toContain("https://cal.com/reschedule/abc123UID");
    expect(t).toContain("Reply STOP");
    expect(t.length).toBeLessThanOrEqual(160);
    expect(calText("rescheduled", "2026-11-27T00:00:00.000Z", "abc123UID", "en").length).toBeLessThanOrEqual(160);
    expect(calText("cancelled", "2026-11-27T00:00:00.000Z", "abc123UID", "en")).toContain("cancelled");
  });
  it("has French and Spanish copy for every event", () => {
    for (const ev of ["booked", "rescheduled", "cancelled"] as const) {
      expect(calText(ev, "2026-11-27T00:00:00.000Z", "u", "fr")).toContain("STOP pour");
      expect(calText(ev, "2026-11-27T00:00:00.000Z", "u", "es")).toContain("STOP para");
    }
  });
});

describe("processCalWebhook", () => {
  it("sends once and logs to sms_log", async () => {
    const d = deps();
    expect(await processCalWebhook(job(), d)).toBe("sent");
    expect(d.send).toHaveBeenCalledTimes(1);
    expect(d.log).toHaveBeenCalledWith(expect.objectContaining({ kind: "calcom_booked", to_phone: "+14035550123", ok: true }));
  });
  it("a duplicate delivery sends nothing the second time", async () => {
    const d = deps();
    await processCalWebhook(job(), d);
    expect(await processCalWebhook(job(), d)).toBe("duplicate");
    expect(d.send).toHaveBeenCalledTimes(1);
  });
  it("skips an opted-out number", async () => {
    const d = deps({ isOptedOut: async () => true });
    expect(await processCalWebhook(job(), d)).toBe("opted_out");
    expect(d.send).not.toHaveBeenCalled();
  });
  it("skips quietly when there is no phone", async () => {
    const d = deps();
    expect(await processCalWebhook(job({ phone: null }), d)).toBe("no_phone");
    expect(d.send).not.toHaveBeenCalled();
  });
  it("leaves demo-shop bookings to the demo shop", async () => {
    const d = deps({ isDemoBooking: async () => true });
    expect(await processCalWebhook(job(), d)).toBe("demo_shop");
    expect(d.send).not.toHaveBeenCalled();
  });
  it("a failed send frees the key so a retry can send; Twilio STOP block counts as opted out", async () => {
    const d = deps({ send: vi.fn().mockResolvedValueOnce({ ok: false, error: "unreachable" }).mockResolvedValue({ ok: true, sid: "SM2" }) });
    expect(await processCalWebhook(job(), d)).toBe("failed");
    expect(await processCalWebhook(job(), d)).toBe("sent");
    const blocked = deps({ send: vi.fn(async () => ({ ok: false, error: "21610" })) });
    expect(await processCalWebhook(job(), blocked)).toBe("opted_out");
  });
  it("French booking sends French text", async () => {
    const d = deps();
    await processCalWebhook(job({ lang: "fr" }), d);
    expect((d.send as ReturnType<typeof vi.fn>).mock.calls[0][1]).toContain("réservé");
  });
});

describe("per-shop Cal.com webhook routing (WEB-085 step 16)", () => {
  const SECOND_SHOP_BY_OWNER: CalShopConfig = {
    id: "maple-fade",
    shopName: "Maple Fade",
    ownerKeys: ["owner@maplefade.test", "maplefade"],
    senderEnvVar: "TWILIO_FROM_MAPLE_FADE",
    bookingHost: "maple-fade.bookfront.ca",
  };

  const THIRD_SHOP_BY_SLUG: CalShopConfig = {
    id: "pine-nails",
    shopName: "Pine Nails",
    eventSlugs: ["gel-manicure"],
    senderEnvVar: "TWILIO_FROM_PINE_NAILS",
    bookingHost: "pine-nails.bookfront.ca",
  };

  const SHOPS: CalShopConfig[] = [bookfrontCalShop(["15min"]), SECOND_SHOP_BY_OWNER, THIRD_SHOP_BY_SLUG];

  it("keeps live 855 behaviour unchanged for Bookfront's own 15min event", async () => {
    const parsed = parseCalWebhook(body({ organizer: { email: "harry@bookfront.ca", username: "bookfront" } }), SHOPS);
    expect(parsed.kind).toBe("job");
    if (parsed.kind !== "job") return;
    expect(parsed.job.shop?.id).toBe("bookfront");
    expect(parsed.job.shop?.isBookfrontCall).toBe(true);

    const d = deps();
    expect(await processCalWebhook(parsed.job, d)).toBe("sent");
    expect(d.send).toHaveBeenCalledTimes(1);
    const call = (d.send as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(call).toHaveLength(2); // No `from` override — uses TWILIO_FROM_NUMBER (855) directly.
    expect(call[1]).toMatch(/^Bookfront: your call with Harry is booked:/);
    expect(d.log).toHaveBeenCalledWith(expect.objectContaining({ kind: "calcom_booked" }));
  });

  it("matches a second shop by organizer email or username even when the event slug is 15min", () => {
    const byEmail = parseCalWebhook(
      body({ type: "15min", organizer: { email: "OWNER@MAPLEFADE.TEST" } }),
      SHOPS,
    );
    expect(byEmail.kind === "job" && byEmail.job.shop?.id).toBe("maple-fade");

    const byUsername = parseCalWebhook(
      body({ type: "haircut", organizer: { username: "maplefade" } }),
      SHOPS,
    );
    expect(byUsername.kind === "job" && byUsername.job.shop?.id).toBe("maple-fade");
  });

  it("matches a shop by event slug and ignores unmapped events", () => {
    const bySlug = parseCalWebhook(body({ type: "gel-manicure" }), SHOPS);
    expect(bySlug.kind === "job" && bySlug.job.shop?.id).toBe("pine-nails");

    const unknown = parseCalWebhook(body({ type: "other-event", organizer: { email: "stranger@example.com" } }), SHOPS);
    expect(unknown).toEqual({ kind: "ignore", reason: "event_type" });
  });

  it("formats second-shop texts with the shop's name in EN, FR and ES", () => {
    const enBooked = calText("booked", "2026-11-27T00:00:00.000Z", "u1", "en", SECOND_SHOP_BY_OWNER);
    expect(enBooked).toMatch(/^Maple Fade: your appointment is booked:/);
    expect(enBooked).not.toContain("Harry");
    expect(enBooked).not.toContain("Bookfront:");
    expect(enBooked.length).toBeLessThanOrEqual(160);

    const enCancel = calText("cancelled", "2026-11-27T00:00:00.000Z", "u1", "en", SECOND_SHOP_BY_OWNER);
    expect(enCancel).toContain("Maple Fade: your appointment");
    expect(enCancel).toContain("maple-fade.bookfront.ca");

    for (const ev of ["booked", "rescheduled", "cancelled"] as const) {
      expect(calText(ev, "2026-11-27T00:00:00.000Z", "u1", "fr", SECOND_SHOP_BY_OWNER)).toMatch(/^Maple Fade: votre rendez-vous/);
      expect(calText(ev, "2026-11-27T00:00:00.000Z", "u1", "es", SECOND_SHOP_BY_OWNER)).toMatch(/^Maple Fade: su cita/);
    }
  });

  it("sends from the second shop's resolved env sender and never falls back to 855 when unset", async () => {
    const parsed = parseCalWebhook(body({ type: "gel-manicure" }), SHOPS);
    expect(parsed.kind).toBe("job");
    if (parsed.kind !== "job") return;

    const fakeSender = "+14035550199";
    const d = deps({
      resolveSender: (envVar) => (envVar === "TWILIO_FROM_PINE_NAILS" ? fakeSender : undefined),
    });
    expect(await processCalWebhook(parsed.job, d)).toBe("sent");
    expect(d.send).toHaveBeenCalledWith("+14035550123", expect.stringMatching(/^Pine Nails: your appointment is booked:/), fakeSender);
    expect(d.log).toHaveBeenCalledWith(expect.objectContaining({ kind: "calcom_pine-nails_booked" }));

    // Unconfigured sender env var -> skipped cleanly as no_sender; never calls send (never uses 855).
    const missing = deps({ resolveSender: () => undefined });
    expect(await processCalWebhook(parsed.job, missing)).toBe("no_sender");
    expect(missing.send).not.toHaveBeenCalled();
  });

  it("parses CALCOM_SHOP_MAP safely and rejects raw phone numbers in senderEnvVar", () => {
    const raw = JSON.stringify([
      {
        id: "second-shop",
        shopName: "Second Shop",
        ownerKeys: ["Owner@Second.test"],
        senderEnvVar: "TWILIO_FROM_SECOND_SHOP",
        bookingHost: "second-shop.bookfront.ca",
      },
      {
        id: "bad-raw-number",
        shopName: "Bad Shop",
        eventSlugs: ["cut"],
        senderEnvVar: "+14035550100",
      },
    ]);
    const list = parseCalShopMapEnv(raw);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      id: "second-shop",
      shopName: "Second Shop",
      ownerKeys: ["owner@second.test"],
      senderEnvVar: "TWILIO_FROM_SECOND_SHOP",
      isBookfrontCall: false,
    });
    expect(parseCalShopMapEnv("not-json")).toEqual([]);
    // No sender phone numbers committed in CLIENT_CAL_SHOPS.
    for (const s of CLIENT_CAL_SHOPS) {
      expect(s.senderEnvVar).toMatch(/^[A-Z][A-Z0-9_]*$/);
    }
  });
});
