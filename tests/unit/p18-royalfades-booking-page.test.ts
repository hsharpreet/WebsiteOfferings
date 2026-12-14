import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { royalFades } from "@/lib/clients/royal-fades";
import { PROFILE_BY_SLUG, royalFadesProfile } from "@/lib/demo/royal-fades-profile";

const ROOT = path.resolve(__dirname, "..", "..");
const read = (...p: string[]) => fs.readFileSync(path.join(ROOT, ...p), "utf8");

describe("P18 Royal Fades booking page", () => {
  it("every grouped service exists and every service is listed once", () => {
    const grouped = royalFadesProfile.groups.flatMap((g) => g.serviceIds);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect([...grouped].sort()).toEqual(royalFades.services.map((s) => s.id).sort());
    expect(royalFadesProfile.groups.map((g) => g.key)).toEqual(["cuts", "beard", "kids", "combos"]);
  });

  it("has three barbers, each able to do at least one service, with EN + FR specialty", () => {
    expect(royalFades.staff).toHaveLength(3);
    for (const m of royalFades.staff) {
      expect(m.serviceIds.length).toBeGreaterThan(0);
      expect(royalFadesProfile.specialty[m.id]?.en).toBeTruthy();
      expect(royalFadesProfile.specialty[m.id]?.fr).toBeTruthy();
    }
  });

  it("uses a local cover image and the shop phone, and the slug maps to the profile", () => {
    expect(fs.existsSync(path.join(ROOT, "public", royalFadesProfile.cover))).toBe(true);
    expect(royalFadesProfile.cover.startsWith("/")).toBe(true);
    expect(royalFades.content.contact.phone).toContain("713-1007");
    expect(PROFILE_BY_SLUG[royalFades.slug]).toBe(royalFadesProfile);
  });

  it("page has no reviews section, keeps the Bookfront footer, and the home phone points at it", () => {
    const page = read("components", "booking", "ShopBookingPage.tsx");
    expect(page).not.toMatch(/review/i);
    expect(page).toContain("Booking by Bookfront");
    expect(page).toContain("Réservation par Bookfront");
    expect(read("components", "portal", "PhoneBookingDemo.tsx")).toContain('href="/book/royal-fades"');
  });
});
