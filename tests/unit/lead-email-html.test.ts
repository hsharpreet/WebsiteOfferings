import { afterEach, describe, expect, it, vi } from "vitest";
import { appendEmailFooter, appendEmailFooterHtml, sendEmail } from "@/lib/email";
import { leadInfoEmail, sampleLeadEmail } from "@/lib/leads/info-email";

/** HTML version of the lead email. No real email: fetch is mocked. */
const hrefs = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
const strong = (html: string) => [...html.matchAll(/<strong[^>]*>(.*?)<\/strong>/g)].map((m) => m[1]);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("lead email HTML", () => {
  it("escapes the business name everywhere", () => {
    const { html, text } = sampleLeadEmail({ name: "<b>&Co" });
    expect(html).not.toContain("<b>");
    expect(strong(html)).toContain("&lt;b&gt;&amp;Co");
    expect(text).toContain("We tried calling <b>&Co today");
  });

  it("leaves the plain-text part as it was", () => {
    expect(leadInfoEmail("Joe's Barbers", ["ai"]).text).toBe(
      [
        "Hi,",
        "My name is Kimmi, from Bookfront. We tried calling Joe's Barbers today and couldn't reach the owner. Could you please pass this on to them?",
        "I came across Joe's Barbers while looking at local businesses in your area.",
        "Custom AI receptionist\nCalls in rush hours, evenings and weekends can land in voicemail, and some new callers try the next place. As backup phone support in the hours you choose, it can help so fewer callers end up in voicemail. It takes up to 2 calls at once, answers common questions, books appointments or takes a message.\nHow it works: https://bookfront.ca/ai-receptionist",
        "Prices: https://bookfront.ca/pricing\nFull refund within 7 days (conditions on that page).",
        "Questions? Reply to this email or call 403-713-1007.",
        "Thank you,\nKimmi\nBookfront",
        "Not interested? Reply STOP or unsubscribe and we won't email again.",
      ].join("\n\n"),
    );
  });

  it("bolds and highlights the known parts", () => {
    const { html } = sampleLeadEmail();
    expect(strong(html)).toEqual(
      expect.arrayContaining([
        "Maple Barbers",
        "4.6 stars from 120 Google reviews",
        "up to 2 calls at once",
        "books appointments",
        "Full refund within 7 days",
      ]),
    );
    expect(html).toMatch(/<h2[^>]*>Website or booking system<\/h2>/);
    expect(html).toMatch(/<h2[^>]*>Custom AI receptionist<\/h2>/);
  });

  it("has no review highlight on the general line", () => {
    expect(sampleLeadEmail({ rating: null }).html).not.toContain("Google reviews");
  });

  it("keeps the CASL lines in both parts and has no images", () => {
    const { html, text } = sampleLeadEmail();
    const fullText = appendEmailFooter(text);
    const fullHtml = appendEmailFooterHtml(html);
    for (const line of ["Kimmi", "Reply STOP or unsubscribe", "Tru Agentic AI Inc.", "https://bookfront.ca/about#contact"]) {
      expect(fullText).toContain(line);
      expect(fullHtml).toContain(line);
    }
    expect(fullHtml).not.toMatch(/<img|url\(/i);
    expect(fullHtml.indexOf("Contact details")).toBeLessThan(fullHtml.indexOf("</body>"));
  });

  it("links to the right pages", () => {
    const { html } = sampleLeadEmail();
    expect(hrefs(html)).toEqual([
      "https://bookfront.ca/demos",
      "https://bookfront.ca/ai-receptionist",
      "https://bookfront.ca/pricing",
    ]);
    for (const label of ["See examples", "How it works", "Prices"]) expect(html).toContain(`>${label}</a>`);
  });

  it("is sent with both parts", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { subject, text, html } = sampleLeadEmail();
    await sendEmail({ to: ["a@example.com"], subject, text, html });
    const payload = JSON.parse(String((fetchMock.mock.calls[0]?.[1] as RequestInit).body));
    expect(payload.text).toBe(appendEmailFooter(text));
    expect(payload.html).toBe(appendEmailFooterHtml(html));
  });
});
