"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { ThemeSwitch } from "@/components/portal/ThemeSwitch";
import { usePagesCopy } from "@/lib/i18n/context";

/**
 * Site header for every marketing page: animated wordmark, page menu, language, booking and the
 * main call to action. On narrow screens the menu folds behind a "Menu" button (mobile first).
 */
export function PortalNav({ showRequest = true }: { showRequest?: boolean }) {
  const p = usePagesCopy();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = [
    { href: "/", label: p.nav.home },
    { href: "/services", label: p.nav.services },
    { href: "/ai-receptionist", label: p.nav.ai },
    { href: "/pricing", label: p.nav.pricing },
    { href: "/demos", label: p.nav.demos },
  ];

  return (
    <header className="portal-nav">
      <Link href="/" className="display text-xl text-ice portal-nav-brand">
        Bookfront
      </Link>
      <button
        type="button"
        className="portal-menu-toggle"
        aria-expanded={open}
        aria-controls="portal-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden>{open ? "✕" : "☰"}</span> {open ? p.nav.close : p.nav.menu}
      </button>
      <nav id="portal-menu" className={`portal-menu-wrap${open ? " is-open" : ""}`} aria-label="Main">
        <ul className="portal-menu">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            {/* Contact us, highlighted, with the free call above it (Harry, 2026-11-17). */}
            <Link
              href="/about"
              className="portal-menu-contact"
              aria-current={pathname === "/about" ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <span className="portal-menu-contact-kicker">{p.nav.aboutKicker}</span>
              <span>{p.nav.about}</span>
            </Link>
          </li>
        </ul>
      </nav>
      <div className="portal-nav-tools">
        <LanguageSwitch />
        <ThemeSwitch />
      </div>
      {showRequest && (
        <div className="portal-nav-actions">
          <Link href="/request" className="btn btn-primary text-sm">
            {p.nav.getStarted}
          </Link>
        </div>
      )}
    </header>
  );
}
