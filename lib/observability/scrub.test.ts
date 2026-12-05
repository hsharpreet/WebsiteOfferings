import { describe, expect, it } from "vitest";
import { scrubBreadcrumb, scrubEvent, scrubText } from "./scrub";

/** WEB-130: nothing personal may reach Sentry. Pure functions, no SDK, no network. */
describe("scrubText: emails", () => {
  it.each([
    "jane.doe@example.com",
    "JANE+shop@Mail.Example.CA",
    "jane.doe%40example.com",
    "o_neil-99@sub.domain.co.uk",
  ])("removes %s", (email) => {
    expect(scrubText(`Could not send to ${email} today`)).toBe("Could not send to [email] today");
  });

  it("removes several emails and keeps the sentence punctuation", () => {
    expect(scrubText("a@x.ca, b@y.com.")).toBe("[email], [email].");
  });

  it("removes an email inside a Postgres duplicate key message", () => {
    expect(scrubText("Key (email)=(jane@example.com) already exists.")).toBe("Key (email)=([email]) already exists.");
  });

  it("leaves package names and plain @ mentions alone", () => {
    const text = "Error in @sentry/nextjs@11.23.0 at 3 @ $5";
    expect(scrubText(text)).toBe(text);
  });

  it("removes an email with accented letters", () => {
    expect(scrubText("andré@exemple.ca")).toBe("[email]");
    expect(scrubText("andré.roy@éxemple.ca")).toBe("[email]");
  });

  it("strips a query on a host without a scheme, and an encoded phone", () => {
    expect(scrubText("bookfront.ca/onboarding?session_id=cs_x")).toBe("bookfront.ca/onboarding");
    expect(scrubText("to %2B14037131007 failed")).toBe("to [phone] failed");
  });
});

describe("scrubText: phone numbers", () => {
  it.each([
    "+14037131007",
    "+1 (403) 713-1007",
    "+1-403-713-1007",
    "(403) 713-1007",
    "(403)713-1007",
    "403-713-1007",
    "403.713.1007",
    "403 713 1007",
    "4037131007",
    "14037131007",
    "1-855-772-2650",
    "+442079460958",
  ])("removes %s", (phone) => {
    expect(scrubText(`Call ${phone} now`)).toBe("Call [phone] now");
  });

  it("removes a phone from a Postgres message", () => {
    expect(scrubText("Key (phone)=(4037131007) already exists.")).toBe("Key (phone)=([phone]) already exists.");
  });

  it.each([
    "event 4f9c2a1b8d7e4c0fa1234567890abcde",
    "id 550e8400-e29b-41d4-a716-446655440000",
    "at 2026-12-05T16:22:00.000Z",
    "span 1234567890123456",
    "price 1000 CAD for 500 texts",
    "order BF-123456",
    "chunk 8812-4037131007abc",
  ])("leaves ids, times and amounts alone: %s", (text) => {
    expect(scrubText(text)).toBe(text);
  });
});

describe("scrubText: URLs and private links", () => {
  it("drops the query string and fragment from a full URL", () => {
    expect(scrubText("GET https://x.supabase.co/rest/v1/clients?phone=eq.4037131007&name=Jane#top failed")).toBe(
      "GET https://x.supabase.co/rest/v1/clients failed",
    );
  });

  it("drops the query string from a site-relative path", () => {
    expect(scrubText("GET /onboarding?session_id=cs_test_abc123")).toBe("GET /onboarding");
  });

  it.each([
    ["/d/AbC123_secret-token", "/d/[token]"],
    ["/m/AbC123_secret-token", "/m/[token]"],
    ["/api/m/AbC123_secret-token", "/api/m/[token]"],
    ["https://bookfront.ca/d/AbC123?lang=fr", "https://bookfront.ca/d/[token]"],
    ["GET /m/AbC123/cancel", "GET /m/[token]/cancel"],
  ])("hides the private token in %s", (input, expected) => {
    expect(scrubText(input)).toBe(expected);
  });

  it("keeps the route pattern readable", () => {
    expect(scrubText("/d/[token]")).toBe("/d/[token]");
  });

  it("hides a short-link code", () => {
    expect(scrubText("https://bookfront.ca/b/x7k2pm")).not.toContain("x7k2pm");
  });
});

const EVENT_ID = "12345678901234567890123456789012";
const TRACE_ID = "4037131007403713100740371310074a";
const SPAN_ID = "4037131007000000";

function errorEvent() {
  return {
    event_id: EVENT_ID,
    timestamp: 1764950400.123,
    release: "4037131007",
    environment: "test",
    platform: "node",
    transaction: "GET /api/m/SecretToken99",
    message: "Booking failed for jane@example.com",
    user: { id: "u1", email: "jane@example.com", ip_address: "203.0.113.7" },
    request: {
      method: "POST",
      url: "https://bookfront.ca/api/m/SecretToken99?email=jane%40example.com",
      query_string: "email=jane%40example.com",
      cookies: { bf_admin: "cookievalue" },
      data: { name: "Jane Doe", message: "private note" },
      env: { REMOTE_ADDR: "203.0.113.7" },
      headers: {
        "User-Agent": "Mozilla/5.0",
        Cookie: "bf_admin=cookievalue",
        Authorization: "Bearer abc",
        Referer: "https://bookfront.ca/d/OtherToken",
        "X-Forwarded-For": "203.0.113.7",
      },
    },
    exception: {
      values: [
        {
          type: "Error",
          value: "SMS to +14037131007 failed",
          stacktrace: {
            frames: [{ filename: "app:///_next/server/app.js", lineno: 12, vars: { clientName: "Jane Doe" } }],
          },
        },
      ],
    },
    contexts: {
      trace: { trace_id: TRACE_ID, span_id: SPAN_ID, parent_span_id: SPAN_ID },
      nextjs: { request_path: "/d/SecretToken99", router_path: "/d/[token]" },
    },
    extra: {
      email: "someone",
      Phone: "someone",
      password: "hunter2",
      token: "tok_123",
      body: "private note",
      formData: { name: "Jane Doe" },
      payload: { name: "Jane Doe" },
      nested: [{ note: "reply to jane@example.com", count: 3, ok: false, none: null }],
    },
    breadcrumbs: [{ category: "fetch", timestamp: 1764950400, data: { url: "/api/x?name=Jane", status_code: 500 } }],
    debug_meta: { images: [{ debug_id: "4037131007" }] },
    sdk: { name: "sentry.javascript.nextjs", version: "11.23.0" },
  };
}

