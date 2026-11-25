"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { siteChrome, type SiteChrome } from "@/lib/i18n/chrome";
import { consentCopy, type ConsentCopy } from "@/lib/i18n/consent";
import { intakeCopy, type IntakeCopy } from "@/lib/i18n/intake";
import { supportCopy, type SupportCopy } from "@/lib/i18n/support";
import { onboardingCopy, type OnboardingCopy } from "@/lib/i18n/onboarding";
import { legalCopy, type LegalDocCopy } from "@/lib/i18n/legal";
import { pagesCopy, type PagesCopy } from "@/lib/i18n/pages";
import { portalCopy, type PortalCopy } from "@/lib/i18n/portal";
import { whatYouGetCopy, type WhatYouGetCopy } from "@/lib/i18n/what-you-get";
import { type Locale } from "@/lib/i18n/types";

const KEY = "bookfront_locale";
const EVENT = "bookfront-locale";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleState>({
  locale: "en",
  setLocale: () => {},
});

function isLocale(value: string | null): value is Locale {
  return value === "en" || value === "fr" || value === "es";
}

function readLocale(): Locale {
  const saved = localStorage.getItem(KEY);
  return isLocale(saved) ? saved : "en";
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener(EVENT, onStoreChange);
  return () => window.removeEventListener(EVENT, onStoreChange);
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, readLocale, () => "en" as Locale);

  useEffect(() => {
    document.documentElement.lang = locale === "fr" ? "fr-CA" : locale === "es" ? "es" : "en-CA";
  }, [locale]);

  const setLocale = (next: Locale) => {
    localStorage.setItem(KEY, next);
    window.dispatchEvent(new Event(EVENT));
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleState {
  return useContext(LocaleContext);
}

export function usePortalCopy(): PortalCopy {
  return portalCopy[useLocale().locale];
}

export function useSiteChrome(): SiteChrome {
  return siteChrome[useLocale().locale];
}

export function useLegalCopy(): LegalDocCopy {
  return legalCopy[useLocale().locale];
}

export function useConsentCopy(): ConsentCopy {
  return consentCopy[useLocale().locale];
}

export function useOnboardingCopy(): OnboardingCopy {
  return onboardingCopy[useLocale().locale];
}

export function useSupportCopy(): SupportCopy {
  return supportCopy[useLocale().locale];
}

export function useIntakeCopy(): IntakeCopy {
  return intakeCopy[useLocale().locale];
}

export function usePagesCopy(): PagesCopy {
  return pagesCopy[useLocale().locale];
}

export function useWhatYouGetCopy(): WhatYouGetCopy {
  return whatYouGetCopy[useLocale().locale];
}
