import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { intakeCopy } from "@/lib/i18n/intake";

const form = readFileSync(join(process.cwd(), "components/intake/IntakeForm.tsx"), "utf8");
const box = form.slice(form.indexOf("function SummaryCodeBox"), form.indexOf("function IncludedGuarantees"));

describe("P13 promo code box", () => {
  it("renders exactly one applied status line", () => {
    expect((box.match(/className="cfg-code-applied"/g) ?? []).length).toBe(1);
    expect(box).not.toContain("{promo.code} {c.sum.codeBoxApplied} ✓");
  });
  it("CHRISTMAS50 line reads once, in EN", () => {
    const line = intakeCopy.en.s2.code50Applied("CHRISTMAS50", 50, 12);
    expect(`✓ ${line}`).toBe("✓ CHRISTMAS50 applied: 50% off setup and your first 12 monthly payments");
    expect(line.match(/applied/g)?.length).toBe(1);
  });
  it("bundle line says setup and monthly the same way as the summary", () => {
    expect(intakeCopy.en.s2.bundleLine(2, 10, "$40", "$4.50")).toBe("Bundle: 2 products, extra 10% off −$40 setup, −$4.50/mo");
    expect(intakeCopy.fr.s2.bundleLine(2, 10, "40 $", "4,50 $")).toContain("mise en place");
  });
});
