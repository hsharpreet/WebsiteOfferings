/**
 * Meta Pixel (WEB-078). Loaded only after the visitor accepts marketing cookies,
 * only on the ANALYTICS_HOSTS (not the TEST host), and never on /book/*.
 * The id defaults to DEFAULT_PIXEL_ID because the Docker build gets no .env;
 * a valid digit NEXT_PUBLIC_META_PIXEL_ID overrides it.
 * No personal data: no email, phone, or name, and automatic config is off so
 * Meta does not scan form fields. The script is never in the page until then.
 * The id is public (it sits in the page once loaded).
 * NEXT_PUBLIC_* is inlined at build time — read it as a direct property.
 */

import { ANALYTICS_HOSTS } from "@/lib/analytics";
import { CONSENT_KEY, parseConsent } from "@/lib/consent";

const PIXEL_RE = /^\d{10,20}$/;
const SESSION_RE = /^cs_[A-Za-z0-9_]{10,200}$/;
const PII_KEY = /^(email|e-mail|phone|tel|name|firstname|lastname|first_name|last_name|fn|ln|em|ph|external_id|owner|business|business_name)$/i;

/** Bookfront's Meta dataset id. Public, like GA's id in lib/analytics.ts. */
export const DEFAULT_PIXEL_ID = "1888380088828762";

/** A valid env value wins; blank or invalid falls back to the default. */
export function resolvePixelId(envValue: string | undefined): string {
  return readPixelId(envValue) || DEFAULT_PIXEL_ID;
}

/** Direct read so Next inlines the value. Do not look this up through a variable. */
export const PIXEL_ID: string = resolvePixelId(process.env.NEXT_PUBLIC_META_PIXEL_ID);

/** Meta's library. The pixel id is passed to fbq('init'), not put on this URL. */
export const PIXEL_SCRIPT = "https://connect.facebook.net/en_US/fbevents.js";

export type MetaEventName = "PageView" | "ViewContent" | "Lead" | "InitiateCheckout" | "Purchase";

export interface MetaEvent {
  name: MetaEventName;
  params?: Record<string, string | number>;
  eventId?: string;
}

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded: boolean;
  version: string;
  push: Fbq;
  disablePushState?: boolean;
};

/** Digits only. Anything else (blank, a GA id, a quote) is treated as no id. */
export function readPixelId(raw: string | undefined): string {
  const id = (raw ?? "").trim();
  return PIXEL_RE.test(id) ? id : "";
}

export function shouldLoadPixel(input: {
  pixelId: string | undefined;
  marketing: boolean | undefined;
  hostname: string;
}): boolean {
  return readPixelId(input.pixelId) !== "" && input.marketing === true && ANALYTICS_HOSTS.includes(input.hostname);
}

/** The script URL to insert, or null when the pixel must stay unloaded. */
export function pixelScriptUrl(input: {
  pixelId: string | undefined;
  marketing: boolean | undefined;
  hostname: string;
}): string | null {
  return shouldLoadPixel(input) ? PIXEL_SCRIPT : null;
}

/** Queued before init. No user-data argument on init. */
export function bootCalls(pixelId: string | undefined): unknown[][] {
  const id = readPixelId(pixelId);
  if (!id) return [];
  return [
    ["set", "autoConfig", false, id],
    ["init", id],
  ];
}

