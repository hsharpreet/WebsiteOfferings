// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SRC = readFileSync(join(process.cwd(), "public", "embed.js"), "utf8");
const ORIGIN = "https://bookfront.ca";

/** Put a snippet in the page, then run embed.js the way the browser would. */
function paste(attrs: Record<string, string> = {}, host: HTMLElement = document.body) {
  const s = document.createElement("script");
  s.setAttribute("src", `${ORIGIN}/embed.js`);
  s.setAttribute("data-shop", "royal-fades");
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  host.appendChild(s);
  return s;
}
function run() {
  new Function(SRC)();
}
function frames() {
  return Array.from(document.querySelectorAll("iframe"));
}
function height(frame: HTMLIFrameElement, h: number, origin = ORIGIN, slug = "royal-fades") {
  window.dispatchEvent(
    new MessageEvent("message", { data: { type: "bookfront:height", slug, height: h }, origin, source: frame.contentWindow }),
  );
}
function key(k: string) {
  document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
}

beforeEach(() => {
  document.body.innerHTML = "";
  document.documentElement.style.overflow = "";
  delete (window as unknown as Record<string, unknown>).BookfrontEmbed;
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("embed.js inline", () => {
  it("creates an iframe to /book/<slug> with the language and accent", () => {
    paste({ "data-lang": "fr", "data-accent": "#b3202a" });
    run();
    const [f] = frames();
    expect(f.getAttribute("src")).toBe(`${ORIGIN}/book/royal-fades?lang=fr&accent=b3202a`);
    expect(f.style.width).toBe("100%");
  });

  it("ignores a bad slug and a bad accent", () => {
    paste({ "data-shop": "../x" });
    run();
    expect(frames()).toHaveLength(0);
    document.body.innerHTML = "";
    delete (window as unknown as Record<string, unknown>).BookfrontEmbed;
    paste({ "data-accent": "red;x" });
    run();
    expect(frames()[0].getAttribute("src")).toBe(`${ORIGIN}/book/royal-fades?lang=en`);
  });

  it("sets the height from the page's message", () => {
    paste();
    run();
    const [f] = frames();
    height(f, 812.4);
    expect(f.style.height).toBe("813px");
  });

  it("rejects a message from another origin, another frame or another shop", () => {
    paste();
    run();
    const [f] = frames();
    height(f, 700, "https://evil.example");
    expect(f.style.height).toBe("560px");
    window.dispatchEvent(
      new MessageEvent("message", { data: { type: "bookfront:height", slug: "royal-fades", height: 700 }, origin: ORIGIN, source: window }),
    );
    expect(f.style.height).toBe("560px");
    height(f, 700, ORIGIN, "someone-else");
    expect(f.style.height).toBe("560px");
    height(f, Number.NaN);
    expect(f.style.height).toBe("560px");
  });

  it("shows the fallback line after 8 s without a message, with the phone", () => {
    paste({ "data-phone": "780-555-0100", "data-lang": "es" });
    run();
    vi.advanceTimersByTime(7999);
    expect(document.querySelector("[data-bookfront=fallback]")).toBeNull();
    vi.advanceTimersByTime(1);
    const box = document.querySelector("[data-bookfront=fallback]")!;
    expect(box.textContent).toContain("Abrir la página de reservas");
    const links = box.querySelectorAll("a");
    expect(links[0].getAttribute("href")).toBe(`${ORIGIN}/book/royal-fades`);
    expect(links[1].getAttribute("href")).toBe("tel:7805550100");
    expect(links[1].textContent).toBe("780-555-0100");
  });

  it("has no phone link when data-phone is not set, and no fallback when the page answered", () => {
    paste();
    run();
    vi.advanceTimersByTime(8000);
    expect(document.querySelectorAll("[data-bookfront=fallback] a")).toHaveLength(1);
    document.body.innerHTML = "";
    delete (window as unknown as Record<string, unknown>).BookfrontEmbed;
    paste();
    run();
    height(frames()[0], 600);
    vi.advanceTimersByTime(20000);
    expect(document.querySelector("[data-bookfront=fallback]")).toBeNull();
  });

  it("removes the fallback if the page answers late", () => {
    paste();
    run();
    vi.advanceTimersByTime(9000);
    expect(document.querySelector("[data-bookfront=fallback]")).not.toBeNull();
    height(frames()[0], 650);
    expect(document.querySelector("[data-bookfront=fallback]")).toBeNull();
  });
});

describe("embed.js button popup", () => {
  function setup(width = 1024) {
    Object.defineProperty(window, "innerWidth", { value: width, configurable: true });
    paste({ "data-mode": "button", "data-accent": "#b3202a", "data-lang": "fr" });
    run();
    const btn = document.querySelector<HTMLButtonElement>("[data-bookfront=button]")!;
    return btn;
  }

  it("shows a localized, accent-coloured button and no iframe until clicked", () => {
    const btn = setup();
    expect(btn.textContent).toBe("Réserver");
    expect(btn.style.background).toMatch(/b3202a|179, 32, 42/i);
    expect(frames()).toHaveLength(0);
  });

  it("opens a popup with the iframe and closes with the close button, Esc and a backdrop click", () => {
    const btn = setup();
    btn.focus();
    btn.click();
    const popup = document.querySelector<HTMLElement>("[data-bookfront=popup]")!;
    expect(popup.getAttribute("role")).toBe("dialog");
    expect(frames()).toHaveLength(1);
    expect(document.activeElement?.getAttribute("data-bookfront")).toBe("close");
    expect(document.documentElement.style.overflow).toBe("hidden");

    document.querySelector<HTMLButtonElement>("[data-bookfront=close]")!.click();
    expect(document.querySelector("[data-bookfront=popup]")).toBeNull();
    expect(document.activeElement).toBe(btn);
    expect(document.documentElement.style.overflow).toBe("");

    btn.click();
    key("Escape");
    expect(document.querySelector("[data-bookfront=popup]")).toBeNull();
    expect(document.activeElement).toBe(btn);

    btn.click();
    document.querySelector<HTMLElement>("[data-bookfront=popup]")!.click();
    expect(document.querySelector("[data-bookfront=popup]")).toBeNull();
    expect(document.activeElement).toBe(btn);
  });

  it("does not close when the panel itself is clicked", () => {
    const btn = setup();
    btn.click();
    frames()[0].click();
    expect(document.querySelector("[data-bookfront=popup]")).not.toBeNull();
  });

  it("is full screen under 640 px and a card above it", () => {
    let btn = setup(380);
    btn.click();
    const panel = () => document.querySelector<HTMLElement>("[data-bookfront=popup] > div")!;
    expect(panel().style.width).toBe("100%");
    expect(panel().style.height).toBe("100%");
    key("Escape");
    document.body.innerHTML = "";
    delete (window as unknown as Record<string, unknown>).BookfrontEmbed;
    btn = setup(1024);
    btn.click();
    expect(panel().style.width).not.toBe("100%");
  });

  it("gets its height from the page and shows the fallback after 8 s inside the popup", () => {
    const btn = setup();
    btn.click();
    height(frames()[0], 900);
    expect(frames()[0].style.height).toBe("900px");
    key("Escape");
    btn.click();
    vi.advanceTimersByTime(8000);
    expect(document.querySelector("[data-bookfront=popup] [data-bookfront=fallback]")).not.toBeNull();
  });

  it("closing before 8 s leaves no timer to add a fallback later", () => {
    const btn = setup();
    btn.click();
    key("Escape");
    vi.advanceTimersByTime(10000);
    expect(document.querySelector("[data-bookfront=fallback]")).toBeNull();
  });
});

describe("embed.js several on one page", () => {
  it("keeps two inline embeds apart", () => {
    paste({ "data-shop": "shop-a" });
    paste({ "data-shop": "shop-b" });
    run();
    run(); // a second copy of the file (two pasted tags) must not double up
    const [a, b] = frames();
    expect(frames()).toHaveLength(2);
    expect(a.getAttribute("src")).toContain("/book/shop-a");
    expect(b.getAttribute("src")).toContain("/book/shop-b");
    height(a, 700, ORIGIN, "shop-a");
    expect(a.style.height).toBe("700px");
    expect(b.style.height).toBe("560px");
    vi.advanceTimersByTime(8000);
    // only b never answered
    expect(document.querySelectorAll("[data-bookfront=fallback]")).toHaveLength(1);
  });

  it("mixes an inline embed and a button, and uses one global only", () => {
    const before = new Set(Object.keys(window));
    paste({ "data-shop": "shop-a" });
    paste({ "data-shop": "shop-b", "data-mode": "button" });
    run();
    expect(document.querySelectorAll("[data-bookfront=inline]")).toHaveLength(1);
    expect(document.querySelectorAll("[data-bookfront=button]")).toHaveLength(1);
    const added = Object.keys(window).filter((k) => !before.has(k));
    expect(added).toEqual(["BookfrontEmbed"]);
  });

  it("reads its origin from its own src", () => {
    const s = paste();
    s.setAttribute("src", "https://book.example.ca/embed.js");
    run();
    expect(frames()[0].getAttribute("src")).toMatch(/^https:\/\/book\.example\.ca\/book\/royal-fades/);
    height(frames()[0], 800, ORIGIN);
    expect(frames()[0].style.height).toBe("560px");
    height(frames()[0], 800, "https://book.example.ca");
    expect(frames()[0].style.height).toBe("800px");
  });

  it("sets no cookies", () => {
    paste();
    run();
    expect(document.cookie).toBe("");
  });
});
