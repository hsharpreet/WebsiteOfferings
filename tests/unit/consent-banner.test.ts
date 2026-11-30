// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConsentBanner, resetConsentVisitForTest } from "@/components/legal/ConsentBanner";
import { CONSENT_KEY, CONSENT_VERSION, parseConsent } from "@/lib/consent";
import { consentCopy } from "@/lib/i18n/consent";
import { LocaleProvider } from "@/lib/i18n/context";
import { legalCopy } from "@/lib/i18n/legal";
import { DEFAULT_PIXEL_ID, PIXEL_SCRIPT, pixelScriptUrl } from "@/lib/meta-pixel";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("next/link", () => ({
  default: ({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) =>
    createElement("a", { href, className }, children),
}));

let container: HTMLDivElement;
let root: Root;

function renderBanner(locale: "en" | "fr" | "es" = "en") {
  localStorage.setItem("bookfront_locale", locale);
  act(() => {
    root.render(createElement(LocaleProvider, null, createElement(ConsentBanner)));
  });
}

beforeEach(() => {
  localStorage.clear();
  resetConsentVisitForTest();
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
  resetConsentVisitForTest();
});

describe("ConsentBanner two-button choice + Choose panel (Run 81)", () => {
  it("shows two equal-prominence buttons (Essential only & Accept all) and a small Choose toggle", () => {
    renderBanner("en");
    const buttonsWrap = container.querySelector(".consent-buttons");
    expect(buttonsWrap).not.toBeNull();
    const primaryButtons = Array.from(buttonsWrap!.querySelectorAll("button"));
    expect(primaryButtons).toHaveLength(2);
    expect(primaryButtons.map((b) => b.textContent)).toEqual(["Essential only", "Accept all"]);
    // Equal visual prominence: both carry the exact same button classes.
    expect(primaryButtons[0].className).toBe(primaryButtons[1].className);
    expect(container.textContent).not.toContain("Analytics only");

    const chooseBtn = container.querySelector("button.consent-choose");
    expect(chooseBtn?.textContent).toBe("Choose");
    expect(chooseBtn?.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector("#consent-custom-panel")).toBeNull();
  });

  it("Essential only denies both analytics and ads, keeping Meta Pixel gated off", () => {
    renderBanner("en");
    const essentialBtn = Array.from(container.querySelectorAll<HTMLButtonElement>(".consent-buttons button"))[0];
    act(() => {
      essentialBtn.click();
    });

    const stored = parseConsent(localStorage.getItem(CONSENT_KEY));
    expect(stored).toMatchObject({ version: CONSENT_VERSION, analytics: false, marketing: false });
    expect(pixelScriptUrl({ pixelId: DEFAULT_PIXEL_ID, marketing: stored?.marketing, hostname: "bookfront.ca" })).toBeNull();
    expect(container.querySelector(".consent")).toBeNull();
  });

  it("Accept all grants both analytics and ads, allowing Meta Pixel on live host", () => {
    renderBanner("en");
    const acceptBtn = Array.from(container.querySelectorAll<HTMLButtonElement>(".consent-buttons button"))[1];
    act(() => {
      acceptBtn.click();
    });

    const stored = parseConsent(localStorage.getItem(CONSENT_KEY));
    expect(stored).toMatchObject({ version: CONSENT_VERSION, analytics: true, marketing: true });
    expect(pixelScriptUrl({ pixelId: DEFAULT_PIXEL_ID, marketing: stored?.marketing, hostname: "bookfront.ca" })).toBe(PIXEL_SCRIPT);
    expect(container.querySelector(".consent")).toBeNull();
  });

  it("Choose opens analytics & ads checkboxes (off by default) and saves granular choices", () => {
    renderBanner("en");
    const chooseBtn = container.querySelector("button.consent-choose") as HTMLButtonElement;
    act(() => {
      chooseBtn.click();
    });

    expect(chooseBtn.getAttribute("aria-expanded")).toBe("true");
    const checkboxes = Array.from(container.querySelectorAll<HTMLInputElement>("#consent-custom-panel input[type='checkbox']"));
    expect(checkboxes).toHaveLength(2);
    // Non-essential cookies must default to off.
    expect(checkboxes[0].checked).toBe(false);
    expect(checkboxes[1].checked).toBe(false);

    // Enable analytics only, leave ads off -> Meta Pixel stays off.
    act(() => {
      checkboxes[0].click();
    });
    expect(checkboxes[0].checked).toBe(true);
    expect(checkboxes[1].checked).toBe(false);

    const saveBtn = container.querySelector("button.consent-save") as HTMLButtonElement;
    act(() => {
      saveBtn.click();
    });

    const stored = parseConsent(localStorage.getItem(CONSENT_KEY));
    expect(stored).toMatchObject({ version: CONSENT_VERSION, analytics: true, marketing: false });
    expect(pixelScriptUrl({ pixelId: DEFAULT_PIXEL_ID, marketing: stored?.marketing, hostname: "bookfront.ca" })).toBeNull();
    expect(container.querySelector(".consent")).toBeNull();
  });

  it("provides matching EN, FR, and ES banner copy and updated privacy Cookies wording", () => {
    expect(consentCopy.en.acceptAll).toBe("Accept all");
    expect(consentCopy.en.essentialOnly).toBe("Essential only");
    expect(consentCopy.en.choose).toBe("Choose");

    expect(consentCopy.fr.acceptAll).toBe("Tout accepter");
    expect(consentCopy.fr.essentialOnly).toBe("Essentiels seulement");
    expect(consentCopy.fr.choose).toBe("Choisir");

    expect(consentCopy.es.acceptAll).toBe("Aceptar todo");
    expect(consentCopy.es.essentialOnly).toBe("Solo esenciales");
    expect(consentCopy.es.choose).toBe("Elegir");

    for (const locale of ["en", "fr", "es"] as const) {
      const cookiesSection = legalCopy[locale].privacy.find((s) => s.h === "Cookies" || s.h === "Témoins");
      expect(cookiesSection, `${locale} cookies section exists`).toBeDefined();
      expect(cookiesSection!.p).toContain(consentCopy[locale].acceptAll);
      expect(cookiesSection!.p).toContain(consentCopy[locale].essentialOnly);
      expect(cookiesSection!.p).toContain(consentCopy[locale].choose);
      expect(cookiesSection!.p).not.toMatch(/Analytics only|Analytics and ads|Analyse seulement|Analyse et publicités|Solo análisis|Análisis y anuncios/);
    }
  });
});
