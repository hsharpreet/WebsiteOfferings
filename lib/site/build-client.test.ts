import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildClient, kindFromBusinessType, renderClientFile, registryLines } from "./build-client";
import { parseIntake } from "./intake";

const ROOT = path.resolve(__dirname, "..", "..");
const SCRIPT = path.join(ROOT, "scripts", "new-client.mjs");
const SAMPLE = path.join(ROOT, "docs", "playbook", "sample-intake.json");
const sampleRaw = () => JSON.parse(fs.readFileSync(SAMPLE, "utf8"));

let tmp: string;
beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "new-client-"));
});
afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

function run(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", cwd: ROOT });
}

describe("buildClient (WEB-085 step 5)", () => {
  it("sample intake is ready to build", () => {
    expect(parseIntake(sampleRaw()).problems).toEqual([]);
  });

  it("builds a simple-look TenantSite for the Website plan, noindex by default", () => {
    const { site } = buildClient(parseIntake(sampleRaw()).intake);
    expect(site.slug).toBe("sample-salon");
    expect(site.kind).toBe("salon");
    expect(site.timezone).toBe("America/Edmonton");
    expect(site.simple?.booking).toBe(false);
    expect(site.simple?.accent).toBe("#3F6B53");
    expect(site.indexable).toBeUndefined();
    expect(site.phoneE164).toBe("+14035550100");
    expect(site.hours.map((h) => h.weekday)).toEqual([2, 3, 4, 5, 6]);
    expect(site.hours.find((h) => h.weekday === 4)).toEqual({ weekday: 4, open: 600, close: 1200 });
    expect(site.services).toHaveLength(3);
    expect(site.services[0]).toMatchObject({ id: "women-s-cut", priceCents: 6500, bufferMin: 5, blurb: "Wash, cut and blow-dry." });
    expect(site.staff[0]).toMatchObject({ name: "Alex Sample", role: "Owner and stylist" });
    expect(site.staff[0].serviceIds).toEqual(site.services.map((s) => s.id));
    expect(site.closedDates).toEqual(["2026-12-25", "2026-12-26", "2027-01-01"]);
  });

  it("uses the animated look for a Booking plan when the type has a theme, simple when it does not", () => {
    const booking = { ...sampleRaw(), plan: "booking", bookingUrl: "https://cal.com/sample/cut", smsConsent: true, smsSenderName: "Sample Salon" };
    const parsed = parseIntake(booking);
    expect(parsed.problems).toEqual([]);
    const themed = buildClient(parsed.intake).site;
    expect(themed.simple).toBeUndefined();
    expect(themed.bookingUrl).toBe("https://cal.com/sample/cut");

    const other = parseIntake({ ...booking, businessType: "Pet grooming" });
    const plain = buildClient(other.intake).site;
    expect(plain.kind).toBe("other");
    expect(plain.simple?.booking).toBe(true);
  });

  it("maps business types to kinds", () => {
    expect(kindFromBusinessType("Barbershop")).toBe("barbershop");
    expect(kindFromBusinessType("Nail studio")).toBe("nail_studio");
    expect(kindFromBusinessType("Dental clinic")).toBe("dental");
    expect(kindFromBusinessType("Auto detailing")).toBe("auto_detailing");
    expect(kindFromBusinessType("Bakery")).toBe("other");
  });

  it("renders a file that exports the constant and prints the two registry lines", () => {
    const built = buildClient(parseIntake(sampleRaw()).intake);
    expect(renderClientFile(built)).toContain("export const sampleSalon: TenantSite =");
    const [imp, entry] = registryLines(built);
    expect(imp).toBe('import { sampleSalon } from "@/lib/clients/sample-salon";');
    expect(entry).toContain("[sampleSalon.slug]: sampleSalon");
  });
});

describe("scripts/new-client.mjs (WEB-085 steps 5 and 6)", () => {
  it("writes lib/clients/<slug>.ts into the chosen folder and prints the registry lines", () => {
    const out = path.join(tmp, "clients");
    const r = run([SAMPLE, "--out", out, "--no-assets"]);
    expect(r.status, r.stderr).toBe(0);
    const text = fs.readFileSync(path.join(out, "sample-salon.ts"), "utf8");
    expect(text).toContain('import type { TenantSite } from "@/lib/site/types";');
    expect(text).toContain("export const sampleSalon: TenantSite =");
    expect(text).not.toContain('"indexable"');
    expect(r.stdout).toContain('import { sampleSalon } from "@/lib/clients/sample-salon";');
    expect(r.stdout).toContain("CLIENT_TENANTS");
  });

  it("refuses to overwrite unless --force", () => {
    const out = path.join(tmp, "clients");
    expect(run([SAMPLE, "--out", out, "--no-assets"]).status).toBe(0);
    const again = run([SAMPLE, "--out", out, "--no-assets"]);
    expect(again.status).toBe(1);
    expect(again.stderr).toContain("--force");
    expect(run([SAMPLE, "--out", out, "--no-assets", "--force"]).status).toBe(0);
  });

  it("stops and lists what is missing when the intake is not ready", () => {
    const bad = path.join(tmp, "bad.json");
    fs.writeFileSync(bad, JSON.stringify({ businessName: "No Team Shop" }));
    const r = run([bad, "--out", path.join(tmp, "clients"), "--no-assets"]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("not ready");
    expect(fs.existsSync(path.join(tmp, "clients"))).toBe(false);
  });

  it("copies the logo into public/clients/<slug>/ and never reads outside the intake folder", () => {
    const dir = path.join(tmp, "intake");
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, "logo.png"), "fake");
    fs.writeFileSync(path.join(tmp, "secret.png"), "secret");
    const intake = path.join(dir, "intake.json");
    fs.writeFileSync(intake, JSON.stringify({ ...sampleRaw(), logo: "logo.png", photos: ["../secret.png"] }));
    const pub = path.join(tmp, "public");
    const r = run([intake, "--out", path.join(tmp, "clients"), "--public", pub]);
    expect(r.status, r.stderr).toBe(0);
    expect(fs.readFileSync(path.join(pub, "sample-salon", "logo.png"), "utf8")).toBe("fake");
    expect(fs.existsSync(path.join(pub, "sample-salon", "photo-1.jpg"))).toBe(false);
    expect(fs.existsSync(path.join(pub, "sample-salon", "secret.png"))).toBe(false);
  });
});
