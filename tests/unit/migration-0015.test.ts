import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Reads the SQL as text only: no database. The live checks are in docs/runbooks/apply-0015.md.
const sql = readFileSync(
  fileURLToPath(new URL("../../supabase/migrations/0015_booking_sms_optouts.sql", import.meta.url)),
  "utf8",
)
  .replace(/--.*$/gm, "")
  .replace(/\s+/g, " ")
  .toLowerCase();

const TABLES = ["booking_sms_optouts", "booking_sms_pending"];

describe("migration 0015: booking text opt-outs", () => {
  it("enables row level security on both tables", () => {
    for (const t of TABLES) expect(sql).toContain(`alter table ${t} enable row level security`);
    expect(sql).not.toContain("disable row level security");
  });

  it("keys an opt-out on shop line + client phone", () => {
    expect(sql).toContain("primary key (shop_line, client_phone)");
  });

  it("gives browser roles no policy and no grant", () => {
    expect(sql).not.toContain("create policy");
    expect(sql).not.toMatch(/\bgrant\b/);
    for (const t of TABLES) expect(sql).toContain(`revoke all on table ${t} from anon, authenticated`);
  });

  it("can be run twice and drops nothing", () => {
    for (const t of TABLES) expect(sql).toContain(`create table if not exists ${t}`);
    expect(sql).not.toMatch(/\b(drop|delete|truncate)\b/);
  });
});
