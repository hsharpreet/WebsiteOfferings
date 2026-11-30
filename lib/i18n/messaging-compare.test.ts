import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BookingOptInShot, MessagingNumbersView } from "@/components/legal/MessagingNumbers";
import type { Locale } from "@/lib/i18n/types";

const locales: Locale[] = ["en", "fr", "es"];
const render = (l: Locale) =>
  renderToStaticMarkup(createElement(MessagingNumbersView, { locale: l, accountNumber: "(855) 772-2650", bookingNumber: "(888) 998-8266" }));

describe("/messaging two-numbers comparison", () => {
  it.each(locales)("shows both numbers, section links and the shared line (%s)", (l) => {
    const html = render(l);
    expect(html).toContain("(855) 772-2650");
    expect(html).toContain("(888) 998-8266");
    expect(html).toContain('href="#account-texts"');
    expect(html).toContain('href="#booking-texts"');
    expect(html).toContain("Tru Agentic AI Inc.");
    expect(html).toContain("STOP");
    expect(html).toContain("HELP");
    expect(html).toContain("grid-cols-1");
    expect(html).toContain("md:grid-cols-2");
  });

  it("is translated", () => {
    expect(render("en")).toContain("Our two text numbers");
    expect(render("fr")).toContain("Nos deux num");
    expect(render("es")).toContain("Nuestros dos n");
  });

  it.each(locales)("shows the 888 screenshot with alt and caption (%s)", (l) => {
    const html = renderToStaticMarkup(createElement(BookingOptInShot, { locale: l }));
    expect(html).toContain("/twilio/booking-opt-in-888-unticked.png");
    expect(html).toMatch(/alt="[^"]{20,}"/);
    expect(html).toContain("Royal Fades");
  });

  it("page wires the new pieces and the anchors exist", () => {
    const src = readFileSync(join(process.cwd(), "app/messaging/page.tsx"), "utf8");
    expect(src).toContain("<MessagingNumbers");
    expect(src).toContain("<BookingOptInShotAuto");
    expect(src).toContain('id="account-texts"');
    expect(src).toContain('id="booking-texts"');
  });
});
