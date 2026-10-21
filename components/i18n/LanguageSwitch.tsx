"use client";

import { useEffect, useRef, useState } from "react";
import { CanadaFlag } from "@/components/i18n/CanadaFlag";
import { useLocale, usePortalCopy } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";

/** Flag plus the word Language. Opens a short list. */
export function LanguageSwitch() {
  const { locale, setLocale } = useLocale();
  const t = usePortalCopy();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const options: { code: Locale; label: string }[] = [
    { code: "en", label: t.langEnglish },
    { code: "fr", label: t.langFrench },
    { code: "es", label: t.langSpanish },
  ];

  return (
    <div className="lang-menu" ref={ref}>
      <button
        type="button"
        className="lang-menu-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.languageWord}
        onClick={() => setOpen((value) => !value)}
      >
        <CanadaFlag />
        <span>{t.languageWord}</span>
      </button>
      {open && (
        <ul className="lang-menu-list" role="listbox" aria-label={t.languageWord}>
          {options.map((opt) => (
            <li key={opt.code}>
              <button
                type="button"
                role="option"
                aria-selected={locale === opt.code}
                onClick={() => {
                  setLocale(opt.code);
                  setOpen(false);
                }}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
