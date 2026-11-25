import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
// Every verdict the code can write. Kept in step with SiteVerdict in lib/leads/analyse.ts (checked below).
const VERDICTS = ["none", "social_only", "broken", "unchecked", "outdated", "basic", "modern"];

describe("call_list.site_verdict constraint", () => {
  it("lists every SiteVerdict from analyse.ts", () => {
    const src = readFileSync(join(ROOT, "lib/leads/analyse.ts"), "utf8");
    const union = /export type SiteVerdict\s*=\s*([^;]+);/.exec(src)?.[1] ?? "";
    const found = [...union.matchAll(/"([a-z_]+)"/g)].map((m) => m[1]);
    expect([...found].sort()).toEqual([...VERDICTS].sort());
  });

  it("the latest migration that sets the check allows all of them", () => {
    const dir = join(ROOT, "supabase/migrations");
    const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
    const latest = files.filter((f) => /site_verdict\s+in\s*\(/.test(readFileSync(join(dir, f), "utf8"))).pop()!;
    const sql = readFileSync(join(dir, latest), "utf8");
    const list = /site_verdict\s+in\s*\(([^)]*)\)/.exec(sql)![1];
    const allowed = [...list.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    for (const v of VERDICTS) expect(allowed, `${latest} must allow ${v}`).toContain(v);
  });
});
