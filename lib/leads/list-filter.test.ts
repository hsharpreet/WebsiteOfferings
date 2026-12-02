import { describe, expect, it } from "vitest";
import { leadsListCopy } from "@/lib/i18n/leads-list";
import { LOCALES } from "@/lib/i18n/types";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/leads/types";
import {
  LEAD_LIST_FILTERS,
  leadActivityMs,
  leadListBucket,
  matches,
  sortForFilter,
  sortNewestFirst,
  type LeadListFilter,
} from "@/lib/leads/list-filter";

const DATE = "2026-12-08";

/** Where each status lands with a follow-up date and without one. `new` ignores the date. */
const EXPECTED: Record<LeadStatus, { bare: "to_call" | "follow_up" | "completed"; dated: "to_call" | "follow_up" | "completed" }> = {
  new: { bare: "to_call", dated: "to_call" },
  no_answer: { bare: "completed", dated: "follow_up" },
  call_back: { bare: "completed", dated: "follow_up" },
  interested: { bare: "completed", dated: "follow_up" },
  not_interested: { bare: "completed", dated: "completed" },
  do_not_call: { bare: "completed", dated: "completed" },
  customer: { bare: "completed", dated: "completed" },
};

describe("call list matches()", () => {
  it("lists the chips in order, with To call first", () => {
    expect([...LEAD_LIST_FILTERS]).toEqual(["to_call", "follow_up", "completed", "all"]);
  });

  it.each(LEAD_STATUSES)("places %s with and without a follow-up date", (status) => {
    const bare = { status, follow_up: null };
    const blank = { status, follow_up: "" };
    const dated = { status, follow_up: DATE };
    expect(leadListBucket(bare)).toBe(EXPECTED[status].bare);
    expect(leadListBucket(blank)).toBe(EXPECTED[status].bare);
    expect(leadListBucket(dated)).toBe(EXPECTED[status].dated);

    const filters: LeadListFilter[] = ["to_call", "follow_up", "completed"];
    for (const filter of filters) {
      expect(matches(bare, filter)).toBe(EXPECTED[status].bare === filter);
      expect(matches(dated, filter)).toBe(EXPECTED[status].dated === filter);
    }
    expect(matches(bare, "all")).toBe(true);
    expect(matches(dated, "all")).toBe(true);
  });

  it("keeps a no-answer lead off To call (the old bug)", () => {
    expect(matches({ status: "no_answer", follow_up: null }, "to_call")).toBe(false);
    expect(matches({ status: "no_answer", follow_up: DATE }, "to_call")).toBe(false);
    expect(matches({ status: "new", follow_up: null }, "to_call")).toBe(true);
  });

  it("puts every lead in exactly one list", () => {
    for (const status of LEAD_STATUSES) {
      for (const follow_up of [null, DATE]) {
        const lead = { status, follow_up };
        const hits = (["to_call", "follow_up", "completed"] as const).filter((filter) => matches(lead, filter));
        expect(hits).toEqual([leadListBucket(lead)]);
      }
    }
  });

  it("sorts Completed and Follow-ups by last call/update time newest first, keeping other lists in order", () => {
    const items = [
      { id: "oldest", last_called_at: "2026-12-01T10:00:00Z", updated_at: "2026-12-01T10:00:00Z" },
      { id: "updated-latest", last_called_at: "2026-12-01T11:00:00Z", updated_at: "2026-12-02T18:00:00Z" },
      { id: "called-mid", last_called_at: "2026-12-02T12:00:00Z", updated_at: null },
      { id: "no-time", last_called_at: null, updated_at: null },
    ];

    expect(sortNewestFirst(items).map((lead) => lead.id)).toEqual([
      "updated-latest",
      "called-mid",
      "oldest",
      "no-time",
    ]);
    expect(sortForFilter(items, "completed").map((lead) => lead.id)).toEqual([
      "updated-latest",
      "called-mid",
      "oldest",
      "no-time",
    ]);
    expect(sortForFilter(items, "follow_up").map((lead) => lead.id)).toEqual([
      "updated-latest",
      "called-mid",
      "oldest",
      "no-time",
    ]);
    expect(sortForFilter(items, "to_call").map((lead) => lead.id)).toEqual([
      "oldest",
      "updated-latest",
      "called-mid",
      "no-time",
    ]);
    expect(sortForFilter(items, "all").map((lead) => lead.id)).toEqual([
      "oldest",
      "updated-latest",
      "called-mid",
      "no-time",
    ]);
    expect(leadActivityMs({ last_called_at: null, updated_at: null })).toBe(-1);
  });
});

describe("call list copy", () => {
  it("has the chip labels, the move notes and the Interested badge in EN, FR and ES", () => {
    expect(LOCALES).toEqual(["en", "fr", "es"]);
    expect(leadsListCopy.en.filters).toEqual({
      to_call: "To call",
      follow_up: "Follow-ups",
      completed: "Completed",
      all: "All",
    });
    expect(leadsListCopy.en.moved.follow_up).toBe("Moved to Follow-ups");
    expect(leadsListCopy.en.moved.completed).toBe("Moved to Completed");
    expect(leadsListCopy.en.interested).toBe("Interested");
    expect(leadsListCopy.en.noAnswer).toBe("No answer / busy");
    expect(leadsListCopy.fr.noAnswer).toBe("Pas de réponse / occupé");
    expect(leadsListCopy.es.noAnswer).toBe("No contesta / ocupado");
    expect(leadsListCopy.en.searchPlaceholder).toBe("Search by phone or business name");
    expect(leadsListCopy.fr.searchPlaceholder).toBe("Rechercher par téléphone ou nom d'entreprise");
    expect(leadsListCopy.es.searchPlaceholder).toBe("Buscar por teléfono o nombre del negocio");

    const english = JSON.stringify(leadsListCopy.en.filters) + leadsListCopy.en.moved.follow_up + leadsListCopy.en.interested;
    for (const locale of ["fr", "es"] as const) {
      const copy = leadsListCopy[locale];
      for (const filter of LEAD_LIST_FILTERS) expect(copy.filters[filter].length).toBeGreaterThan(0);
      expect(copy.moved.follow_up.length).toBeGreaterThan(0);
      expect(copy.moved.completed.length).toBeGreaterThan(0);
      expect(copy.interested.length).toBeGreaterThan(0);
      const text = JSON.stringify(copy.filters) + copy.moved.follow_up + copy.interested;
      expect(text).not.toBe(english);
    }

    expect(leadsListCopy.en.summary(2, 4, 1)).toBe("2 new today · 4 to call · 1 follow-up due");
    expect(leadsListCopy.fr.summary(2, 4, 1)).toBe("2 nouveaux aujourd'hui · 4 à appeler · 1 suivi à faire");
    expect(leadsListCopy.es.summary(2, 4, 0)).toBe("2 nuevos hoy · 4 por llamar · 0 seguimientos pendientes");
  });
});
