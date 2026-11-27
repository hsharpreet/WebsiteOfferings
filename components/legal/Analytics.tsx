"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { ANALYTICS_HOSTS, GA_MEASUREMENT_ID, track } from "@/lib/analytics";
import { CONSENT_KEY, parseConsent } from "@/lib/consent";
import { isEmbedPath } from "@/lib/embed-path";

const EVENT = "bookfront-consent";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function allowed(): boolean {
  try {
    return parseConsent(localStorage.getItem(CONSENT_KEY))?.analytics === true && ANALYTICS_HOSTS.includes(window.location.hostname);
  } catch {
    return false;
  }
}

let loaded = false;

function loadGa() {
  if (loaded || !GA_MEASUREMENT_ID) return;
  loaded = true;
  const w = window as unknown as { dataLayer: unknown[]; gtag: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  // gtag.js expects the `arguments` object itself on the queue, so this stays a plain function.
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_MEASUREMENT_ID);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

/**
 * Loads Google Analytics once the visitor has accepted analytics, and reports the few actions
 * that matter to us: a tap on a phone number or email address, anything marked `data-track`,
 * and reaching the paid page. Page views are counted by GA itself.
 */
export function Analytics() {
  const ok = useSyncExternalStore(subscribe, allowed, () => false);
  const pathname = usePathname();

  useEffect(() => {
    if (ok && !isEmbedPath(pathname)) loadGa();
  }, [ok, pathname]);

  useEffect(() => {
    if (ok && pathname === "/request/success") track("sign_up_paid");
  }, [ok, pathname]);

  useEffect(() => {
    if (!ok) return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("a,button");
      if (!el) return;
      const named = el.getAttribute("data-track");
      const href = el.getAttribute("href") ?? "";
      if (named) track(named);
      else if (href.startsWith("tel:")) track("phone_click");
      else if (href.startsWith("mailto:")) track("email_click");
      else if (href.startsWith("/request")) track("get_started_click");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [ok]);

  return null;
}
