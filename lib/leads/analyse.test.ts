import { describe, expect, it } from "vitest";
import { analyseSite, copyrightYear, leadScore, openingLine, staffSignalFromText, visibleText } from "@/lib/leads/analyse";
import { planQueries } from "@/lib/leads/run";

const now = new Date("2026-11-14T18:00:00Z");
const biz = { phone: "(403) 555-0123" };

const modern = `<!doctype html><html><head><title>Fade Co Barbers Calgary</title>
<meta name="viewport" content="width=device-width"><meta name="description" content="Barbershop in Calgary. Book your cut online today.">
</head><body><a href="/services">Services</a><a href="/team">Team</a><a href="/contact">Contact</a>
<a href="tel:+14035550123">Call</a><a href="https://booksy.com/fade-co">Book online</a>
<p>${"We cut hair in Calgary and have for years. ".repeat(30)}</p><p>123 4 St SW, Calgary, AB T2P 1A1</p><footer>© 2026 Fade Co</footer></body></html>`;

const old = `<html><head><title>Joe's</title><script src="/js/jquery-1.7.2.min.js"></script></head>
<body><center><font size="2">Welcome to Joe's Barber Shop</font></center><table><tr><td>Call us</td></tr></table>
<p>Copyright 2009-2013 Joe's Barber Shop</p></body></html>`;

describe("analyseSite", () => {
  it("reports a listing with no website", () => {
    const r = analyseSite({ url: "", status: 0 }, biz, now);
    expect(r.verdict).toBe("none");
    expect(r.pointers[0]).toContain("no website");
  });

  it("treats a Facebook or booking-app link as no website of their own", () => {
    expect(analyseSite({ url: "https://www.facebook.com/joesbarber", status: 200, html: "<html></html>" }, biz, now).verdict).toBe("social_only");
    const booking = analyseSite({ url: "https://joes.booksy.com/", status: 200, html: "<html></html>" }, biz, now);
    expect(booking.verdict).toBe("social_only");
    expect(booking.onlineBooking).toBe(true);
  });

  it("reports a site that does not load, and says why", () => {
    expect(analyseSite({ url: "http://joes.ca", status: 0, error: "dns" }, biz, now).summary).toContain("no longer exists");
    expect(analyseSite({ url: "http://joes.ca", status: 404, html: "Not found" }, biz, now).verdict).toBe("broken");
  });

  it("spots an old website and dates it from its own clues", () => {
    const r = analyseSite({ url: "http://joes.ca", finalUrl: "http://joes.ca/", status: 200, html: old }, biz, now);
    expect(r.verdict).toBe("outdated");
    expect(r.mobileFriendly).toBe(false);
    expect(r.https).toBe(false);
    expect(r.estimatedYear).toBe(2014);
    expect(r.onePage).toBe(true);
    expect(r.pointers.join(" ")).toContain("2013");
    expect(r.pointers.join(" ")).toContain("not made for phones");
    expect(r.summary).toContain("Old website");
  });

  it("recognises a modern site with booking, its platform aside", () => {
    const r = analyseSite({ url: "https://fadeco.ca", finalUrl: "https://fadeco.ca/", status: 200, html: modern }, biz, now);
    expect(r.verdict).toBe("modern");
    expect(r.onlineBooking).toBe(true);
    expect(r.phoneOnSite).toBe(true);
    expect(r.addressOnSite).toBe(true);
    expect(r.onePage).toBe(false);
  });

  it("names the platform", () => {
    const wp = modern.replace("</head>", '<link rel="stylesheet" href="/wp-content/themes/x/style.css"></head>');
    expect(analyseSite({ url: "https://fadeco.ca", status: 200, html: wp }, biz, now).platform).toBe("WordPress");
  });

  it("calls a parked domain broken", () => {
    const r = analyseSite({ url: "http://joes.ca", status: 200, html: "<html><body>This domain is for sale. Buy this domain today.</body></html>" }, biz, now);
    expect(r.verdict).toBe("broken");
  });
});

