/**
 * HTML version of the /leads info email. Pure, safe in client components.
 * The wording comes from the same plain-text parts as the text email; bold and highlight are applied
 * here to known parts, so edits made in HQ Control keep working. Everything is escaped.
 * Inline CSS only, no images, no tracking.
 */

const INK = "#14110e";
const GREY = "#6b655c";
const BRASS = "#d8b678";
const BRASS_SOFT = "#f6e8c8";
const PAPER = "#f6f0e6";
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const BOLD = "font-weight:700";
const HIGHLIGHT = `${BOLD};background-color:${BRASS_SOFT};padding:1px 4px;border-radius:3px`;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** `pattern` needs the g flag. */
interface Mark {
  pattern: RegExp;
  style: string;
  once?: boolean;
}

/** Matches are found on the raw text and each piece is escaped on its own, so lead data stays text. */
function markUp(text: string, marks: Mark[]): string {
  const found: { start: number; end: number; style: string }[] = [];
  for (const { pattern, style, once } of marks) {
    for (const match of text.matchAll(pattern)) {
      const start = match.index;
      const end = start + match[0].length;
      if (!found.some((f) => start < f.end && end > f.start)) found.push({ start, end, style });
      if (once) break;
    }
  }
  let out = "";
  let at = 0;
  for (const f of found.sort((a, b) => a.start - b.start)) {
    out += `${escapeHtml(text.slice(at, f.start))}<strong style="${f.style}">${escapeHtml(text.slice(f.start, f.end))}</strong>`;
    at = f.end;
  }
  return out + escapeHtml(text.slice(at));
}

const BENEFITS: Mark[] = [
  /up to \d+ calls at once/gi,
  /books? appointments/gi,
  /takes? a message/gi,
  /answers? common questions/gi,
  /built-in booking/gi,
  /backup phone support/gi,
  /our team does the setup/gi,
].map((pattern) => ({ pattern, style: BOLD }));

/** A line that is only "Label: https://..." becomes a button. */
const LINK_LINE = /^([^:]{1,40}):\s+(https:\/\/[^\s"<>]+)$/;

const paragraph = (inner: string, small: boolean) =>
  `<p style="margin:0 0 16px;font-size:${small ? "13px" : "16px"};line-height:1.55;color:${small ? GREY : INK}">${inner}</p>`;

const button = (label: string, url: string) =>
  `<p style="margin:0 0 16px"><a href="${escapeHtml(url)}" style="display:inline-block;background-color:${BRASS};color:${INK};border:2px solid ${INK};border-radius:8px;padding:10px 20px;font-size:15px;font-weight:700;text-decoration:none">${escapeHtml(label)}</a></p>`;

/** One plain-text paragraph: link lines become buttons, other lines stay together. */
function lines(text: string, marks: Mark[], small = false): string {
  let out = "";
  let run: string[] = [];
  const flush = () => {
    if (run.length) out += paragraph(run.join("<br>"), small);
    run = [];
  };
  for (const line of text.split("\n")) {
    const link = LINK_LINE.exec(line.trim());
    if (link) {
      flush();
      out += button(link[1], link[2]);
    } else if (line.trim()) {
      run.push(markUp(line, marks));
    } else {
      flush();
    }
  }
  flush();
  return out;
}

export interface LeadEmailHtmlParts {
  subject: string;
  intro: string;
  personalLine: string;
  /** The lead's own numbers, only when the review line is used. */
  review: { rating: string; reviews: string } | null;
  business: string;
  blocks: string[];
  prices: string;
  contact: string;
  closing: string;
  unsubscribe: string;
}

export function leadEmailHtml(parts: LeadEmailHtmlParts): string {
  const name: Mark = { pattern: new RegExp(escapeRegex(parts.business), "g"), style: BOLD, once: true };
  const review: Mark[] = parts.review
    ? [
        {
          pattern: new RegExp(
            `${escapeRegex(parts.review.rating)}[^.!?\\n]{0,40}?\\b${escapeRegex(parts.review.reviews)}\\b(?: Google)?(?: reviews?)?`,
            "g",
          ),
          style: HIGHLIGHT,
          once: true,
        },
      ]
    : [];

  const block = (text: string) => {
    const [first, ...rest] = text.split("\n");
    // A short first line without closing punctuation is the section heading.
    const isHeading = rest.length > 0 && first.trim().length <= 60 && !/[.!?:,]$/.test(first.trim()) && !LINK_LINE.test(first);
    const heading = isHeading
      ? `<h2 style="margin:0 0 8px;font-size:18px;line-height:1.35;font-weight:700;color:${INK}">${escapeHtml(first)}</h2>`
      : "";
    return `<div style="border-top:2px solid ${BRASS};padding-top:16px">${heading}${lines(isHeading ? rest.join("\n") : text, BENEFITS)}</div>`;
  };

  const body = [
    lines(parts.intro, [name]),
    lines(parts.personalLine, [...review, name]),
    ...parts.blocks.map(block),
    lines(parts.prices, [{ pattern: /Full refund within \d+ days/g, style: HIGHLIGHT }]),
    lines(parts.contact, [], true),
    lines(parts.closing, [], true),
    lines(parts.unsubscribe, [], true),
  ].join("");

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(parts.subject)}</title></head><body style="margin:0;padding:16px 8px;background-color:${PAPER};font-family:${FONT}"><div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-top:6px solid ${INK};border-radius:8px;padding:24px 20px 8px;overflow-wrap:break-word">${body}</div></body></html>`;
}
