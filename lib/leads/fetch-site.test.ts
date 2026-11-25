import { describe, expect, it } from "vitest";
import { analyseSite } from "@/lib/leads/analyse";
import { candidateUrls, fetchSite } from "@/lib/leads/fetch-site";

const now = new Date("2026-11-25T12:00:00Z");
const biz = { phone: "(403) 555-0123" };

const page = (body: string, head = "") =>
  `<!doctype html><html><head><title>The Pet Place Calgary</title><meta name="viewport" content="width=device-width">${head}</head><body>${body}</body></html>`;
const real = page(
  `<a href="/services">Services</a><a href="/team">Team</a><a href="/contact">Contact</a><a href="tel:+14035550123">Call</a><a href="https://booksy.com/pet">Book online</a>
   <p>${"We groom dogs in Calgary and have for years. ".repeat(30)}</p><p>123 4 St SW, Calgary, AB T2P 1A1</p><footer>© 2026 Pet Place</footer>`,
  `<meta name="description" content="Dog grooming in Calgary. Book your visit online today.">`,
);

const respond = (status: number, html = "", url = "") => {
  const r = new Response(html, { status });
  Object.defineProperty(r, "url", { value: url });
  return r;
};
const networkError = (code: string, name = "TypeError") => Object.assign(new TypeError("fetch failed"), { name, cause: { code } });

/** A fake network: `routes` maps a URL to what it does. Unlisted URLs fail with DNS. */
function fake(routes: Record<string, () => Response | Promise<Response>>) {
  const calls: { url: string; ua: string; method: string }[] = [];
  const impl = async (url: string, init: RequestInit) => {
    calls.push({ url, ua: String((init.headers as Record<string, string>)["User-Agent"]), method: String(init.method) });
    const route = routes[url];
    if (!route) throw networkError("ENOTFOUND");
    return route();
  };
  return { impl, calls };
}

