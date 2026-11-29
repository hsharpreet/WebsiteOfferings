import { describe, expect, it } from "vitest";
import { reminderShopFromEnv, resolveReminderDispatch } from "@/lib/booking/reminder-shop";
import { runBookingReminders } from "@/lib/booking/reminders";
import { createMemoryRepo, saveBooking } from "@/lib/booking/save";
import { buildSmsConsent } from "@/lib/booking/sms-consent";
import { createFakeSmsSender, createMemorySmsStore } from "@/lib/booking/texts";
import type { CalShopConfig } from "@/lib/calcom-text";
import type { TenantSite } from "@/lib/site/types";

const h = (hours: number) => hours * 60;
const EIGHT_FIVE_FIVE = "+18557722650";
const start = new Date("2026-11-30T23:00:00.000Z");
const bookedAt = new Date("2026-11-28T18:00:00Z");

function site(slug: string, name: string): TenantSite {
  return {
    slug,
    name,
    wordmark: name,
    kind: "barbershop",
    timezone: "America/Edmonton",
    theme: "glass",
    isDemo: false,
    hours: [
      { weekday: 0, open: h(9), close: h(18) },
      { weekday: 1, open: h(9), close: h(18) },
      { weekday: 2, open: h(9), close: h(18) },
    ],
    closedDates: [],
    services: [{ id: "fade", name: "Fade", durationMin: 45, bufferMin: 0, priceCents: 4000 }],
    staff: [{ id: "a", name: "Ana", role: "Barber", serviceIds: ["fade"] }],
    content: {
      version: 1,
      hero: { headline: "", subheadline: "", ctaLabel: "" },
      about: { body: "" },
      reviews: { items: [] },
      faq: { items: [] },
      contact: { address: "", phone: "(403) 455-0100", mapQuery: "" },
    },
  };
}

const maple = site("maple-fade", "Wrong Maple Name");
const pine = site("pine-nails", "Wrong Pine Name");

const shops: CalShopConfig[] = [
  { id: "maple-fade", shopName: "Maple Fade", senderEnvVar: "TWILIO_FROM_MAPLE", isBookfrontCall: false },
  { id: "pine-nails", shopName: "Pine Nails", senderEnvVar: "TWILIO_FROM_PINE", isBookfrontCall: false },
];

describe("resolveReminderDispatch", () => {
  const read = (env: Record<string, string>) => (name: string) => env[name];

  it("uses each shop's name and sender, and never the 855", () => {
    const env = {
      TWILIO_FROM_MAPLE: "+15874550111",
      TWILIO_FROM_PINE: "+17804550122",
      TWILIO_FROM_NUMBER: EIGHT_FIVE_FIVE,
    };
    expect(resolveReminderDispatch(maple, shops, read(env))).toEqual({
      shopName: "Maple Fade",
      from: "+15874550111",
      ownSender: true,
    });
    expect(resolveReminderDispatch(pine, shops, read(env))).toEqual({
      shopName: "Pine Nails",
      from: "+17804550122",
      ownSender: true,
    });
  });

  it("skips a shop with no sender, the 855 env var, or the 855 number itself", () => {
    expect(resolveReminderDispatch(maple, shops, read({ TWILIO_FROM_NUMBER: EIGHT_FIVE_FIVE }))).toEqual({
      shopName: "Maple Fade",
      from: null,
      ownSender: true,
    });
    const asBookfront = [{ ...shops[0], senderEnvVar: "TWILIO_FROM_NUMBER" }];
    expect(resolveReminderDispatch(maple, asBookfront, read({ TWILIO_FROM_NUMBER: EIGHT_FIVE_FIVE })).from).toBeNull();
    expect(
      resolveReminderDispatch(maple, shops, read({ TWILIO_FROM_MAPLE: EIGHT_FIVE_FIVE, TWILIO_FROM_NUMBER: EIGHT_FIVE_FIVE })).from,
    ).toBeNull();
  });

  it("leaves a shop that is not in the map on the shared sender", () => {
    expect(resolveReminderDispatch(site("other", "Other Shop"), shops, () => "+15874550111")).toEqual({
      shopName: "Other Shop",
      from: null,
      ownSender: false,
    });
  });

  it("reads two shops from CALCOM_SHOP_MAP", () => {
    const env = {
      CALCOM_SHOP_MAP: JSON.stringify([
        { id: "maple-fade", shopName: "Maple Fade", eventSlugs: ["fade"], senderEnvVar: "TWILIO_FROM_MAPLE" },
        { id: "pine-nails", shopName: "Pine Nails", ownerKeys: ["pine@example.com"], senderEnvVar: "TWILIO_FROM_PINE" },
      ]),
      TWILIO_FROM_MAPLE: "+15874550111",
      TWILIO_FROM_PINE: "+17804550122",
      TWILIO_FROM_NUMBER: EIGHT_FIVE_FIVE,
    } as unknown as NodeJS.ProcessEnv;
    expect(reminderShopFromEnv(maple, env).from).toBe("+15874550111");
    expect(reminderShopFromEnv(pine, env).shopName).toBe("Pine Nails");
  });
});

