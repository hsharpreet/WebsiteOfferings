// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminControls } from "@/components/admin/AdminControls";
import { LocaleProvider } from "@/lib/i18n/context";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

let dailyState = {
  available: true,
  paused: false,
  count: 30,
  updatedAt: "2026-12-03T15:00:00.000Z" as string | null,
  updatedBy: "admin portal" as string | null,
};

let textInfoState = {
  available: true,
  envEnabled: false,
  enabled: false,
  active: false,
  updatedAt: null as string | null,
  updatedBy: null as string | null,
};

let calls: { url: string; method: string; body?: unknown }[] = [];

function json(body: unknown, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

beforeEach(() => {
  calls = [];
  dailyState = {
    available: true,
    paused: false,
    count: 30,
    updatedAt: "2026-12-03T15:00:00.000Z",
    updatedBy: "admin portal",
  };
  textInfoState = {
    available: true,
    envEnabled: false,
    enabled: false,
    active: false,
    updatedAt: null,
    updatedBy: null,
  };
  localStorage.clear();

  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      calls.push({ url: String(url), method, body });

      if (String(url).includes("/api/admin/daily")) {
        if (method === "POST") {
          dailyState = {
            ...dailyState,
            paused: Boolean((body as { paused?: boolean }).paused),
            updatedAt: "2026-12-03T19:10:00.000Z",
            updatedBy: "admin portal",
          };
        }
        return json(dailyState);
      }
      if (String(url).includes("/api/admin/text-info")) {
        if (method === "POST") {
          if (!textInfoState.envEnabled) {
            return json({ error: "locked_off_on_server", ...textInfoState }, 409);
          }
          const next = Boolean((body as { enabled?: boolean }).enabled);
          textInfoState = {
            ...textInfoState,
            enabled: next,
            active: textInfoState.envEnabled && next,
            updatedAt: "2026-12-03T19:12:00.000Z",
            updatedBy: "admin portal",
          };
        }
        return json(textInfoState);
      }
      return json({}, 404);
    }),
  );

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

async function renderControls(locale: "en" | "fr" | "es" = "en") {
  localStorage.setItem("bookfront_locale", locale);
  await act(async () => {
    root.render(createElement(LocaleProvider, null, createElement(AdminControls)));
  });
  for (let i = 0; i < 6; i += 1) {
    await act(async () => {
      await Promise.resolve();
    });
  }
}

describe("AdminControls component (WEB-119, r100)", () => {
  it("shows 'Locked off on the server' and disables the info-texts switch when env flag is off", async () => {
    await renderControls("en");

    expect(container.textContent).toContain("Controls");
    const textCard = container.querySelector('[data-control="text-info"]') as HTMLElement;
    expect(textCard.textContent).toContain('"Text them the info" texts');
    expect(textCard.textContent).toContain("Locked off on the server");

    const textBtn = textCard.querySelector('[role="switch"]') as HTMLButtonElement;
    expect(textBtn.disabled).toBe(true);
    expect(textBtn.getAttribute("aria-checked")).toBe("false");

    await act(async () => {
      textBtn.click();
      await Promise.resolve();
    });
    expect(calls.filter((c) => c.method === "POST")).toHaveLength(0);
  });

  it("flips both Daily new businesses and Info-texts via /api/admin/* and logs admin portal actor", async () => {
    textInfoState = {
      available: true,
      envEnabled: true,
      enabled: false,
      active: false,
      updatedAt: null,
      updatedBy: null,
    };
    await renderControls("en");

    const dailyCard = container.querySelector('[data-control="daily"]') as HTMLElement;
    const dailyBtn = dailyCard.querySelector('[role="switch"]') as HTMLButtonElement;
    expect(dailyBtn.getAttribute("aria-checked")).toBe("true");
    expect(dailyBtn.textContent).toBe("Pause");

    await act(async () => {
      dailyBtn.click();
      await Promise.resolve();
    });
    expect(calls.find((c) => c.url === "/api/admin/daily" && c.method === "POST")?.body).toEqual({ paused: true });
    expect(dailyCard.textContent).toContain("Paused");
    expect(dailyCard.textContent).toContain("admin portal");

    const textCard = container.querySelector('[data-control="text-info"]') as HTMLElement;
    const textBtn = textCard.querySelector('[role="switch"]') as HTMLButtonElement;
    expect(textBtn.disabled).toBe(false);
    expect(textBtn.getAttribute("aria-checked")).toBe("false");
    expect(textBtn.textContent).toBe("Turn on");

    await act(async () => {
      textBtn.click();
      await Promise.resolve();
    });
    expect(calls.find((c) => c.url === "/api/admin/text-info" && c.method === "POST")?.body).toEqual({ enabled: true });
    expect(textCard.textContent).toContain("On");
    expect(textCard.textContent).toContain("Turn off");
    expect(textCard.textContent).toContain("admin portal");
  });

  it("renders localized FR and ES strings for Controls, Daily new businesses, and Locked off on the server", async () => {
    await renderControls("fr");
    expect(container.textContent).toContain("Contrôles");
    expect(container.textContent).toContain("Nouvelles entreprises par jour");
    expect(container.textContent).toContain("Verrouillé sur le serveur");

    act(() => {
      root.unmount();
    });
    root = createRoot(container);

    await renderControls("es");
    expect(container.textContent).toContain("Controles");
    expect(container.textContent).toContain("Nuevos negocios diarios");
    expect(container.textContent).toContain("Bloqueado en el servidor");
  });
});