describe("scrubEvent: a realistic error event", () => {
  it("lets no personal data through", () => {
    const text = JSON.stringify(scrubEvent(errorEvent()));
    for (const secret of [
      "jane",
      "Jane Doe",
      "private note",
      "cookievalue",
      "Bearer abc",
      "203.0.113.7",
      "+14037131007",
      "SecretToken99",
      "OtherToken",
      "hunter2",
      "tok_123",
    ]) {
      expect(text).not.toContain(secret);
    }
  });

  it("removes the user, form fields, cookies, query string and local variables", () => {
    const out = scrubEvent(errorEvent()) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(out).not.toHaveProperty("user");
    expect(out.request).toEqual({
      method: "POST",
      url: "https://bookfront.ca/api/m/[token]",
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    expect(out.extra).toEqual({
      email: "[removed]",
      Phone: "[removed]",
      password: "[removed]",
      token: "[removed]",
      nested: [{ note: "reply to [email]", count: 3, ok: false, none: null }],
    });
    expect(out.exception.values[0].stacktrace.frames[0]).toEqual({ filename: "app:///_next/server/app.js", lineno: 12 });
  });

  it("keeps what is needed to debug: ids, times, release, routes", () => {
    const input = errorEvent();
    const out = scrubEvent(input) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    expect(out.event_id).toBe(EVENT_ID);
    expect(out.timestamp).toBe(input.timestamp);
    expect(out.release).toBe("4037131007");
    expect(out.contexts.trace).toEqual(input.contexts.trace);
    expect(out.debug_meta).toEqual(input.debug_meta);
    expect(out.sdk).toEqual(input.sdk);
    expect(out.environment).toBe("test");
    expect(out.contexts.nextjs).toEqual({ request_path: "/d/[token]", router_path: "/d/[token]" });
    expect(out.transaction).toBe("GET /api/m/[token]");
    expect(out.exception.values[0].value).toBe("SMS to [phone] failed");
  });

  it("does not change the original object", () => {
    const input = errorEvent();
    scrubEvent(input);
    expect(input).toEqual(errorEvent());
  });

  it("copes with a circular object and an odd request value", () => {
    const loop: Record<string, unknown> = { note: "jane@example.com" };
    loop.self = loop;
    const out = scrubEvent({ extra: loop, request: undefined });
    expect(JSON.stringify(out)).not.toContain("jane@");
    expect(JSON.stringify(out)).toContain("[removed]");
    expect(out).not.toHaveProperty("request", expect.anything());
  });
});

describe("scrubEvent: a streamed span (Sentry 11)", () => {
  const span = {
    trace_id: TRACE_ID,
    span_id: SPAN_ID,
    parent_span_id: SPAN_ID,
    name: "GET /d/SecretToken99",
    start_timestamp: 1764950400.1,
    end_timestamp: 1764950400.4,
    status: "ok",
    is_segment: true,
    attributes: {
      "sentry.op": "http.server",
      "sentry.segment.id": SPAN_ID,
      "sentry.segment.name": "GET /d/SecretToken99",
      "url.full": "https://bookfront.ca/d/SecretToken99?phone=4037131007",
      "url.query": "phone=4037131007",
      "url.fragment": "jane",
      "http.query": "phone=4037131007",
      "http.target": "/m/SecretToken99?x=1",
      "http.request.body.data": "private note",
      "http.request.header.cookie": "bf_admin=cookievalue",
      "user.email": "jane@example.com",
      "user.ip_address": "203.0.113.7",
      "http.response.status_code": 200,
    },
  };

  it("keeps the shape and ids, and removes personal data from the attributes", () => {
    const out = scrubEvent(span);
    expect(out).toEqual({
      ...span,
      name: "GET /d/[token]",
      attributes: {
        "sentry.op": "http.server",
        "sentry.segment.id": SPAN_ID,
        "sentry.segment.name": "GET /d/[token]",
        "url.full": "https://bookfront.ca/d/[token]",
        "http.target": "/m/[token]",
        "http.response.status_code": 200,
      },
    });
  });
});

describe("scrubBreadcrumb", () => {
  it.each(["console", "ui.click", "ui.input"])("drops %s trails", (category) => {
    expect(scrubBreadcrumb({ category, message: "Jane Doe" })).toBeNull();
  });

  it("cleans fetch and navigation trails", () => {
    expect(scrubBreadcrumb({ category: "fetch", data: { url: "/api/x?name=Jane", status_code: 500 } })).toEqual({
      category: "fetch",
      data: { url: "/api/x", status_code: 500 },
    });
    expect(scrubBreadcrumb({ category: "navigation", data: { from: "/d/SecretToken99", to: "/m/OtherToken" } })).toEqual({
      category: "navigation",
      data: { from: "/d/[token]", to: "/m/[token]" },
    });
  });

  it("cleans a trail with no category", () => {
    expect(scrubBreadcrumb({ message: "sent to jane@example.com" } as { category?: string })).toEqual({
      message: "sent to [email]",
    });
  });
});