describe("runBookingReminders for two shops", () => {
  async function book(
    repo: ReturnType<typeof createMemoryRepo>,
    getSite: (slug: string) => Promise<TenantSite | null>,
    input: { slug: string; phone: string; locale: "en" | "fr" | "es"; token: string; id: string; start: number },
  ) {
    const saved = await saveBooking(
      { repo, getSite, now: () => bookedAt, newToken: () => input.token, newId: () => input.id },
      {
        slug: input.slug,
        serviceId: "fade",
        staffId: "a",
        date: "2026-11-30",
        startMinutes: input.start,
        name: "Sam",
        phone: input.phone,
        email: "",
        smsConsent: buildSmsConsent(true, input.locale, bookedAt),
      },
    );
    expect(saved.ok).toBe(true);
  }

  it("sends EN, FR and ES from each shop's own number and not the 855", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const sender = createFakeSmsSender();
    const sites = new Map([[maple.slug, maple], [pine.slug, pine]]);
    const getSite = async (slug: string) => sites.get(slug) ?? null;
    const env: Record<string, string> = {
      TWILIO_FROM_MAPLE: "+15874550111",
      TWILIO_FROM_PINE: "+17804550122",
      TWILIO_FROM_NUMBER: EIGHT_FIVE_FIVE,
    };
    await book(repo, getSite, { slug: maple.slug, phone: "+14034550111", locale: "en", token: "tokEn", id: "idEn", start: h(17) });
    await book(repo, getSite, { slug: maple.slug, phone: "+14034550112", locale: "es", token: "tokEs", id: "idEs", start: h(15) });
    await book(repo, getSite, { slug: pine.slug, phone: "+14034550222", locale: "fr", token: "tokFr", id: "idFr", start: h(17) });

    const result = await runBookingReminders(
      {
        repo,
        smsStore,
        sender,
        getSite,
        resolveShop: (shop) => resolveReminderDispatch(shop, shops, (name) => env[name]),
      },
      new Date(start.getTime() - 24 * 60 * 60 * 1000),
    );

    expect(result).toEqual({ checked: 3, marked: 3, sent: 3, skippedNoSender: 0 });
    const froms = sender.sent.map((row) => row.from);
    expect(froms).not.toContain(EIGHT_FIVE_FIVE);
    expect(froms).not.toContain(undefined);
    const mapleTexts = sender.sent.filter((row) => row.from === "+15874550111");
    const pineTexts = sender.sent.filter((row) => row.from === "+17804550122");
    expect(mapleTexts).toHaveLength(2);
    expect(pineTexts).toHaveLength(1);
    expect(mapleTexts.map((row) => row.body).join("\n")).toContain("Bookfront for Maple Fade:");
    expect(mapleTexts.map((row) => row.body).join("\n")).toContain("Recordatorio:");
    expect(mapleTexts.map((row) => row.body).join("\n")).not.toContain("Wrong Maple Name");
    expect(pineTexts[0].body).toContain("Bookfront for Pine Nails:");
    expect(pineTexts[0].body).toContain("Rappel :");
  });

  it("does not send or mark a shop with no sender, then sends once the sender exists", async () => {
    const repo = createMemoryRepo();
    const smsStore = createMemorySmsStore();
    const sender = createFakeSmsSender();
    const getSite = async (slug: string) => (slug === pine.slug ? pine : null);
    await book(repo, getSite, { slug: pine.slug, phone: "+14034550222", locale: "en", token: "tokP", id: "idP", start: h(17) });
    const env: Record<string, string> = { TWILIO_FROM_NUMBER: EIGHT_FIVE_FIVE };
    const deps = {
      repo,
      smsStore,
      sender,
      getSite,
      resolveShop: (shop: TenantSite) => resolveReminderDispatch(shop, shops, (name) => env[name]),
    };
    const now = new Date(start.getTime() - 24 * 60 * 60 * 1000);

    const skipped = await runBookingReminders(deps, now);
    expect(skipped).toEqual({ checked: 1, marked: 0, sent: 0, skippedNoSender: 1 });
    expect(sender.sent).toHaveLength(0);

    env.TWILIO_FROM_PINE = "+17804550122";
    const sent = await runBookingReminders(deps, now);
    expect(sent).toEqual({ checked: 1, marked: 1, sent: 1, skippedNoSender: 0 });
    expect(sender.sent[0].from).toBe("+17804550122");
    expect(sender.sent[0].body).toContain("Bookfront for Pine Nails:");
  });
});
