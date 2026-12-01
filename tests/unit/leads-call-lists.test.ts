// @vitest-environment jsdom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LeadsView } from "@/components/leads/LeadsView";
import { LocaleProvider } from "@/lib/i18n/context";
import type { Lead, LeadStatus } from "@/lib/leads/types";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next/link", () => ({
  default: ({ href, className, children }: { href: string; className?: string; children: ReactNode }) =>
    createElement("a", { href, className }, children),
}));

function lead(over: Partial<Lead> & { id: string; name: string; status: LeadStatus }): Lead {
  return {
    category: "Barber",
    phone: "4035550100",
    address: "1 Street",
    city: "Calgary",
    website: "",
    maps_url: "",
    rating: 4.5,
    review_count: 12,
    site_verdict: "none",
    site_summary: "No website",
    site_platform: "",
    site_year: null,
    site_report: {},
    pointers: ["No online booking."],
    opening_line: "Clients cannot book online.",
    score: 80,
    notes: "",
    follow_up: null,
    last_called_at: null,
    batch_date: "2026-11-01",
    ...over,
  };
}

let rows: Lead[] = [];
let container: HTMLDivElement;
let root: Root;

function json(body: unknown, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

beforeEach(() => {
  rows = [];
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const path = String(url);
    if (path.includes("/api/leads/daily")) {
      return json({ available: true, paused: false, count: 0, updatedAt: null, updatedBy: null });
    }
    if (init?.method === "PATCH") {
      const body = JSON.parse(String(init.body)) as { id: string; status: LeadStatus; notes: string; followUp: string };
      const current = rows.find((row) => row.id === body.id);
      const saved = { ...current, status: body.status, notes: body.notes, follow_up: body.followUp || null } as Lead;
      rows = rows.map((row) => (row.id === saved.id ? saved : row));
      return json({ lead: saved });
    }
    return json({ leads: rows, types: ["barber"], defaultCity: "Calgary" });
  }));
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  localStorage.clear();
  vi.unstubAllGlobals();
});

async function shown() {
  localStorage.setItem("bookfront_locale", localStorage.getItem("bookfront_locale") ?? "en");
  await act(async () => {
    root.render(createElement(LocaleProvider, null, createElement(LeadsView)));
  });
  for (let i = 0; i < 8; i += 1) {
    await act(async () => {
      await Promise.resolve();
    });
  }
}

function chipText(): string[] {
  return [...container.querySelectorAll(".leads-filters button")].map((button) => button.textContent ?? "");
}

