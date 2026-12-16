import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { add, approve } from "../../scripts/social/queue.mjs";
import { main } from "../../scripts/social/social.mjs";

const TOKEN = "SECRET-user-token-123";
const PAGE_TOKEN = "SECRET-page-token-456";

type Call = { url: string; method: string; auth: string; params: Record<string, string> };

let dir: string;
let queueFile: string;
let logs: string[];
let calls: Call[];

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "social-"));
  queueFile = path.join(dir, "queue.json");
  logs = [];
  calls = [];
  // Any request that bypasses the injected fetch fails instead of reaching the network.
  vi.stubGlobal("fetch", () => Promise.reject(new Error("real network call")));
});
afterEach(() => {
  vi.unstubAllGlobals();
  rmSync(dir, { recursive: true, force: true });
});

/** Fake Graph API. `override` may return a body (with `error` to fail the call). */
function graph(override: (call: Call) => object | undefined = () => undefined) {
  let n = 0;
  return async (url: string, init: RequestInit) => {
    const call: Call = {
      url,
      method: init.method ?? "GET",
      auth: (init.headers as Record<string, string>).Authorization,
      params: Object.fromEntries((init.body as URLSearchParams | undefined) ?? []),
    };
    calls.push(call);
    let body = override(call) as { error?: unknown } | undefined;
    if (!body) {
      if (url.includes("/me/accounts")) {
        body = { data: [{ id: "page1", name: "Shop", access_token: PAGE_TOKEN, instagram_business_account: { id: "ig1", username: "shop" } }] } as object;
      } else if (url.includes("status_code")) body = { status_code: "FINISHED" } as object;
      else body = { id: `id${++n}` } as object;
    }
    const result = body;
    return { ok: !result.error, status: result.error ? 400 : 200, json: async () => result } as Response;
  };
}

function run(argv: string[], { fetchImpl = graph(), token = TOKEN, sleep = async () => {} } = {}) {
  return main(argv, {
    queueFile,
    env: { IG_TOKEN: token } as unknown as NodeJS.ProcessEnv,
    tokenFile: path.join(dir, "no-such-token.env"),
    fetchImpl,
    sleep,
    log: (line: string) => logs.push(line),
    now: new Date("2030-01-01T00:00:00Z"),
    // The .mjs has no types for options without defaults (tokenFile, fetchImpl, sleep, now).
  } as Parameters<typeof main>[1]);
}

function queued(extra: Record<string, unknown> = {}, approved = true): string {
  const item = add(
    { kind: "image", mediaUrls: ["https://example.com/a.jpg"], caption: "Fresh cuts", targets: ["instagram"], postAt: undefined, ...extra },
    { queueFile },
  ) as { id: string };
  if (approved) approve(item.id, "owner", { queueFile });
  return item.id;
}

const items = () => JSON.parse(readFileSync(queueFile, "utf8"));
const edit = (patch: object) => writeFileSync(queueFile, JSON.stringify([{ ...items()[0], ...patch }]));
const posts = () => calls.filter((c) => c.method === "POST");

describe("approval gate", () => {
  it("never posts an unapproved item", async () => {
    queued({}, false);
    expect(await run(["run"])).toBe(0);
    expect(calls).toEqual([]);
    expect(items()[0].status).toBe("waiting");
  });

  it.each([
    ["caption", { caption: "Something else" }],
    ["media", { mediaUrls: ["https://example.com/other.jpg"] }],
    ["targets", { targets: ["instagram", "facebook"] }],
    ["approver removed", { approvedBy: undefined }],
  ])("refuses an item edited after approval: %s", async (_name, patch) => {
    queued();
    edit(patch);
    expect(await run(["run"])).toBe(1);
    expect(calls).toEqual([]);
    expect(items()[0].status).toBe("failed");
  });

  it("does not post before postAt", async () => {
    queued({ postAt: "2031-01-01T00:00:00Z" });
    await run(["run"]);
    expect(calls).toEqual([]);
  });

  it("refuses a banned phrase on add and on a hand-edited approved item", async () => {
    expect(await run(["add", "--kind", "image", "--url", "https://example.com/a.jpg", "--caption", "We answer 24/7"])).toBe(1);
    expect(logs.join()).toContain('banned phrase "24/7"');
    expect(existsSync(queueFile)).toBe(false);
    queued();
    edit({ caption: "Never\u00a0miss a booking" });
    expect(await run(["run"])).toBe(1);
    expect(calls).toEqual([]);
    expect(items()[0].error).toContain("banned phrase");
  });
});

