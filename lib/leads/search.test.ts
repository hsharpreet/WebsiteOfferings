import { describe, expect, it } from "vitest";
import { indexLeadsForSearch, searchIndexedLeads, searchLeads, type SearchableLead } from "@/lib/leads/search";

function sample(over: Partial<SearchableLead> & { name: string }): SearchableLead & { id: string } {
  return {
    id: over.name.toLowerCase().replace(/\s+/g, "-"),
    phone: "(403) 555-0123",
    notes: "",
    status: "new",
    follow_up: null,
    category: "Barber",
    address: "100 Centre St",
    city: "Calgary",
    ...over,
  };
}

describe("leads cross-list search", () => {
  it("matches phone numbers regardless of formatting, +1 prefix, or last 7 / 10 digits", () => {
    const leads = [
      sample({ name: "Formatted Shop", phone: "(403) 555-0123", status: "new" }),
      sample({ name: "E164 Shop", phone: "+1 403 555 0123", status: "call_back", follow_up: "2026-12-10" }),
      sample({ name: "Plain Shop", phone: "4035550123", status: "no_answer" }),
      sample({ name: "Other Area Code", phone: "(587) 555-0123", status: "no_answer" }),
      sample({ name: "Unrelated Shop", phone: "(403) 555-9999", status: "new" }),
    ];

    const tenDigitQueries = [
      "4035550123",
      "(403) 555-0123",
      "403-555-0123",
      "403.555.0123",
      "+1 403 555 0123",
      "+1 (403) 555-0123",
      "1-403-555-0123",
    ];
    for (const q of tenDigitQueries) {
      expect(searchLeads(leads, q).map((r) => r.lead.name)).toEqual([
        "Formatted Shop",
        "E164 Shop",
        "Plain Shop",
      ]);
    }

    // Last 7 digits matches across area codes
    expect(searchLeads(leads, "555-0123").map((r) => r.lead.name)).toEqual([
      "Formatted Shop",
      "E164 Shop",
      "Plain Shop",
      "Other Area Code",
    ]);
    expect(searchLeads(leads, "5550123").map((r) => r.lead.name)).toEqual([
      "Formatted Shop",
      "E164 Shop",
      "Plain Shop",
      "Other Area Code",
    ]);

    // Partial +1 prefix while typing ("+1 403…")
    expect(searchLeads(leads, "+1 403").map((r) => r.lead.name)).toEqual([
      "Formatted Shop",
      "E164 Shop",
      "Plain Shop",
      "Unrelated Shop",
    ]);
  });

  it("matches alternate cell numbers saved inside notes", () => {
    const leads = [
      sample({
        name: "Landline Salon",
        phone: "(403) 555-0100",
        notes: "Called back from cell 587-555-0188; owner prefers texts there.",
        status: "call_back",
        follow_up: "2026-12-09",
      }),
      sample({
        name: "Other Shop",
        phone: "(403) 555-0200",
        notes: "Called on 2026-12-02",
        status: "no_answer",
      }),
    ];
    expect(searchLeads(leads, "5875550188").map((r) => r.lead.name)).toEqual(["Landline Salon"]);
    expect(searchLeads(leads, "555-0188").map((r) => r.lead.name)).toEqual(["Landline Salon"]);
  });

  it("matches business name, owner name, and notes case-insensitively without false phone matches", () => {
    const leads = [
      sample({ name: "Northline Barber", owner_name: "Marcus Vance", notes: "Asked for booking demo" }),
      sample({ name: "Studio 54 Nails", phone: "(403) 555-0199", notes: "Spoke to Priya, wants call back Friday" }),
      sample({ name: "Maple Dental", phone: "(403) 540-0100", notes: "Left voicemail with receptionist" }),
    ];

    expect(searchLeads(leads, "NORTHLINE").map((r) => r.lead.name)).toEqual(["Northline Barber"]);
    expect(searchLeads(leads, "marcus").map((r) => r.lead.name)).toEqual(["Northline Barber"]);
    expect(searchLeads(leads, "PRIYA").map((r) => r.lead.name)).toEqual(["Studio 54 Nails"]);
    expect(searchLeads(leads, "voicemail").map((r) => r.lead.name)).toEqual(["Maple Dental"]);
    // Alphanumeric query "Studio 54" must NOT match Maple Dental's phone containing "54"
    expect(searchLeads(leads, "Studio 54").map((r) => r.lead.name)).toEqual(["Studio 54 Nails"]);
  });

  it("searches across To call, Follow-ups, and Completed at once and tags each list", () => {
    const leads = [
      sample({ name: "Alpha Cuts", phone: "(403) 555-7777", status: "new" }),
      sample({ name: "Beta Cuts", phone: "403-555-7777", status: "call_back", follow_up: "2026-12-10" }),
      sample({ name: "Gamma Cuts", phone: "+14035557777", status: "no_answer", follow_up: null }),
    ];
    const results = searchLeads(leads, "555-7777");
    expect(results.map((r) => [r.lead.name, r.bucket])).toEqual([
      ["Alpha Cuts", "to_call"],
      ["Beta Cuts", "follow_up"],
      ["Gamma Cuts", "completed"],
    ]);
  });

  it("returns no results for an empty or whitespace-only query", () => {
    const leads = [sample({ name: "Ada Cuts", phone: "4035550123" })];
    expect(searchLeads(leads, "")).toEqual([]);
    expect(searchLeads(leads, "   \t\n  ")).toEqual([]);
  });

  it("stays fast when searching 3,000 leads", () => {
    const many: (SearchableLead & { id: string })[] = [];
    for (let i = 0; i < 3000; i += 1) {
      many.push(
        sample({
          name: `Calgary Shop ${i}`,
          phone: `(403) 555-${String(i).padStart(4, "0")}`,
          status: i % 3 === 0 ? "new" : i % 3 === 1 ? "call_back" : "no_answer",
          follow_up: i % 3 === 1 ? "2026-12-15" : null,
          notes: i === 2499 ? "Owner Harpreet called back" : "Standard outreach",
        }),
      );
    }
    const index = indexLeadsForSearch(many);
    const start = performance.now();
    const byPhone = searchIndexedLeads(index, "555-2499");
    const byNote = searchIndexedLeads(index, "harpreet");
    const elapsed = performance.now() - start;

    expect(byPhone.map((r) => r.lead.name)).toEqual(["Calgary Shop 2499"]);
    expect(byNote.map((r) => r.lead.name)).toEqual(["Calgary Shop 2499"]);
    expect(elapsed).toBeLessThan(100);
  });
});