describe("fetchSite", () => {
  it("reads a real working site with a browser User-Agent and GET", async () => {
    const f = fake({ "https://petplace.example/": () => respond(200, real, "https://petplace.example/") });
    const site = await fetchSite("https://petplace.example/", f.impl, 0);
    expect(site.status).toBe(200);
    expect(f.calls[0].method).toBe("GET");
    expect(f.calls[0].ua).toMatch(/Mozilla\/5\.0 .*Chrome/);
    expect(analyseSite(site, biz, now).verdict).toBe("modern");
  });

  it("follows a redirect to the address people really use", async () => {
    const f = fake({ "http://petplace.example/": () => respond(200, real, "https://www.petplace.example/") });
    const site = await fetchSite("http://petplace.example/", f.impl, 0);
    expect(site.finalUrl).toBe("https://www.petplace.example/");
    expect(analyseSite(site, biz, now).unchecked).toBeUndefined();
  });

  it("finds the site on www or https when the listed address fails", async () => {
    const f = fake({ "https://www.petplace.example/": () => respond(200, real, "https://www.petplace.example/") });
    const site = await fetchSite("http://petplace.example/", f.impl, 0);
    expect(site.status).toBe(200);
    expect(candidateUrls("http://petplace.example/")).toContain("https://www.petplace.example/");
  });

  it("retries once after a server hiccup and then reads the site", async () => {
    let n = 0;
    const f = fake({ "https://petplace.example/": () => (n++ === 0 ? respond(502) : respond(200, real, "https://petplace.example/")) });
    expect((await fetchSite("https://petplace.example/", f.impl, 0)).status).toBe(200);
  });

  it("a blocked site (403 everywhere) is 'could not check', never broken", async () => {
    const f = fake({ "https://petplace.example/": () => respond(403, "Forbidden"), "https://www.petplace.example/": () => respond(403, "Forbidden"), "http://petplace.example/": () => respond(403, "Forbidden") });
    const r = analyseSite(await fetchSite("https://petplace.example/", f.impl, 0), biz, now);
    expect(r.verdict).toBe("unchecked");
    expect(r.unchecked).toBe(true);
    expect(r.summary).toMatch(/Couldn't check the site automatically/);
  });

  it("a Cloudflare challenge page is 'could not check' and says so", async () => {
    const f = fake({ "https://petplace.example/": () => respond(403, "<title>Just a moment...</title>") });
    const r = analyseSite(await fetchSite("https://petplace.example/", f.impl, 0), biz, now);
    expect(r.verdict).toBe("unchecked");
    expect(r.pointers[0]).toMatch(/security service/);
  });

  it("a timeout is 'could not check', never broken", async () => {
    const impl = async () => {
      throw Object.assign(new Error("timed out"), { name: "TimeoutError" });
    };
    const site = await fetchSite("https://slow.example/", impl, 0);
    expect(site.error).toBe("timeout");
    expect(analyseSite(site, biz, now).verdict).toBe("unchecked");
  });

  it("an unknown certificate problem is 'could not check'; an expired one is broken", async () => {
    const bad = async () => {
      throw networkError("UNABLE_TO_VERIFY_LEAF_SIGNATURE");
    };
    expect(analyseSite(await fetchSite("https://x.example/", bad, 0), biz, now).verdict).toBe("unchecked");
    const expired = async () => {
      throw networkError("CERT_HAS_EXPIRED");
    };
    expect(analyseSite(await fetchSite("https://x.example/", expired, 0), biz, now).verdict).toBe("broken");
  });

  it("says broken for a name that does not exist, and for a 500 that stays", async () => {
    expect(analyseSite(await fetchSite("https://gone.example/", fake({}).impl, 0), biz, now).verdict).toBe("broken");
    const f = fake({ "https://petplace.example/": () => respond(500, "oops"), "https://www.petplace.example/": () => respond(500, "oops") });
    expect(analyseSite(await fetchSite("https://petplace.example/", f.impl, 0), biz, now).verdict).toBe("broken");
  });

  it("a 503 is never called broken (it is often a robot block)", async () => {
    const f = fake({ "https://petplace.example/": () => respond(503, "busy") });
    expect(analyseSite(await fetchSite("https://petplace.example/", f.impl, 0), biz, now).verdict).toBe("unchecked");
  });

  it("will not fetch addresses inside our own network", async () => {
    const f = fake({});
    expect((await fetchSite("http://127.0.0.1/", f.impl, 0)).error).toBe("error");
    expect(f.calls).toHaveLength(0);
  });
});

describe("analyseSite and modern site builders", () => {
  it("a script-only page (empty shell) is 'could not check', not old, thin or one page", () => {
    const shell = `<!doctype html><html><head><title>Paws</title><meta name="viewport" content="width=device-width"></head><body><div id="root"></div><script src="/static/app.js"></script></body></html>`;
    const r = analyseSite({ url: "https://paws.example", finalUrl: "https://paws.example/", status: 200, html: shell }, biz, now);
    expect(r.verdict).toBe("unchecked");
    expect(r.pointers.join(" ")).not.toMatch(/very little text|single page|old|nobody has updated/i);
  });

  it("a Wix page with only a little raw text is not called thin or one page", () => {
    const wix = page(`<script src="https://static.wixstatic.com/x.js"></script><a href="/">Home</a><p>${"Dog grooming in Calgary. ".repeat(20)}</p><a href="tel:+14035550123">Call</a>`, `<meta name="description" content="Dog grooming in Calgary and area, book today.">`);
    const r = analyseSite({ url: "https://paws.example", finalUrl: "https://paws.example/", status: 200, html: wix }, biz, now);
    expect(r.verdict).not.toBe("outdated");
    expect(r.onePage).toBe(false);
    expect(r.pointers.join(" ")).not.toMatch(/very little text|single page/);
  });
});

describe("listings without a normal website", () => {
  it("a Facebook link is 'no website of their own', not broken", () => {
    const r = analyseSite({ url: "https://www.facebook.com/petplace", status: 0 }, biz, now);
    expect(r.verdict).toBe("social_only");
  });

  it("no listed site says so plainly and tells the caller to search first", () => {
    const r = analyseSite({ url: "", status: 0 }, biz, now);
    expect(r.verdict).toBe("none");
    expect(r.summary).toBe("No website listed on Google");
    expect(r.pointers[0]).toMatch(/Search their name yourself/);
  });
});
