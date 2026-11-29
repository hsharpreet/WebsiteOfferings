import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseIntake } from "@/lib/site/intake";
import {
  buildTestCallSheet,
  factsFromIntake,
  factsFromTenant,
  parseTestCallArgs,
} from "@/lib/site/test-call-sheet";
import type { TenantSite } from "@/lib/site/types";

const ROOT = path.resolve(__dirname, "..", "..");
const SCRIPT = path.join(ROOT, "scripts", "test-call-sheet.mjs");
const SAMPLE = path.join(ROOT, "docs", "playbook", "sample-intake.json");

function sampleShop(overrides: Record<string, unknown> = {}) {
  const raw = { ...JSON.parse(fs.readFileSync(SAMPLE, "utf8")), ...overrides };
  const { intake, problems } = parseIntake(raw);
  return factsFromIntake(intake, "docs/playbook/sample-intake.json", problems);
}

function run(args: string[]) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", cwd: ROOT });
}

describe("parseTestCallArgs", () => {
  it("reads the slug, --intake and --out", () => {
    expect(parseTestCallArgs(["sample-salon"])).toEqual({ slug: "sample-salon", intake: "", out: "" });
    expect(parseTestCallArgs(["royal-fades", "--intake", "a.json", "--out", "out.md"])).toEqual({
      slug: "royal-fades",
      intake: "a.json",
      out: "out.md",
    });
    expect(() => parseTestCallArgs([])).toThrow(/Usage/);
    expect(() => parseTestCallArgs(["--out"])).toThrow(/--out/);
    expect(() => parseTestCallArgs(["../etc"])).toThrow(/slug/);
    expect(() => parseTestCallArgs(["Sample Salon"])).toThrow(/slug/);
  });
});

describe("buildTestCallSheet", () => {
  it("fills the ten calls from the sample intake", () => {
    const sheet = buildTestCallSheet(sampleShop());
    expect(sheet).toContain("# Test calls — Sample Salon");
    expect(sheet).toContain("docs/playbook/sample-intake.json");
    expect(sheet).toContain("(855) 772-2650");
    expect(sheet).toContain("Women's cut — 60 min — $65");
    expect(sheet).toContain("(403) 555-0100");
    expect(sheet).toContain("Tuesday: 10am–6pm");
    expect(sheet).toContain("Monday: Closed");
    expect(sheet).toContain("Tuesday at 11am");
    expect(sheet).toContain("Wednesday at 11am");
    expect(sheet).toContain("Call on Monday (the sheet says closed)");
    expect(sheet).toContain("says the shop is closed once, then still books");
    expect(sheet).toContain("French is not on file");
    expect(sheet).toContain("Spanish is not on file");
    expect(sheet).toContain("### 8. Second caller while busy");
    expect(sheet).toContain("### 9. Third call while two are busy");
    expect(sheet).toContain("### 4. Wrong number");
    expect(sheet).toContain("### 10. Price, address, and are you a real person?");
    expect(sheet).toContain("$65");
    expect(sheet).toContain("123 Sample Street SW, Calgary, AB T2P 0A0");
    expect(sheet).toContain("docs/test-reports/ai-test-calls/sample-salon.md");
    expect(sheet).toContain("| 1 | Book |");
    expect(sheet).toContain("| 10 | Price and address |");
    expect(sheet).not.toContain("fetch(");
  });

  it("expects French when the shop asked for it, and a message when after-hours is message-only", () => {
    const sheet = buildTestCallSheet(
      sampleShop({ plan: "ai", languages: ["English", "French"], afterHours: "message" }),
    );
    expect(sheet).toContain("Custom AI Receptionist");
    expect(sheet).toContain("French is on file");
    expect(sheet).toContain("Spanish is not on file");
    expect(sheet).toContain("takes a message");
    expect(sheet).not.toContain("then still books the next open time");
  });

  it("reads a client file that has no intake", () => {
    const site = {
      slug: "royal-fades",
      name: "Royal Fades Barbershop",
      wordmark: "Royal Fades",
      kind: "barbershop",
      timezone: "America/Edmonton",
      theme: "glass",
      isDemo: false,
      hours: [{ weekday: 2, open: 600, close: 1140 }],
      closedDates: ["2026-12-25"],
      services: [{ id: "fresh-fade", name: "Fresh fade", durationMin: 45, bufferMin: 0, priceCents: 4000 }],
      staff: [],
      content: {
        version: 1,
        hero: { headline: "Hi", subheadline: "There", ctaLabel: "Book" },
        about: { body: "About" },
        reviews: { items: [] },
        faq: { items: [] },
        contact: { address: "180 Chelsea Common, Chestermere, AB", phone: "(250) 524-0786", mapQuery: "Chestermere" },
      },
    } satisfies TenantSite;
    const sheet = buildTestCallSheet(factsFromTenant(site, "lib/clients/royal-fades.ts"));
    expect(sheet).toContain("Royal Fades Barbershop");
    expect(sheet).toContain("Fresh fade — 45 min — $40");
    expect(sheet).toContain("(250) 524-0786");
    expect(sheet).toContain("Tuesday: 10am–7pm");
    expect(sheet).toContain("Sunday: Closed");
    expect(sheet).toContain("Languages are not in the client file");
    expect(sheet).toContain("After-hours choice is not in the client file");
    expect(sheet).toContain("25 December 2026");
  });
});

describe("scripts/test-call-sheet.mjs", () => {
  it("makes no network call", () => {
    const src = fs.readFileSync(SCRIPT, "utf8");
    expect(src).not.toMatch(/retellai\.com|fetch\(|TWILIO|cloudflare\.com|process\.env/);
    expect(src).toContain("buildTestCallSheet");
  });

  it("prints the sample shop from its slug", () => {
    const res = run(["sample-salon"]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("# Test calls — Sample Salon");
    expect(res.stdout).toContain("docs/playbook/sample-intake.json");
    expect(res.stdout).not.toContain("docs\\playbook");
    expect(res.stdout).toContain("Women's cut — 60 min — $65");
    expect(res.stdout).toContain("### 8. Second caller while busy");
  }, 30000);

  it("prints a client file when no intake matches", () => {
    const res = run(["royal-fades"]);
    expect(res.status).toBe(0);
    expect(res.stdout).toContain("# Test calls — Royal Fades Barbershop");
    expect(res.stdout).toContain("lib/clients/royal-fades.ts");
    expect(res.stdout).toContain("Fresh fade — 45 min — $40");
  }, 30000);

  it("refuses a missing shop, a mismatched intake, and a write outside the project", () => {
    const missing = run(["no-such-shop"]);
    expect(missing.status).toBe(1);
    expect(missing.stderr).toMatch(/No shop file/);

    const mismatch = run(["royal-fades", "--intake", SAMPLE]);
    expect(mismatch.status).toBe(1);
    expect(mismatch.stderr).toMatch(/sample-salon/);

    const outside = path.join(os.tmpdir(), "sheet.md");
    const refused = run(["sample-salon", "--out", outside]);
    expect(refused.status).toBe(1);
    expect(refused.stderr).toMatch(/outside this project/);
    expect(fs.existsSync(outside)).toBe(false);
  }, 30000);
});