function setControl(element: HTMLSelectElement | HTMLInputElement, value: string) {
  const prototype = element instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  act(() => {
    setter?.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("call list chips", () => {
  it("drops a saved no-answer lead from To call and says where it went", async () => {
    rows = [
      lead({ id: "ada", name: "Ada Cuts", status: "new" }),
      lead({ id: "bea", name: "Bea Salon", status: "no_answer" }),
    ];
    await shown();

    expect(chipText()).toEqual(["To call (1)", "Follow-ups (0)", "Completed (1)", "All (2)"]);
    expect(container.querySelector(".leads-list")?.textContent).toContain("Ada Cuts");
    expect(container.querySelector(".leads-list")?.textContent).not.toContain("Bea Salon");
    expect(chipText().join(" ")).not.toContain("Interested");

    const card = container.querySelector(".leads-card") as HTMLElement;
    act(() => {
      (card.querySelector(".leads-head") as HTMLButtonElement).click();
    });
    setControl(card.querySelector("select") as HTMLSelectElement, "no_answer");
    const save = [...card.querySelectorAll("button")].find((button) => button.textContent === "Save") as HTMLButtonElement;
    expect(save.disabled).toBe(false);
    await act(async () => {
      save.click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }

    expect(container.querySelector(".leads-moved")?.textContent).toBe("Ada Cuts: Moved to Completed");
    expect(container.querySelector(".leads-list")?.textContent ?? "").not.toContain("Ada Cuts");
    expect(chipText()).toEqual(["To call (0)", "Follow-ups (0)", "Completed (2)", "All (2)"]);
  });

  it("moves a no-answer with a date to Follow-ups, soonest date first", async () => {
    rows = [
      lead({ id: "ada", name: "Ada Cuts", status: "new" }),
      lead({ id: "cam", name: "Cam Cuts", status: "call_back", follow_up: "2026-12-20" }),
    ];
    await shown();

    const card = container.querySelector(".leads-card") as HTMLElement;
    act(() => {
      (card.querySelector(".leads-head") as HTMLButtonElement).click();
    });
    setControl(card.querySelector("select") as HTMLSelectElement, "no_answer");
    setControl(card.querySelector("input[type=date]") as HTMLInputElement, "2026-12-02");
    const save = [...card.querySelectorAll("button")].find((button) => button.textContent === "Save") as HTMLButtonElement;
    await act(async () => {
      save.click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }

    expect(container.querySelector(".leads-moved")?.textContent).toBe("Ada Cuts: Moved to Follow-ups");
    expect(chipText()[0]).toBe("To call (0)");
    expect(chipText()[1]).toBe("Follow-ups (2)");

    act(() => {
      ([...container.querySelectorAll(".leads-filters button")].find((button) => button.textContent?.startsWith("Follow-ups")) as HTMLButtonElement).click();
    });
    const names = [...container.querySelectorAll(".leads-head strong")].map((node) => node.textContent);
    expect(names).toEqual(["Ada Cuts", "Cam Cuts"]);
  });

  it("shows an Interested badge on Completed in EN, FR and ES, and no Interested chip", async () => {
    rows = [lead({ id: "dee", name: "Dee Nails", status: "interested" })];
    const seen: Record<string, string> = {};
    for (const locale of ["en", "fr", "es"] as const) {
      localStorage.setItem("bookfront_locale", locale);
      await shown();
      expect(chipText().some((label) => label.startsWith("Interested"))).toBe(false);
      const completed = [...container.querySelectorAll(".leads-filters button")].find((button) => /\(1\)$/.test(button.textContent ?? "") && !button.textContent?.startsWith("All") && !button.textContent?.startsWith("Tous") && !button.textContent?.startsWith("Todos"));
      act(() => {
        (completed as HTMLButtonElement).click();
      });
      seen[locale] = container.querySelector(".leads-status.is-interested")?.textContent ?? "";
      act(() => {
        root.unmount();
      });
      root = createRoot(container);
    }
    expect(seen).toEqual({ en: "Interested", fr: "Intéressé", es: "Interesado" });
  });

  it("puts the call result before what to offer", async () => {
    rows = [lead({
      id: "ada",
      name: "Ada Cuts",
      status: "new",
      site_report: { offer: "website", offerWhy: "No site of their own." },
    })];
    await shown();
    const card = container.querySelector(".leads-card") as HTMLElement;
    act(() => {
      (card.querySelector(".leads-head") as HTMLButtonElement).click();
    });
    const body = card.querySelector(".leads-body") as HTMLElement;
    const result = body.querySelector(".leads-result") as HTMLElement;
    const offer = [...body.querySelectorAll("h3")].find((heading) => heading.textContent === "What to offer") as HTMLElement;
    const address = body.querySelector(".leads-sub") as HTMLElement;
    expect(result.querySelector("select")).toBeTruthy();
    expect(result.textContent).toContain("Save");
    expect(result.querySelector('option[value="no_answer"]')?.textContent).toBe("No answer / busy");
    expect(address.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(result.compareDocumentPosition(offer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("labels no answer or busy in EN, FR and ES", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    const seen: Record<string, string> = {};
    for (const locale of ["en", "fr", "es"] as const) {
      localStorage.setItem("bookfront_locale", locale);
      await shown();
      const card = container.querySelector(".leads-card") as HTMLElement;
      act(() => {
        (card.querySelector(".leads-head") as HTMLButtonElement).click();
      });
      seen[locale] = card.querySelector('option[value="no_answer"]')?.textContent ?? "";
      act(() => {
        root.unmount();
      });
      root = createRoot(container);
    }
    expect(seen).toEqual({
      en: "No answer / busy",
      fr: "Pas de réponse / occupé",
      es: "No contesta / ocupado",
    });
  });

  it("scrolls the next To call card into view after save", async () => {
    const scrolled: Element[] = [];
    HTMLElement.prototype.scrollIntoView = function scrollIntoView() {
      scrolled.push(this);
    };
    rows = [
      lead({ id: "ada", name: "Ada Cuts", status: "new" }),
      lead({ id: "bea", name: "Bea Cuts", status: "new" }),
    ];
    await shown();
    const card = container.querySelector(".leads-card") as HTMLElement;
    act(() => {
      (card.querySelector(".leads-head") as HTMLButtonElement).click();
    });
    setControl(card.querySelector("select") as HTMLSelectElement, "no_answer");
    const save = [...card.querySelectorAll("button")].find((button) => button.textContent === "Save") as HTMLButtonElement;
    await act(async () => {
      save.click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(container.querySelector(".leads-list")?.textContent).not.toContain("Ada Cuts");
    expect(container.querySelector("[data-lead-id='bea']")).toBeTruthy();
    expect(scrolled.some((el) => el.getAttribute("data-lead-id") === "bea")).toBe(true);
  });
});
