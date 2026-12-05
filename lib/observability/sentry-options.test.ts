import * as Sentry from "@sentry/nextjs";
import { afterAll, describe, expect, it } from "vitest";
import { sentryEnvironment, sentryOptions } from "./sentry-options";

/** WEB-130: errors only, off without a DSN. Nothing here touches the network. */
const DSN = "https://publickey@o0.ingest.example.invalid/1";

describe("sentryOptions", () => {
  it.each([undefined, "", "   "])("is null (Sentry off) for DSN %j", (dsn) => {
    expect(sentryOptions(dsn, "bookfront.ca")).toBeNull();
  });

  it("trims the DSN and samples 10% of traces", () => {
    const options = sentryOptions(`  ${DSN}  `, "bookfront.ca")!;
    expect(options.dsn).toBe(DSN);
    expect(options.tracesSampleRate).toBe(0.1);
  });

  it("turns every personal data collection switch off", () => {
    expect(sentryOptions(DSN, undefined)!.dataCollection).toEqual({
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      stackFrameVariables: false,
      queues: false,
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
    });
  });

  it("has no Session Replay and removes session pings", () => {
    const options = sentryOptions(DSN, "bookfront.ca")! as Record<string, unknown> & {
      integrations: (d: { name: string }[]) => { name: string }[];
    };
    expect(options).not.toHaveProperty("replaysSessionSampleRate");
    expect(options).not.toHaveProperty("replaysOnErrorSampleRate");
    const kept = options.integrations([{ name: "BrowserSession" }, { name: "ProcessSession" }, { name: "Dedupe" }]);
    expect(kept.map((i) => i.name)).toEqual(["Dedupe"]);
  });
});

describe("sentryEnvironment", () => {
  it.each(["bookfront.ca", "www.bookfront.ca", "https://bookfront.ca/pricing", "Northline.Bookfront.ca", "bookfront.ca:443"])(
    "%s is production",
    (host) => expect(sentryEnvironment(host)).toBe("production"),
  );

  it.each([
    undefined,
    "",
    "localhost",
    "http://localhost:3000",
    "test.bookfront.ca",
    "https://bookfront-test.bookfront.ca",
    "notbookfront.ca",
    "bookfront.ca.evil.example",
  ])("%s is test", (host) => expect(sentryEnvironment(host)).toBe("test"));

  it("is passed into the options", () => {
    expect(sentryOptions(DSN, "https://test.bookfront.ca")!.environment).toBe("test");
    expect(sentryOptions(DSN, "https://bookfront.ca")!.environment).toBe("production");
  });
});

/** The real SDK with our options, and an in-memory transport in place of the network one. */
describe("sentryOptions in the real SDK", () => {
  const sent: unknown[] = [];
  // Built at run time: the SDK attaches the source lines around a stack frame, including this file.
  const ip = [203, 0, 113, 7].join(".");
  const trail = ["console", "secret"].join("-");

  afterAll(async () => {
    await Sentry.close(1000);
  });

  it("scrubs errors and spans on the way out, with no replay or session items", async () => {
    Sentry.init({
      ...sentryOptions(DSN, "localhost")!,
      tracesSampleRate: 1,
      transport: () => ({
        send: async (envelope: unknown) => {
          sent.push(envelope);
          return { statusCode: 200 };
        },
        flush: async () => true,
      }),
    });

    expect(Sentry.getClient()!.getOptions().integrations.map((i) => i.name)).not.toEqual(
      expect.arrayContaining(["ProcessSession"]),
    );

    Sentry.setUser({ email: "jane@example.com", ip_address: ip });
    Sentry.addBreadcrumb({ category: "console", message: trail });
    Sentry.startSpan(
      { name: "GET /d/SecretToken99", attributes: { "url.query": "phone=4037131007", note: "jane@example.com" } },
      () => {
        Sentry.captureException(new Error("Failed for jane@example.com at +14037131007 on /m/OtherToken"));
      },
    );
    await Sentry.flush(3000);

    const items = (sent as [unknown, [{ type: string }, unknown][]][]).flatMap((envelope) => envelope[1]);
    const types = items.map(([header]) => header.type);
    expect(types).toContain("event");
    expect(types).toContain("span");
    for (const type of types) expect(type).not.toMatch(/replay|session/);

    const text = JSON.stringify(items);
    expect(text).toContain("Failed for [email] at [phone] on /m/[token]");
    expect(text).toContain("GET /d/[token]");
    for (const secret of ["jane@", ip, "4037131007", "SecretToken99", "OtherToken", trail]) {
      expect(text).not.toContain(secret);
    }
  }, 20000);
});
