/**
 * Looks at a business's Google listing and the HTML of its website and says, in plain words,
 * what a caller can mention: no website, a broken one, an old one, no online booking, and so on.
 * Pure: no network. `fetchSite` in lib/leads/run.ts does the download and passes the result in.
 * Everything here is a signal read from the page source, not a judgement of the business.
 */

export interface SiteFetch {
  /** The address Google lists. Empty when the listing has no website. */
  url: string;
  /** Where the request ended after redirects. */
  finalUrl?: string;
  /** HTTP status, or 0 when the site could not be reached at all. */
  status: number;
  /** Why it could not be reached: "timeout", "dns", "ssl", "refused" or "error". */
  error?: string;
  html?: string;
  lastModified?: string;
}

export type SiteVerdict = "none" | "social_only" | "broken" | "outdated" | "basic" | "modern";

export interface SiteReport {
  verdict: SiteVerdict;
  /** One line for the table, e.g. "Old website (about 2014), WordPress". */
  summary: string;
  platform: string;
  /** Our best guess at when the site was last really worked on. Null when there is no clue. */
  estimatedYear: number | null;
  https: boolean;
  mobileFriendly: boolean;
  onlineBooking: boolean;
  onePage: boolean;
  phoneOnSite: boolean;
  addressOnSite: boolean;
  /** True when the website refused our automatic check, so nothing about it is known. */
  unchecked?: boolean;
  /** Things the caller can say, most useful first. */
  pointers: string[];
}

const SOCIAL_HOSTS = ["facebook.com", "instagram.com", "linktr.ee", "m.facebook.com", "business.site", "yelp.ca", "yelp.com", "tiktok.com"];
const BOOKING_HOSTS = ["booksy.com", "fresha.com", "vagaro.com", "square.site", "squareup.com", "janeapp.com", "schedulicity.com", "setmore.com", "calendly.com", "acuityscheduling.com", "styleseat.com", "mindbodyonline.com", "resurva.com", "getsquire.com", "boulevard.io", "zenoti.com", "glossgenius.com"];

const PLATFORMS: [string, RegExp][] = [
  ["WordPress", /wp-content|wp-includes|<meta[^>]+generator[^>]+wordpress/i],
  ["Wix", /wixstatic\.com|_wixCssImports|<meta[^>]+generator[^>]+wix/i],
  ["Squarespace", /squarespace\.com|static1\.squarespace|<meta[^>]+generator[^>]+squarespace/i],
  ["GoDaddy Website Builder", /wsimg\.com|godaddy website builder|<meta[^>]+generator[^>]+(go ?daddy|starfield)/i],
  ["Weebly", /weebly\.com|editmysite\.com/i],
  ["Shopify", /cdn\.shopify\.com/i],
  ["Webflow", /webflow\.(com|io)|<meta[^>]+generator[^>]+webflow/i],
  ["Google Sites", /sites\.google\.com|<meta[^>]+generator[^>]+google sites/i],
  ["Jimdo", /jimdo(free)?\.com|jimstatic/i],
  ["Duda", /dudaone|multiscreensite\.com|<meta[^>]+generator[^>]+duda/i],
  ["Joomla", /<meta[^>]+generator[^>]+joomla/i],
  ["Drupal", /<meta[^>]+generator[^>]+drupal|sites\/default\/files/i],
];

const hostOf = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};
const onHost = (host: string, list: string[]) => list.some((h) => host === h || host.endsWith(`.${h}`));

/** Visible words only: scripts, styles and tags removed. */
export function visibleText(html: string): string {
  return html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
}

/** The latest year written after a copyright mark, e.g. "© 2012-2017 Fade Co" gives 2017. */
export function copyrightYear(html: string, thisYear: number): number | null {
  const years: number[] = [];
  const re = /(?:©|&copy;|&#169;|copyright)[^0-9<]{0,25}(\d{4})(?:\s*[-–—]\s*(\d{4}))?/gi;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    for (const y of [m[1], m[2]]) {
      const n = Number(y);
      if (n >= 1998 && n <= thisYear) years.push(n);
    }
  }
  return years.length ? Math.max(...years) : null;
}