describe("run", () => {
  it("dry run makes no fetch calls and changes nothing", async () => {
    const id = queued();
    const before = readFileSync(queueFile, "utf8");
    expect(await run(["run", "--dry-run"])).toBe(0);
    expect(calls).toEqual([]);
    expect(logs.join()).toContain(`Would post ${id}`);
    expect(readFileSync(queueFile, "utf8")).toBe(before);
  });

  it("publishes to Instagram in two steps: container, then media_publish", async () => {
    queued();
    expect(await run(["run"])).toBe(0);
    const [create, publish] = posts();
    expect(posts()).toHaveLength(2);
    expect(create.url).toMatch(/\/ig1\/media$/);
    expect(create.params).toEqual({ image_url: "https://example.com/a.jpg", caption: "Fresh cuts" });
    expect(publish.url).toMatch(/\/ig1\/media_publish$/);
    expect(publish.params).toEqual({ creation_id: "id1" });
    expect(items()[0]).toMatchObject({ status: "posted", results: { instagram: { id: "id2" } } });
    await run(["run"]);
    expect(posts()).toHaveLength(2);
  });

  it("polls a reel while IN_PROGRESS and publishes once FINISHED", async () => {
    queued({ kind: "reel", mediaUrls: ["https://example.com/a.mp4"] });
    const statuses = ["IN_PROGRESS", "IN_PROGRESS", "FINISHED"];
    const sleep = vi.fn(async () => {});
    const fetchImpl = graph((c) => (c.url.includes("status_code") ? { status_code: statuses.shift() } : undefined));
    expect(await run(["run"], { fetchImpl, sleep })).toBe(0);
    expect(sleep).toHaveBeenCalledTimes(2);
    expect(posts()[0].params.media_type).toBe("REELS");
    expect(calls.at(-1)?.url).toContain("media_publish");
  });

  it("gives up on a reel after 5 minutes without publishing", async () => {
    queued({ kind: "reel", mediaUrls: ["https://example.com/a.mp4"] });
    let slept = 0;
    const sleep = async (ms?: number) => void (slept += ms ?? 0);
    const fetchImpl = graph((c) => (c.url.includes("status_code") ? { status_code: "IN_PROGRESS" } : undefined));
    expect(await run(["run"], { fetchImpl, sleep })).toBe(1);
    expect(slept).toBe(5 * 60 * 1000);
    expect(posts()).toHaveLength(1);
    expect(items()[0].error).toContain("after 5 minutes");
  });

  it("posts a Facebook photo with the Page token", async () => {
    queued({ targets: ["facebook"] });
    expect(await run(["run"])).toBe(0);
    expect(posts()).toHaveLength(1);
    expect(posts()[0].url).toMatch(/\/page1\/photos$/);
    expect(posts()[0].auth).toBe(`Bearer ${PAGE_TOKEN}`);
  });

  it("posts at most 2 items per run", async () => {
    queued();
    queued();
    queued();
    expect(await run(["run"])).toBe(0);
    expect(items().map((i: { status: string }) => i.status)).toEqual(["posted", "posted", "approved"]);
  });

  it("stops at the first error", async () => {
    queued();
    queued();
    const fetchImpl = graph((c) => (c.method === "POST" ? { error: { message: "boom" } } : undefined));
    expect(await run(["run"], { fetchImpl })).toBe(1);
    expect(posts()).toHaveLength(1);
    expect(items().map((i: { status: string }) => i.status)).toEqual(["failed", "approved"]);
    expect(existsSync(`${queueFile}.lock`)).toBe(false);
  });

  it("does not double-post the target that succeeded before a partial failure", async () => {
    const id = queued({ targets: ["instagram", "facebook"] });
    const failing = graph((c) => (c.url.endsWith("/photos") ? { error: { message: "fb down" } } : undefined));
    expect(await run(["run"], { fetchImpl: failing })).toBe(1);
    expect(items()[0]).toMatchObject({ status: "failed", results: { instagram: { id: "id2" } } });

    calls = [];
    await run(["run"]);
    expect(calls).toEqual([]); // failed items wait for a new approval

    await run(["approve", id]);
    expect(await run(["run"])).toBe(0);
    expect(posts().map((c) => c.url.split("/").pop())).toEqual(["photos"]);
    expect(items()[0].status).toBe("posted");
  });
});

describe("tokens", () => {
  it.each([["run"], ["run", "--dry-run"], ["whoami"]])("without a token says not connected: %s %s", async (...argv) => {
    queued();
    expect(await run(argv.filter(Boolean), { token: "" })).toBe(0);
    expect(logs).toContain("Instagram not connected yet");
    expect(calls).toEqual([]);
    expect(items()[0].status).toBe("approved");
  });

  it("never puts either token in output, URLs, bodies or the queue file", async () => {
    queued({ targets: ["instagram", "facebook"] });
    // Graph echoes both secrets back in its error.
    const fetchImpl = graph((c) => (c.url.endsWith("/photos") ? { error: { message: `bad ${TOKEN} ${PAGE_TOKEN}` } } : undefined));
    expect(await run(["run"], { fetchImpl })).toBe(1);
    await run(["whoami"]);
    await run(["list"]);
    const seen = [...logs, readFileSync(queueFile, "utf8"), ...calls.map((c) => c.url + JSON.stringify(c.params))].join("\n");
    expect(seen).not.toContain(TOKEN);
    expect(seen).not.toContain(PAGE_TOKEN);
    expect(seen).toContain("bad [token] [token]");
  });
});
