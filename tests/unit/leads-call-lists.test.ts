// @vitest-environment jsdom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CALLER_NAME, LeadsView } from "@/components/leads/LeadsView";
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
let textPosts: { id?: string; consent?: boolean; to?: string[]; locale?: string; interest?: string; caller?: string; message?: string }[] = [];
let textFail: { status: number; body: unknown } | null = null;
let textSuccessResults: { to: string; display: string; status: string; sid?: string; error?: string }[] | null = null;
let textGate: Promise<void> | null = null;
let container: HTMLDivElement;
let root: Root;

function json(body: unknown, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

beforeEach(() => {
  rows = [];
  textPosts = [];
  textFail = null;
  textSuccessResults = null;
  textGate = null;
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
    const path = String(url);
    if (path.includes("/api/leads/daily")) {
      return json({ available: true, paused: false, count: 0, updatedAt: null, updatedBy: null });
    }
    if (path.includes("/api/leads/text-info")) {
      const body = JSON.parse(String(init?.body ?? "{}")) as { id?: string; consent?: boolean; to?: string[]; locale?: string; interest?: string; caller?: string; message?: string };
      textPosts.push(body);
      if (textGate) await textGate;
      if (textFail) return json(textFail.body, textFail.status);
      const current = rows.find((row) => row.id === body.id);
      const saved = {
        ...current,
        notes: `${current?.notes ?? ""}\nInfo text sent.`.trim(),
        consent_text_at: new Date().toISOString(),
        consent_note: "verbal yes on call by the caller",
        info_text_sent_at: new Date().toISOString(),
      } as Lead;
      rows = rows.map((row) => (row.id === saved.id ? saved : row));
      return json({ lead: saved, results: textSuccessResults ?? undefined });
    }
    if (init?.method === "PATCH") {
      const body = JSON.parse(String(init.body)) as { id: string; status: LeadStatus; notes: string; followUp: string };
      const current = rows.find((row) => row.id === body.id);
      const now = new Date().toISOString();
      const saved = {
        ...current,
        status: body.status,
        notes: body.notes,
        follow_up: body.followUp || null,
        updated_at: now,
        ...(body.status !== "new" ? { last_called_at: now } : {}),
      } as Lead;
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

  it("moves a no-answer with a date to Follow-ups, newest called/updated first", async () => {
    rows = [
      lead({ id: "ada", name: "Ada Cuts", status: "new" }),
      lead({
        id: "cam",
        name: "Cam Cuts",
        status: "call_back",
        follow_up: "2026-12-01",
        last_called_at: "2026-12-01T10:00:00Z",
        updated_at: "2026-12-01T10:00:00Z",
      }),
    ];
    await shown();

    const card = container.querySelector(".leads-card") as HTMLElement;
    act(() => {
      (card.querySelector(".leads-head") as HTMLButtonElement).click();
    });
    setControl(card.querySelector("select") as HTMLSelectElement, "no_answer");
    setControl(card.querySelector("input[type=date]") as HTMLInputElement, "2026-12-20");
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
    // Ada Cuts was just saved (newest), so it appears first even though its follow-up date is later than Cam Cuts.
    expect(names).toEqual(["Ada Cuts", "Cam Cuts"]);
  });

  it("sorts Completed and Follow-ups newest-first while leaving To call in its original order", async () => {
    rows = [
      lead({ id: "t1", name: "First To Call", status: "new", score: 95 }),
      lead({ id: "t2", name: "Second To Call", status: "new", score: 85 }),
      lead({ id: "c1", name: "Old Completed", status: "no_answer", last_called_at: "2026-12-01T09:00:00Z" }),
      lead({ id: "c2", name: "Newest Completed", status: "not_interested", last_called_at: "2026-12-02T16:00:00Z" }),
      lead({ id: "c3", name: "Middle Completed", status: "no_answer", last_called_at: "2026-12-02T12:00:00Z" }),
      lead({ id: "f1", name: "Old Follow-up", status: "call_back", follow_up: "2026-12-03", last_called_at: "2026-12-01T11:00:00Z" }),
      lead({ id: "f2", name: "Latest Follow-up", status: "interested", follow_up: "2026-12-15", last_called_at: "2026-12-02T17:30:00Z" }),
    ];
    await shown();

    // To call keeps its original order
    expect([...container.querySelectorAll(".leads-head strong")].map((n) => n.textContent)).toEqual([
      "First To Call",
      "Second To Call",
    ]);

    // Follow-ups: newest first
    act(() => {
      ([...container.querySelectorAll(".leads-filters button")].find((b) => b.textContent?.startsWith("Follow-ups")) as HTMLButtonElement).click();
    });
    expect([...container.querySelectorAll(".leads-head strong")].map((n) => n.textContent)).toEqual([
      "Latest Follow-up",
      "Old Follow-up",
    ]);

    // Completed: newest first
    act(() => {
      ([...container.querySelectorAll(".leads-filters button")].find((b) => b.textContent?.startsWith("Completed")) as HTMLButtonElement).click();
    });
    expect([...container.querySelectorAll(".leads-head strong")].map((n) => n.textContent)).toEqual([
      "Newest Completed",
      "Middle Completed",
      "Old Completed",
    ]);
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

function openFirstCard() {
  const card = container.querySelector(".leads-card") as HTMLElement;
  act(() => {
    (card.querySelector(".leads-head") as HTMLButtonElement).click();
  });
  return card;
}

function smsToggle(card: ParentNode): HTMLButtonElement {
  return card.querySelector("[data-action=toggle-sms]") as HTMLButtonElement;
}

function openSmsBox(card: ParentNode): HTMLButtonElement {
  const toggle = smsToggle(card);
  if (toggle.getAttribute("aria-expanded") !== "true") {
    act(() => {
      toggle.click();
    });
  }
  return toggle;
}

function textButton(card: ParentNode): HTMLButtonElement {
  return card.querySelector("[data-action=text-info]") as HTMLButtonElement;
}

describe("text them the info", () => {
  it("starts collapsed with a Send SMS header and expands on tap", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    const toggle = smsToggle(card);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.textContent).toContain("Send SMS");
    expect(card.querySelector("[data-action=text-yes]")).toBeNull();
    expect(card.querySelector("[data-action=text-info]")).toBeNull();

    openSmsBox(card);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(card.querySelector("[data-action=text-yes]")).toBeTruthy();
    expect(textButton(card)).toBeTruthy();
  });

  it("pre-fills Your name with Kimmi, allows editing, and remembers it in localStorage", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);

    const nameInput = card.querySelector("[data-field=caller-name]") as HTMLInputElement;
    expect(DEFAULT_CALLER_NAME).toBe("Kimmi");
    expect(nameInput.value).toBe("Kimmi");

    setControl(nameInput, "Harpreet");
    expect(nameInput.value).toBe("Harpreet");
    expect(localStorage.getItem("bookfront_leads_caller")).toBe("Harpreet");

    act(() => {
      root.unmount();
    });
    root = createRoot(container);
    await shown();
    const reloaded = openFirstCard();
    openSmsBox(reloaded);
    expect((reloaded.querySelector("[data-field=caller-name]") as HTMLInputElement).value).toBe("Harpreet");
  });

  it("stays disabled until they said yes", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);
    const button = textButton(card);
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe("Text them the info");
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    expect(textButton(card).disabled).toBe(false);
  });

  it("stays disabled when the lead has no phone number", async () => {
    rows = [lead({ id: "no-phone", name: "No Phone", status: "new", phone: "" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    expect(textButton(card).disabled).toBe(true);
  });

  it("shows Sent and blocks another text for a day", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new", info_text_sent_at: new Date().toISOString() })];
    await shown();
    const card = openFirstCard();
    expect(card.textContent).toContain("Sent ✓");
    openSmsBox(card);
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    expect(textButton(card).disabled).toBe(true);
  });

  it("posts the yes with default caller Kimmi and then shows Sent", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    await act(async () => {
      textButton(card).click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(textPosts[0]).toMatchObject({ id: "ada", consent: true, locale: "en", interest: "all", caller: "Kimmi" });
    expect(container.textContent).toContain("Sent ✓");
    expect(textButton(container).disabled).toBe(true);
  });

  it("lets the caller pick an interest, previews the wording A text with live caller name and segment count, and posts that interest", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);

    const allChip = card.querySelector("[data-interest=all]") as HTMLButtonElement;
    const webChip = card.querySelector("[data-interest=website]") as HTMLButtonElement;
    const aiChip = card.querySelector("[data-interest=ai]") as HTMLButtonElement;
    const nameInput = card.querySelector("[data-field=caller-name]") as HTMLInputElement;
    expect(allChip.getAttribute("aria-pressed")).toBe("true");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("Hi, it's Kimmi from Bookfront.");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("bookfront.ca/pricing");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).not.toContain("1) Custom website:");
    expect(card.querySelector("[data-role=text-segments]")?.textContent).toContain("3 texts");
    expect(card.querySelectorAll("[data-role=text-parts] [data-part]")).toHaveLength(3);
    expect(card.querySelector("[data-role=text-parts] [data-part='1']")?.textContent).toContain("(1/3)");

    setControl(nameInput, "Harpreet");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("Hi, it's Harpreet from Bookfront.");

    act(() => {
      webChip.click();
    });
    expect(webChip.getAttribute("aria-pressed")).toBe("true");
    expect(allChip.getAttribute("aria-pressed")).toBe("false");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("Custom website");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("from $20/mo");
    expect(card.querySelector("[data-role=text-segments]")?.textContent).toContain("2 texts");
    expect(card.querySelectorAll("[data-role=text-parts] [data-part]")).toHaveLength(2);
    expect(card.querySelector("[data-role=text-parts] [data-part='2']")?.textContent).toContain("Reply STOP to opt out.");

    act(() => {
      aiChip.click();
    });
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("AI receptionist");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("from $180/mo");
    expect(card.querySelector("[data-role=text-preview]")?.textContent).not.toContain("$20");
    expect(card.querySelector("[data-role=text-segments]")?.textContent).toContain("2 texts");

    act(() => {
      webChip.click();
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    await act(async () => {
      textButton(card).click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(textPosts[0]).toMatchObject({ id: "ada", consent: true, locale: "en", interest: "website", caller: "Harpreet" });
  });

  it("shows the landline sentence and does not show Sent", async () => {
    textFail = {
      status: 422,
      body: {
        error: "not_sms",
        message: "This number can't get texts. Try email.",
        results: [{ to: "+14035550100", display: "(403) 555-0100", status: "sms_failed", error: "sms_failed" }],
      },
    };
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    await act(async () => {
      textButton(card).click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(card.textContent).toContain("This number can't get texts. Try email.");
    expect(card.querySelector("[data-result-status=sms_failed]")?.textContent).toContain("Can't get texts");
    expect(card.textContent).not.toContain("Sent ✓");
  });

  it("shows honest timeout copy in EN/FR/ES without a Can't get texts tag, keeps retry unlocked, and disables Sending… while waiting", async () => {
    const expectedByLocale = {
      en: {
        msg: "The texting service didn't answer in time. The text may still arrive. Wait a minute before trying again.",
        cantText: "Can't get texts",
        sending: "Sending…",
      },
      fr: {
        msg: "Le service de textos n'a pas répondu à temps. Le texto peut encore arriver. Attendez une minute avant de réessayer.",
        cantText: "Ne peut pas recevoir de textos",
        sending: "Envoi…",
      },
      es: {
        msg: "El servicio de textos no respondió a tiempo. El texto aún puede llegar. Espere un minuto antes de intentarlo de nuevo.",
        cantText: "No puede recibir textos",
        sending: "Enviando…",
      },
    } as const;

    for (const locale of ["en", "fr", "es"] as const) {
      textPosts = [];
      let release!: () => void;
      textGate = new Promise<void>((resolve) => {
        release = resolve;
      });
      textFail = {
        status: 504,
        body: {
          error: "sms_timeout",
          results: [{ to: "+15145622150", display: "(514) 562-2150", status: "sms_timeout", error: "sms_timeout" }],
        },
      };
      rows = [lead({ id: "ada", name: "Ada Cuts", status: "new", phone: "(514) 562-2150" })];
      localStorage.setItem("bookfront_locale", locale);
      await shown();
      const card = openFirstCard();
      openSmsBox(card);
      act(() => {
        (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
      });

      // Click twice rapidly while request is in flight: button shows Sending…, is disabled, and sends only once.
      act(() => {
        textButton(card).click();
        textButton(card).click();
      });
      expect(textButton(card).textContent).toBe(expectedByLocale[locale].sending);
      expect(textButton(card).disabled).toBe(true);
      expect(textPosts).toHaveLength(1);

      await act(async () => {
        release();
        await Promise.resolve();
      });
      for (let i = 0; i < 8; i += 1) {
        await act(async () => {
          await Promise.resolve();
        });
      }

      expect(card.textContent).toContain(expectedByLocale[locale].msg);
      expect(card.textContent).not.toContain(expectedByLocale[locale].cantText);
      expect(card.querySelector("[data-result-status=sms_failed]")).toBeNull();
      expect(card.querySelector("[data-result-status=sms_timeout]")?.textContent).toContain("(514) 562-2150");
      expect(card.textContent).not.toContain("Sent ✓");
      // No 24-hour lock: button is enabled again so the owner can retry after waiting.
      expect(textButton(card).disabled).toBe(false);

      act(() => {
        root.unmount();
      });
      root = createRoot(container);
    }
  });

  it("names the header, checkbox, interest choices, and button in FR and ES", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    const seen: Record<string, string> = {};
    for (const locale of ["fr", "es"] as const) {
      localStorage.setItem("bookfront_locale", locale);
      await shown();
      const card = openFirstCard();
      const header = smsToggle(card).querySelector(".leads-sms-title")?.textContent ?? "";
      openSmsBox(card);
      const interests = [...card.querySelectorAll("[data-interest]")].map((el) => el.textContent).join(" · ");
      seen[locale] = `${header} | ${card.querySelector(".leads-text-yes")?.textContent ?? ""} | ${interests} | ${textButton(card).textContent}`;
      act(() => {
        root.unmount();
      });
      root = createRoot(container);
    }
    expect(seen.fr).toBe("Envoyer un texto | Ils ont dit oui pour un texto | Site web · Site + Réservation · Réceptionniste IA · Tout | Leur texter l'info");
    expect(seen.es).toBe("Enviar SMS | Dijeron que sí a un texto | Sitio web · Sitio + Reservas · Recepcionista IA · Todo | Enviarles la info por texto");
  });

  it("pre-fills Send to with the lead phone, parses chips, validates bad/max-3 numbers, and sends multiple numbers", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new", phone: "4035550100" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);

    const sendTo = card.querySelector("[data-field=send-to]") as HTMLInputElement;
    expect(sendTo.value).toBe("4035550100");
    expect(card.textContent).toContain("Ask for a cell number if this is a landline. Separate several with commas.");
    expect([...card.querySelectorAll("[data-role=phone-chips] li")].map((el) => el.textContent)).toEqual(["(403) 555-0100"]);

    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });

    // Replace with two comma-separated numbers
    setControl(sendTo, "403-555-0100, +1 587 555 0144");
    expect([...card.querySelectorAll("[data-role=phone-chips] li")].map((el) => el.textContent)).toEqual([
      "(403) 555-0100",
      "(587) 555-0144",
    ]);
    expect(textButton(card).disabled).toBe(false);

    // Bad number shows per-number error and disables Send
    setControl(sendTo, "403-555-0100, 1234");
    expect(card.querySelector("[data-role=phone-errors]")?.textContent).toContain("1234");
    expect(textButton(card).disabled).toBe(true);

    // More than 3 numbers shows max-3 error and disables Send
    setControl(sendTo, "403-555-0101, 403-555-0102, 403-555-0103, 403-555-0104");
    expect(card.querySelector("[data-role=phone-errors]")?.textContent).toContain("Up to 3 numbers");
    expect(textButton(card).disabled).toBe(true);

    // Back to two valid numbers and simulate partial failure response
    setControl(sendTo, "403-555-0100, 587-555-0144");
    textSuccessResults = [
      { to: "+14035550100", display: "(403) 555-0100", status: "sms_failed", error: "sms_failed" },
      { to: "+15875550144", display: "(587) 555-0144", status: "sent", sid: "ok-2" },
    ];
    await act(async () => {
      textButton(card).click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(textPosts[0]).toMatchObject({
      id: "ada",
      consent: true,
      to: ["+14035550100", "+15875550144"],
    });
    expect(card.querySelector("[data-role=send-results]")?.textContent).toContain("(403) 555-0100");
    expect(card.querySelector("[data-role=send-results]")?.textContent).toContain("Can't get texts");
    expect(card.querySelector("[data-role=send-results]")?.textContent).toContain("(587) 555-0144");
    expect(card.querySelector("[data-role=send-results]")?.textContent).toContain("Sent ✓");
  });

  it("shows the message frozen by default, unlocks on click or Edit, updates live GSM-7/Unicode counts, resets cleanly, and sends edited copy", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);

    // Frozen by default: read-only preview block present, no editable textarea yet.
    const frozen = card.querySelector("[data-role=text-preview]") as HTMLElement;
    expect(frozen).toBeTruthy();
    expect(frozen.getAttribute("data-state")).toBe("frozen");
    expect(card.querySelector("[data-field=text-message]")).toBeNull();
    expect(card.querySelector("[data-action=edit-text]")?.textContent).toBe("Edit");
    expect(card.querySelector("[data-role=text-segments]")?.textContent).toContain("GSM-7");

    // Click directly on the frozen text -> unlocks into editable textarea + Reset button.
    act(() => {
      frozen.click();
    });
    const editor = card.querySelector("[data-field=text-message]") as HTMLTextAreaElement;
    expect(editor).toBeTruthy();
    expect(card.querySelector("[data-role=text-preview]")).toBeNull();
    expect(card.querySelector("[data-action=reset-text]")?.textContent).toBe("Reset to standard text");

    // Typing a Unicode emoji switches live counter to Unicode; removing STOP shows auto-append note.
    setTextarea(editor, "Hi Sam 👋 check bookfront.ca/demos");
    expect(card.querySelector("[data-role=text-edited-badge]")?.textContent).toBe("Edited");
    expect(card.querySelector("[data-role=text-segments]")?.textContent).toContain("Unicode");
    expect(card.querySelector("[data-role=text-segments]")?.textContent).toContain("1 text");
    expect(card.querySelector("[data-role=text-parts]")).toBeNull();
    expect(card.querySelector("[data-role=text-stop-note]")?.textContent).toContain("opt-out line");

    // Multi-part Unicode edited text shows split preview with <=70-char labeled parts.
    setTextarea(editor, "Hi 👋 it's Kimmi from Bookfront. Custom website + booking from $20/mo. Call 403-713-1007. Reply STOP to opt out.");
    expect(card.querySelector("[data-role=text-segments]")?.textContent).toContain("3 texts (Unicode)");
    expect(card.querySelectorAll("[data-role=text-parts] [data-part]")).toHaveLength(3);
    expect(card.querySelector("[data-role=text-parts] [data-part='3']")?.textContent).toContain("Reply STOP to opt out.");

    // Exceeding 4 Unicode segments disables Send and shows an error.
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    setTextarea(editor, `Hi 👋 ${"a".repeat(250)} Reply STOP to opt out.`);
    expect(card.querySelector("[data-role=text-message-error]")?.textContent).toContain("max is 4 segments");
    expect(textButton(card).disabled).toBe(true);

    // Reset to standard text restores standard copy and returns to frozen state.
    act(() => {
      (card.querySelector("[data-action=reset-text]") as HTMLButtonElement).click();
    });
    expect(card.querySelector("[data-field=text-message]")).toBeNull();
    expect(card.querySelector("[data-role=text-preview]")?.textContent).toContain("Hi, it's Kimmi from Bookfront.");
    expect(card.querySelector("[data-role=text-edited-badge]")).toBeNull();
    expect(textButton(card).disabled).toBe(false);

    // Click Edit button, customize text, and send -> posts edited message.
    act(() => {
      (card.querySelector("[data-action=edit-text]") as HTMLButtonElement).click();
    });
    const editor2 = card.querySelector("[data-field=text-message]") as HTMLTextAreaElement;
    setTextarea(editor2, "Hi Sam, great chatting! See bookfront.ca/demos Reply STOP to opt out.");
    await act(async () => {
      textButton(card).click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(textPosts[0]?.message).toBe("Hi Sam, great chatting! See bookfront.ca/demos Reply STOP to opt out.");
  });

  it("omits message when unedited and localizes Edit/Reset labels in FR and ES", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    const seen: Record<string, string> = {};
    for (const locale of ["fr", "es"] as const) {
      localStorage.setItem("bookfront_locale", locale);
      await shown();
      const card = openFirstCard();
      openSmsBox(card);
      const editLabel = card.querySelector("[data-action=edit-text]")?.textContent ?? "";
      act(() => {
        (card.querySelector("[data-action=edit-text]") as HTMLButtonElement).click();
      });
      const resetLabel = card.querySelector("[data-action=reset-text]")?.textContent ?? "";
      const doneLabel = card.querySelector("[data-action=done-edit-text]")?.textContent ?? "";
      seen[locale] = `${editLabel} | ${resetLabel} | ${doneLabel}`;
      act(() => {
        root.unmount();
      });
      root = createRoot(container);
    }
    expect(seen.fr).toBe("Modifier | Rétablir le texte standard | Terminer");
    expect(seen.es).toBe("Editar | Restablecer texto estándar | Listo");

    // Unedited send omits `message` so server uses standard text.
    localStorage.setItem("bookfront_locale", "en");
    await shown();
    const card = openFirstCard();
    openSmsBox(card);
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    await act(async () => {
      textButton(card).click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(textPosts[0]).not.toHaveProperty("message");
  });

  it("reports the exact failed part when a multi-part send stops mid-way", async () => {
    textFail = {
      status: 502,
      body: {
        error: "text_failed",
        failedPart: 2,
        partsTotal: 3,
        results: [
          {
            to: "+14035550100",
            display: "(403) 555-0100",
            status: "sms_failed",
            error: "sms_failed",
            partsSent: 1,
            partsTotal: 3,
            failedPart: 2,
          },
        ],
      },
    };
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    await shown();
    const card = openFirstCard();
    openSmsBox(card);
    act(() => {
      (card.querySelector("[data-action=text-yes]") as HTMLInputElement).click();
    });
    await act(async () => {
      textButton(card).click();
    });
    for (let i = 0; i < 8; i += 1) {
      await act(async () => {
        await Promise.resolve();
      });
    }
    expect(card.textContent).toContain("Part 2 of 3 failed. Remaining parts were not sent.");
    expect(card.querySelector("[data-result-status=sms_failed]")?.textContent).toContain("Failed on part 2/3 — stopped");
    expect(card.textContent).not.toContain("Sent ✓");
  });
});

function setTextarea(element: HTMLTextAreaElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
  act(() => {
    setter?.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("top search across all lists", () => {
  it("searches across To call, Follow-ups, and Completed by phone with debounce, tags each list, edits inline, and clears back to normal view", async () => {
    vi.useFakeTimers();
    try {
      rows = [
        lead({ id: "t1", name: "Alpha Barber", phone: "(403) 555-0123", status: "new" }),
        lead({
          id: "f1",
          name: "Beta Salon",
          phone: "+1 403-555-0123",
          status: "call_back",
          follow_up: "2026-12-12",
          notes: "Spoke to Maria",
        }),
        lead({
          id: "c1",
          name: "Gamma Auto",
          phone: "4035550123",
          status: "no_answer",
          notes: "No answer Tuesday",
        }),
        lead({ id: "other", name: "Delta Dental", phone: "(587) 555-9999", status: "new" }),
      ];
      await shown();

      const searchInput = container.querySelector("[data-field=leads-search]") as HTMLInputElement;
      expect(searchInput.placeholder).toBe("Search by phone or business name");

      // Type formatted 7-digit callback number; debounced ~200 ms
      setControl(searchInput, "555-0123");
      // Before debounce expires, still in normal To call view
      expect(container.querySelector("[data-role=search-results]")).toBeNull();

      await act(async () => {
        vi.advanceTimersByTime(220);
      });

      expect(container.querySelector("[data-role=search-meta]")?.textContent).toBe("3 matches across all lists");
      const resultNames = [...container.querySelectorAll(".leads-head strong")].map((n) => n.textContent);
      expect(resultNames).toEqual(["Alpha Barber", "Beta Salon", "Gamma Auto"]);
      const listTags = [...container.querySelectorAll("[data-role=lead-list-tag]")].map((n) => n.textContent);
      expect(listTags).toEqual(["To call", "Follow-ups", "Completed"]);

      // Open Alpha Barber right inside search results, add notes + mark Completed, save, and see list tag update live
      const firstCard = container.querySelector("[data-lead-id=t1]") as HTMLElement;
      act(() => {
        (firstCard.querySelector(".leads-head") as HTMLButtonElement).click();
      });
      setControl(firstCard.querySelector("select") as HTMLSelectElement, "interested");
      setTextarea(firstCard.querySelector("textarea") as HTMLTextAreaElement, "Called back, wants booking");
      const saveBtn = [...firstCard.querySelectorAll("button")].find((b) => b.textContent === "Save") as HTMLButtonElement;
      await act(async () => {
        saveBtn.click();
      });
      for (let i = 0; i < 6; i += 1) {
        await act(async () => {
          await Promise.resolve();
        });
      }
      expect(firstCard.querySelector("[data-role=lead-list-tag]")?.textContent).toBe("Completed");
      expect(firstCard.textContent).toContain("Saved");

      // Search by notes (case-insensitive)
      setControl(searchInput, "MARIA");
      await act(async () => {
        vi.advanceTimersByTime(220);
      });
      expect([...container.querySelectorAll(".leads-head strong")].map((n) => n.textContent)).toEqual(["Beta Salon"]);

      // Clearing returns immediately to the normal view
      act(() => {
        (container.querySelector("[data-action=clear-search]") as HTMLButtonElement).click();
      });
      expect(container.querySelector("[data-role=search-results]")).toBeNull();
      expect(container.querySelector(".leads-filters")).toBeTruthy();
      expect([...container.querySelectorAll(".leads-head strong")].map((n) => n.textContent)).toEqual(["Delta Dental"]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows localized search placeholders in FR and ES", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new" })];
    const placeholders: Record<string, string> = {};
    for (const locale of ["en", "fr", "es"] as const) {
      localStorage.setItem("bookfront_locale", locale);
      await shown();
      placeholders[locale] = (container.querySelector("[data-field=leads-search]") as HTMLInputElement).placeholder;
      act(() => {
        root.unmount();
      });
      root = createRoot(container);
    }
    expect(placeholders).toEqual({
      en: "Search by phone or business name",
      fr: "Rechercher par téléphone ou nom d'entreprise",
      es: "Buscar por teléfono o nombre del negocio",
    });
  });

  it("does not render the daily scraping pause switch on /leads and shows the admin-portal message when texts are off (WEB-119)", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new", phone: "4035550199" })];
    textFail = { status: 503, body: { error: "texts_off" } };

    const seenOffMessages: Record<string, string> = {};
    for (const locale of ["en", "fr", "es"] as const) {
      localStorage.setItem("bookfront_locale", locale);
      await shown();

      expect(container.querySelector('[role="switch"]')).toBeNull();
      expect(container.textContent).not.toContain("Daily new businesses");

      // Expand lead card and SMS box, tick consent, and try to send -> texts_off message
      act(() => {
        (container.querySelector(".leads-card .leads-head") as HTMLButtonElement).click();
      });
      act(() => {
        (container.querySelector('[data-action="toggle-sms"]') as HTMLButtonElement).click();
      });
      const checkbox = container.querySelector('[data-action="text-yes"]') as HTMLInputElement;
      act(() => {
        checkbox.click();
      });
      const sendBtn = container.querySelector('[data-action="text-info"]') as HTMLButtonElement;
      await act(async () => {
        sendBtn.click();
        await Promise.resolve();
      });
      for (let i = 0; i < 4; i += 1) {
        await act(async () => {
          await Promise.resolve();
        });
      }
      seenOffMessages[locale] = container.querySelector('[data-sms-box] [role="alert"]')?.textContent ?? "";

      act(() => {
        root.unmount();
      });
      root = createRoot(container);
    }

    expect(seenOffMessages).toEqual({
      en: "Texts are off. The owner can turn them on in the Admin portal.",
      fr: "Les textos sont désactivés. Le propriétaire peut les activer dans le portail Admin.",
      es: "Los textos están desactivados. El propietario puede activarlos en el portal de administración.",
    });
  });
});

describe("lead details panel (R1)", () => {
  it("starts with the call script collapsed and shows no price box beside the details", async () => {
    rows = [lead({ id: "ada", name: "Ada Cuts", status: "new", site_report: { offer: "website" } })];
    await shown();
    act(() => {
      (container.querySelector(".leads-card .leads-head") as HTMLButtonElement).click();
    });

    const panel = container.querySelector("details.leads-script-panel") as HTMLDetailsElement;
    expect(panel).not.toBeNull();
    expect(panel.open).toBe(false);
    expect(panel.querySelector("summary")?.textContent).toBe("Call script for Ada Cuts");
    expect(container.querySelector(".leads-price")).toBeNull();
    expect(container.textContent).not.toContain("say them only if they ask");
  });
});