/** Signs of an old build, each with the latest year a site like that was normally still being made. */
function oldTech(html: string): { label: string; year: number }[] {
  const found: { label: string; year: number }[] = [];
  const jq = /jquery[-./](?:v)?(\d)\.(\d+)/i.exec(html);
  if (jq && Number(jq[1]) === 1) found.push({ label: `an old version of jQuery (1.${jq[2]})`, year: Number(jq[2]) <= 8 ? 2013 : 2016 });
  if (/\.swf\b|<embed[^>]+flash|shockwave-flash/i.test(html)) found.push({ label: "Flash, which no browser plays any more", year: 2012 });
  if (/<frameset|<frame\s/i.test(html)) found.push({ label: "frames, a layout from the early 2000s", year: 2006 });
  if (/<font[\s>]|<center>|<marquee/i.test(html)) found.push({ label: "page code from the 2000s (font and center tags)", year: 2009 });
  if (/X-UA-Compatible/i.test(html) && !/name=["']viewport/i.test(html)) found.push({ label: "code written for Internet Explorer", year: 2013 });
  const wp = /<meta[^>]+generator[^>]+wordpress\s*(\d)\.(\d+)/i.exec(html);
  if (wp && Number(wp[1]) <= 4) found.push({ label: `WordPress ${wp[1]}.${wp[2]}, which is years out of date and a security risk`, year: 2018 });
  return found;
}

export function analyseSite(site: SiteFetch, business: { phone: string }, now: Date = new Date()): SiteReport {
  const thisYear = now.getUTCFullYear();
  const base: SiteReport = {
    verdict: "none",
    summary: "No website",
    platform: "",
    estimatedYear: null,
    https: false,
    mobileFriendly: false,
    onlineBooking: false,
    onePage: false,
    phoneOnSite: false,
    addressOnSite: false,
    pointers: [],
  };

  if (!site.url) {
    return {
      ...base,
      pointers: [
        "Google shows no website for them. People who search for them see only the map listing.",
        "With no website they cannot take bookings online or show their services and prices.",
      ],
    };
  }

  const listedHost = hostOf(site.url);
  if (onHost(listedHost, SOCIAL_HOSTS)) {
    const where = listedHost.includes("instagram") ? "Instagram" : listedHost.includes("facebook") ? "Facebook" : listedHost.includes("linktr") ? "a Linktree page" : "a social page";
    return {
      ...base,
      verdict: "social_only",
      summary: `No website of their own (the link goes to ${where})`,
      https: true,
      pointers: [
        `Their website link on Google goes to ${where}, not to a website of their own.`,
        "A social page does not show up well in Google searches for their service and area, and they do not control it.",
      ],
    };
  }
  if (onHost(listedHost, BOOKING_HOSTS)) {
    return {
      ...base,
      verdict: "social_only",
      summary: `No website of their own (the link goes to a booking app, ${listedHost})`,
      https: true,
      onlineBooking: true,
      pointers: [
        `Their website link on Google goes straight to a booking app (${listedHost}). They take bookings online but have no website of their own.`,
        "A booking app lists them beside their competitors. A website of their own shows only them.",
      ],
    };
  }

  // These mean "our tool could not read it", not "the website is down": a person's browser usually opens it fine.
  // Only an address that no longer exists, or a real error page, is called not working (below).
  const refused = [401, 403, 406, 429, 503].includes(site.status);
  const noAnswer = site.status === 0 && site.error !== "dns";
  if (refused || noAnswer) {
    const guarded = /just a moment|cf-mitigated|cloudflare|captcha|access denied/i.test(site.html ?? "");
    return {
      ...base,
      verdict: "basic",
      unchecked: true,
      summary: guarded
        ? "Website is protected against robots, so we could not read it. Open it yourself before you call"
        : "Website could not be checked automatically. Open it yourself before you call",
      https: site.url.startsWith("https://"),
      pointers: [
        guarded
          ? `Their website (${listedHost}) sits behind a security service that blocks automatic tools. That usually means someone looks after it, so it is probably in good shape.`
          : `Our tool could not read their website (${listedHost}), so we know nothing about it yet. This does not mean it is broken.`,
        "Open it on your phone before you call: can you find the services, the prices and a way to book?",
      ],
    };
  }

  if (site.status === 0 || site.status >= 400 || !site.html) {
    const why =
      site.error === "dns" ? "the address no longer exists"
      : site.status >= 400 ? `it returns an error page (${site.status})`
      : "it could not be opened";
    return {
      ...base,
      verdict: "broken",
      summary: `Website is not working: ${why}`,
      pointers: [
        `The website on their Google listing (${listedHost}) is not working: ${why}. Check it yourself in a browser before you mention it.`,
        "Anyone who taps Website on their Google listing right now gets nothing.",
      ],
    };
  }

  const html = site.html;
  const text = visibleText(html);
  const finalHost = hostOf(site.finalUrl || site.url);
  const https = (site.finalUrl || site.url).startsWith("https://");

  if (/domain (is )?for sale|buy this domain|parked (free|domain)|this domain has expired|sedoparking|hugedomains/i.test(html) && text.length < 2500) {
    return {
      ...base,
      verdict: "broken",
      summary: "Website address has expired or is parked",
      https,
      pointers: [`The address on their Google listing (${listedHost}) shows a parked or expired page, not their business. Check it in a browser before you mention it.`],
    };
  }

  const platform = PLATFORMS.find(([, re]) => re.test(html))?.[0] ?? "";
  const mobileFriendly = /<meta[^>]+name=["']viewport["']/i.test(html);
  const links = [...html.matchAll(/<a\s[^>]*href=["']([^"'#][^"']*)["']/gi)].map((m) => m[1]);
  const internal = new Set(
    links
      .filter((h) => !/^(mailto:|tel:|sms:|javascript:)/i.test(h))
      .map((h) => {
        try {
          const u = new URL(h, site.finalUrl || site.url);
          return hostOf(u.href) === finalHost ? u.pathname.replace(/\/$/, "") : "";
        } catch {
          return "";
        }
      })
      .filter((p) => p !== "" && p !== "/index.html" && p !== "/index.php"),
  );
  const onePage = internal.size <= 1;
  const onlineBooking =
    links.some((h) => onHost(hostOf(h), BOOKING_HOSTS)) ||
    /book (online|now|an appointment|appointment|a visit)|online booking|schedule (online|an appointment)|réserver en ligne/i.test(text) ||
    BOOKING_HOSTS.some((h) => html.includes(h));
  const digits = business.phone.replace(/\D/g, "").slice(-10);
  const phoneOnSite = links.some((h) => /^tel:/i.test(h)) || (digits.length === 10 && html.replace(/\D/g, "").includes(digits));
  const addressOnSite = /[A-Z]\d[A-Z][ -]?\d[A-Z]\d/.test(text) || /google\.com\/maps|maps\.google|maps\.app\.goo\.gl/i.test(html);
  const hasDescription = /<meta[^>]+name=["']description["'][^>]+content=["'][^"']{20,}/i.test(html) || /<meta[^>]+content=["'][^"']{20,}["'][^>]+name=["']description["']/i.test(html);
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? "";

  const old = oldTech(html);
  const copyright = copyrightYear(html, thisYear);
  const modified = site.lastModified ? new Date(site.lastModified).getUTCFullYear() : NaN;
  // A static page's Last-Modified date is real evidence; builders and WordPress send today's date or none.
  const modifiedYear = Number.isFinite(modified) && modified >= 1998 && modified < thisYear - 1 ? modified : null;
  const clues = [...old.map((o) => o.year), ...(copyright && copyright < thisYear - 1 ? [copyright] : []), ...(modifiedYear ? [modifiedYear] : [])];
  if (!mobileFriendly) clues.push(2014);
  const estimatedYear = clues.length ? Math.max(...clues.filter((y) => y <= thisYear)) : copyright;
  const age = estimatedYear ? thisYear - estimatedYear : 0;

  const pointers: string[] = [];
  if (!mobileFriendly) pointers.push("Their website is not made for phones: the text is tiny and people have to pinch and zoom. Most local searches happen on a phone.");
  if (old.length) pointers.push(`Their website uses ${old[0].label}.`);
  if (copyright && copyright < thisYear - 1) pointers.push(`The bottom of their website still says ${copyright}, so it looks like nobody has updated it in about ${thisYear - copyright} years.`);
  else if (modifiedYear) pointers.push(`Their website was last changed in ${modifiedYear}.`);
  if (!https) pointers.push("Their website has no padlock (no HTTPS), so browsers mark it \"Not secure\".");
  if (!onlineBooking) pointers.push("Clients cannot book online from their website. They have to phone during opening hours.");
  if (!phoneOnSite) pointers.push("We could not find their phone number on the home page.");
  if (!addressOnSite) pointers.push("We could not find their address or a map on the home page.");
  if (onePage) pointers.push("The website is a single page, with no separate pages for services, prices or the team.");
  if (text.length < 700) pointers.push("The home page has very little text, so Google has little to show for searches like their service plus their city.");
  if (!hasDescription || title.length < 8) pointers.push("The page has no proper title or description for Google, which hurts how it shows in search results.");
  if (platform === "WordPress") pointers.push("It is built on WordPress, which needs regular updates and plugins to stay safe. Ours has nothing for them to maintain.");
  if (["Wix", "GoDaddy Website Builder", "Weebly", "Squarespace", "Jimdo", "Google Sites"].includes(platform)) pointers.push(`It was made with ${platform}, a build-it-yourself tool. Ask who updates it: usually the owner, on their own time.`);

  const outdated = !mobileFriendly || old.length > 0 || age >= 5 || (!https && age >= 3);
  const weak = !onlineBooking || onePage || text.length < 700 || !https;
  const verdict: SiteVerdict = outdated ? "outdated" : weak ? "basic" : "modern";
  const when = estimatedYear && age >= 2 ? ` (last updated about ${estimatedYear})` : "";
  const made = platform ? `, ${platform}` : "";
  const summary =
    verdict === "outdated" ? `Old website${when}${made}`
    : verdict === "basic" ? `Simple website${made}${onlineBooking ? "" : ", no online booking"}${onePage ? ", one page" : ""}`
    : `Modern website${made}${onlineBooking ? ", with online booking" : ""}`;

  return { verdict, summary, platform, estimatedYear, https, mobileFriendly, onlineBooking, onePage, phoneOnSite, addressOnSite, pointers: pointers.slice(0, 7) };
}

/**
 * How good a lead this is for a first call, 0 to 100. Highest: an established business (some
 * reviews, good rating) with no website, a broken one or an old one. A business with a good
 * website still gets a call, about the AI receptionist, so it sits lower, not at zero. Big chains score low.
 */
export function leadScore(report: Pick<SiteReport, "verdict" | "onlineBooking">, rating: number | null, reviews: number | null): number {
  const site: Record<SiteVerdict, number> = { none: 70, social_only: 65, broken: 72, outdated: 58, basic: 35, modern: 22 };
  let score = site[report.verdict];
  const n = reviews ?? 0;
  if (n >= 5 && n <= 250) score += 18; // established and still small
  else if (n > 250 && n <= 800) score += 8;
  else if (n > 800) score -= 15; // likely a chain or a large clinic
  else if (n === 0) score -= 5;
  if (rating !== null && n >= 5) score += rating >= 4.3 ? 8 : rating < 3.5 ? -8 : 0;
  if (!report.onlineBooking && report.verdict !== "none") score += 4;
  return Math.max(0, Math.min(100, score));
}

/** A short opening line for the call, built from the strongest finding. */
export function openingLine(name: string, report: Pick<SiteReport, "verdict" | "unchecked">, rating: number | null, reviews: number | null): string {
  const praise = rating !== null && (reviews ?? 0) >= 5 && rating >= 4.3 ? `I saw ${name} has ${rating.toFixed(1)} stars from ${reviews} reviews on Google, which is great. ` : "";
  if (report.unchecked) return `${praise}I'm calling local businesses about how their clients book. How do most of yours book with you right now?`;
  const hook: Record<SiteVerdict, string> = {
    none: "I noticed there is no website on your Google listing, so people who look you up can't see your services or book online.",
    social_only: "I noticed the website link on your Google listing doesn't go to a website of your own.",
    broken: "I tried the website on your Google listing and it didn't open for me. Did you know?",
    outdated: "I had a look at your website and it looks like it hasn't been updated in a while, and it's hard to use on a phone.",
    basic: "I had a look at your website. It's there, but clients can't do much on it, like book a visit.",
    modern: "I had a look at your website and it's in good shape. I'm calling about your phone: what happens to calls when you're busy with a client?",
  };
  return `${praise}${hook[report.verdict]}`;
}