export function sanitizeParams(
  params: Record<string, string | number> | undefined,
): Record<string, string | number> | undefined {
  if (!params) return undefined;
  const out: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (PII_KEY.test(key)) continue;
    if (typeof value === "string" && (value.includes("@") || /^\+?\d[\d\s().-]{6,}\d$/.test(value))) continue;
    if (typeof value === "number" && !Number.isFinite(value)) continue;
    out[key] = typeof value === "number" ? round2(value) : value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/** Page view on every page. ViewContent only on the pricing page. */
export function eventsForPath(pathname: string): MetaEvent[] {
  const events: MetaEvent[] = [{ name: "PageView" }];
  if (pathname === "/pricing") events.push({ name: "ViewContent", params: { content_name: "pricing" } });
  return events;
}

export function leadEvent(): MetaEvent {
  return { name: "Lead" };
}

/** Value is dollars CAD (the same unit as the on-screen quote). */
export function initiateCheckoutEvent(valueCad: number): MetaEvent | null {
  if (!Number.isFinite(valueCad) || valueCad < 0) return null;
  return { name: "InitiateCheckout", params: { value: round2(valueCad), currency: "CAD" } };
}

/**
 * Value is dollars CAD. eventId is the Stripe Checkout session id so a refresh
 * or a second page (thank-you and onboarding) is one purchase.
 */
export function purchaseEvent(valueCad: number, eventId: string): MetaEvent | null {
  if (!Number.isFinite(valueCad) || valueCad < 0) return null;
  if (!SESSION_RE.test(eventId)) return null;
  return { name: "Purchase", params: { value: round2(valueCad), currency: "CAD" }, eventId };
}

export function fbqArgs(event: MetaEvent): unknown[] {
  const params = sanitizeParams(event.params);
  if (event.eventId && SESSION_RE.test(event.eventId)) {
    return ["track", event.name, params ?? {}, { eventID: event.eventId }];
  }
  if (params) return ["track", event.name, params];
  return ["track", event.name];
}

export function canTrackNow(): boolean {
  if (typeof window === "undefined") return false;
  return shouldLoadPixel({ pixelId: PIXEL_ID, marketing: marketingChoice(), hostname: window.location.hostname });
}

const queue: MetaEvent[] = [];
let installed = false;

/** Install the stub and the script once. Returns false when the pixel must not load. */
export function installPixel(pixelId: string | undefined = PIXEL_ID): boolean {
  if (typeof document === "undefined") return false;
  if (!shouldLoadPixel({ pixelId, marketing: marketingChoice(), hostname: window.location.hostname })) return false;
  if (installed || document.querySelector('script[data-meta-pixel="1"]')) {
    installed = true;
    return true;
  }
  const fbq = installStub(window);
  fbq.disablePushState = true;
  for (const args of bootCalls(pixelId)) fbq(...args);
  const script = document.createElement("script");
  script.async = true;
  script.src = PIXEL_SCRIPT;
  script.dataset.metaPixel = "1";
  document.head.appendChild(script);
  installed = true;
  return true;
}

/** Send one event, or hold it until installPixel has run. Drops it when consent or the id is missing. */
export function trackMeta(event: MetaEvent | null): void {
  if (!event || !canTrackNow()) return;
  if (event.name === "Purchase" && event.eventId && alreadySent(`bf_meta_purchase_${event.eventId}`)) return;
  if (event.name === "Lead" && alreadySent("bf_meta_lead")) return;
  if (!installed) {
    queue.push(event);
    return;
  }
  send(event);
}

export function flushPixel(): void {
  if (!installed) return;
  while (queue.length > 0) send(queue.shift()!);
}

function send(event: MetaEvent): void {
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (!fbq) {
    queue.push(event);
    return;
  }
  fbq(...fbqArgs(event));
}

function marketingChoice(): boolean {
  try {
    return parseConsent(localStorage.getItem(CONSENT_KEY))?.marketing === true;
  } catch {
    return false;
  }
}

function alreadySent(key: string): boolean {
  try {
    if (sessionStorage.getItem(key)) return true;
    sessionStorage.setItem(key, "1");
    return false;
  } catch {
    return false;
  }
}

function installStub(win: Window): Fbq {
  const w = win as Window & { fbq?: Fbq; _fbq?: Fbq };
  if (w.fbq) return w.fbq;
  const fbq = function fbq() {
    // fbevents.js replays the arguments object, not a rest array.
    // eslint-disable-next-line prefer-rest-params
    const args = arguments;
    const self = fbq as Fbq;
    if (self.callMethod) self.callMethod(...(args as unknown as unknown[]));
    else self.queue.push(args as unknown as unknown[]);
  } as Fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  fbq.queue = [];
  fbq.disablePushState = true;
  w.fbq = fbq;
  w._fbq = fbq;
  return fbq;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
