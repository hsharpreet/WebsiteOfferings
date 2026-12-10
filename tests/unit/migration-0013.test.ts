import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Reads the SQL as text only: no database. The live checks are in docs/runbooks/apply-0013.md.
const sql = readFileSync(
  fileURLToPath(new URL("../../supabase/migrations/0013_inhouse_booking.sql", import.meta.url)),
  "utf8",
)
  .replace(/--.*$/gm, "")
  .replace(/\s+/g, " ")
  .toLowerCase();

describe("migration 0013: bookings", () => {
  it("enables row level security", () => {
    expect(sql).toContain("alter table bookings enable row level security");
    expect(sql).not.toContain("disable row level security");
  });

  it("makes double booking impossible with an exclusion constraint", () => {
    expect(sql).toContain("create extension if not exists btree_gist");
    expect(sql).toMatch(
      /exclude using gist \( slug with =, staff_id with =, during with && \) where \(status <> 'cancelled'\)/,
    );
  });

  it("keeps the manage token unique and the idempotency key unique per shop", () => {
    expect(sql).toContain("unique (token)");
    expect(sql).toContain("unique (slug, idempotency_key)");
  });

  it("gives browser roles no policy and no grant", () => {
    expect(sql).not.toContain("create policy");
    expect(sql).not.toMatch(/\bgrant\b/);
    expect(sql).toContain("revoke all on table bookings from anon, authenticated");
  });

  it("can be run twice", () => {
    expect(sql).toContain("create table if not exists bookings");
    expect(sql.match(/create index (?!if not exists)/g)).toBeNull();
  });
});