describe("helpers", () => {
  it("reads the latest copyright year and ignores impossible ones", () => {
    expect(copyrightYear("© 2012 – 2017 Fade", 2026)).toBe(2017);
    expect(copyrightYear("&copy; 2031 Fade", 2026)).toBeNull();
    expect(copyrightYear("no year here", 2026)).toBeNull();
  });

  it("strips scripts and tags from the text", () => {
    expect(visibleText("<p>Hello</p><script>var x = 1;</script><b>there</b>")).toBe("Hello there");
  });

  it("sees an explicit size signal: a team count, N staff or several chairs", () => {
    expect(staffSignalFromText("Meet our team of four stylists.")).toBe(true);
    expect(staffSignalFromText("We have 3 barbers and 2 chairs.")).toBe(true);
    expect(staffSignalFromText("5 physiotherapists on staff.")).toBe(true);
    expect(staffSignalFromText("several treatment rooms")).toBe(true);
    expect(staffSignalFromText("One chair, one barber, by appointment.")).toBe(false);
    expect(staffSignalFromText("")).toBe(false);
  });

  it("counts 3+ distinct staff first names as a size signal", () => {
    expect(staffSignalFromText("Meet Sarah, Mike and Priya.")).toBe(true);
    expect(staffSignalFromText("Sarah, Mike and Priya are our stylists.")).toBe(true);
    expect(staffSignalFromText("Sarah and Mike cut hair.")).toBe(false);
    expect(staffSignalFromText("Cuts, Colours and Waxing on offer.")).toBe(false);
  });

  it("does not read a bare team mention as staff", () => {
    expect(staffSignalFromText("the team was nice")).toBe(false);
    expect(staffSignalFromText("Our team is ready to help.")).toBe(false);
    expect(staffSignalFromText("Meet our team")).toBe(false);
  });

  it("reports staffNamed on a page that names a team", () => {
    const html = `<html><head><title>Team</title></head><body>Our team of 4 stylists is ready. ${"We do hair. ".repeat(30)}</body></html>`;
    expect(analyseSite({ url: "https://team.ca", status: 200, html }, biz, now).staffNamed).toBe(true);
    expect(analyseSite({ url: "https://solo.ca", status: 200, html: "<html><body>One chair barbershop.</body></html>" }, biz, now).staffNamed).toBe(false);
  });

  it("scores an established shop with no website far above a chain with a modern one", () => {
    const best = leadScore({ verdict: "none", onlineBooking: false }, 4.7, 60);
    const worst = leadScore({ verdict: "modern", onlineBooking: true }, 4.2, 2400);
    expect(best).toBeGreaterThan(85);
    expect(worst).toBeLessThan(10);
  });

  it("opens with their reviews when they are good", () => {
    expect(openingLine("Fade Co", { verdict: "none" }, 4.8, 120)).toContain("4.8 stars from 120 reviews");
    expect(openingLine("Fade Co", { verdict: "none" }, null, null)).not.toContain("stars");
  });

  it("rotates the searches by day and keeps them all", () => {
    const a = planQueries("Calgary, AB", "barbershop", 0);
    const b = planQueries("Calgary, AB", "barbershop", 1);
    expect(a).toHaveLength(16);
    expect(a[0]).toBe("barber shop in Calgary, AB");
    expect(b[0]).toBe(a[1]);
    expect([...b].sort()).toEqual([...a].sort());
  });
});

import { AI_RECEPTIONIST, AI_TILE, money } from "@/lib/pricing";
import { callScript, leadScores, recommendOffer } from "@/lib/leads/offer";

describe("what to offer", () => {
  it("offers a website when there is none, and both when the business is busy", () => {
    expect(recommendOffer({ verdict: "none", onlineBooking: false }, 12).offer).toBe("website");
    expect(recommendOffer({ verdict: "outdated", onlineBooking: false }, 300).offer).toBe("both");
  });
  it("never offers a new website to a business with a good one", () => {
    expect(recommendOffer({ verdict: "modern", onlineBooking: true }, 900).offer).toBe("ai_receptionist");
  });
  it("writes a script that names the business and prices it from the price list", () => {
    const report = { verdict: "modern" as const, onlineBooking: true };
    const script = callScript("Paws & Co", report, recommendOffer(report, 80), "I had a look at your website.");
    const text = script.join(" ");
    expect(text).toContain("Paws & Co");
    expect(text).toContain("I had a look at your website.");
    expect(text).toContain(money(AI_TILE.setup));
    expect(text).toContain(`${AI_RECEPTIONIST.simultaneousCalls} calls at once`);
    expect(text).not.toMatch(/Always say/);
  });
  it("scores a good website high, a new website low and a busy clinic's need for the AI high", () => {
    const s = leadScores({ verdict: "modern", onlineBooking: true, mobileFriendly: true, onePage: false }, "dental clinic", 300, "good");
    expect(s.website.value).toBeGreaterThanOrEqual(75);
    expect(s.newWebsite.value).toBeLessThanOrEqual(35);
    expect(s.ai.value).toBeGreaterThanOrEqual(70);
  });
  it("says a tattoo shop with few reviews is unlikely to want the AI, and gives the reason", () => {
    const s = leadScores({ verdict: "none", onlineBooking: false, mobileFriendly: false, onePage: false }, "tattoo shop", 3);
    expect(s.ai.value).toBeLessThan(40);
    expect(s.ai.why).toMatch(/Instagram/);
    expect(s.website.value).toBe(0);
  });
  it("does not guess a score for a website it could not read", () => {
    const s = leadScores({ verdict: "basic", unchecked: true, onlineBooking: false, mobileFriendly: false, onePage: false }, "dog groomer", 128);
    expect(s.website.value).toBeNull();
    expect(s.newWebsite.value).toBeNull();
    expect(s.ai.value).not.toBeNull();
  });
  it("treats a connection that timed out as unread, not broken", () => {
    const r = analyseSite({ url: "https://www.thepetropolitan.ca/", status: 0, error: "timeout" }, { phone: "" }, new Date("2026-11-16T12:00:00Z"));
    expect(r.unchecked).toBe(true);
    expect(analyseSite({ url: "https://gone.example", status: 0, error: "dns" }, { phone: "" }, new Date("2026-11-16T12:00:00Z")).verdict).toBe("broken");
  });
});

describe("a website that refuses automatic checks", () => {
  it("is not called broken", () => {
    const r = analyseSite({ url: "https://ramsay.example", status: 403, html: "Forbidden" }, { phone: "(403) 555-0199" }, new Date("2026-11-15T12:00:00Z"));
    expect(r.unchecked).toBe(true);
    expect(r.verdict).not.toBe("broken");
    expect(openingLine("Ramsay Grooming", r, 4.9, 128)).not.toMatch(/didn't open|website/i);
  });
});
