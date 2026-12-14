"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";

/** A shop window with its light on (demo 3 mark). */
function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <rect width="28" height="28" rx="3" fill="#222a2f" />
      <rect x="4" y="4" width="20" height="17" fill="#f0a202" />
      <path d="M13 4h2v17h-2zM4 9h20v2H4z" fill="#222a2f" />
      <rect x="2" y="22" width="24" height="3" fill="#f6f1e8" />
    </svg>
  );
}

interface NavPage {
  href: string;
  label: string;
}

interface NavGroup {
  id: string;
  label: string;
  pages: NavPage[];
}

/**
 * Site header for every marketing page, re-skinned to demo 3's "After hours" look:
 * the mark, two drop-down groups (Plans, How it works), a Contact link, the language
 * switch, the main call to action and a full-screen phone menu. The light/dark theme
 * switch is gone from the marketing header (demo 3 is one fixed night look).
 */
export function PortalNav({ showRequest = true }: { showRequest?: boolean }) {
  const p = usePagesCopy();
  const t = usePortalCopy();
  const pathname = usePathname();

  const plansGroup: NavGroup = {
    id: "plans",
    label: p.nav.plans,
    pages: [
      { href: "/ai-receptionist", label: p.nav.ai },
      { href: "/services", label: p.nav.services },
    ],
  };
  const howGroup: NavGroup = {
    id: "how",
    label: p.nav.how,
    pages: [
      { href: "/what-you-get", label: p.footer.whatYouGet },
      { href: "/demos", label: p.nav.demos },
      { href: "/support", label: p.footer.support },
    ],
  };
  const groups: NavGroup[] = [plansGroup, howGroup];
  const pricingLink = (
    <Link key="pricing" href="/pricing" className="ah-nav-link" aria-current={pathname === "/pricing" ? "page" : undefined}>
      {p.nav.pricing}
    </Link>
  );

  const [openId, setOpenId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const timer = useRef<number>(0);
  const headerRef = useRef<HTMLElement>(null);

  // Close the drop-downs and menu when moving to another page.
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    setOpenId(null);
    setMenuOpen(false);
  }

  const wait = (ms: number, run: () => void) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(run, ms);
  };

  // Drop-down: hover opens (desktop), a click or key press toggles, Escape/outside closes.
  useEffect(() => {
    if (!openId) return;
    const outside = (event: Event) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenId(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenId(null);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", escape);
    };
  }, [openId]);

  // Phone menu: the page behind is out of reach while it covers the screen.
  useEffect(() => {
    if (!menuOpen) return;
    const behind = [document.getElementById("main"), document.querySelector<HTMLElement>("footer")];
    behind.forEach((el) => el && (el.inert = true));
    document.documentElement.style.overflow = "hidden";
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const wide = window.matchMedia("(min-width: 1100px)");
    const widened = () => wide.matches && setMenuOpen(false);
    window.addEventListener("keydown", escape);
    wide.addEventListener("change", widened);
    return () => {
      behind.forEach((el) => el && (el.inert = false));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", escape);
      wide.removeEventListener("change", widened);
    };
  }, [menuOpen]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const enter = (id: string) => () => wait(openId ? 0 : 120, () => setOpenId(id));
  const leave = () => wait(260, () => setOpenId(null));
  const press = (id: string) => () => {
    window.clearTimeout(timer.current);
    setOpenId((now) => (now === id ? null : id));
  };

  let line = 0;
  const item = (children: ReactNode, key: string, className = "") => (
    <li key={key} className={`ah-menu-item ${className}`} style={{ "--i": line++ } as CSSProperties}>
      {children}
    </li>
  );

  return (
    <header ref={headerRef} className="ah-top">
      <div className="ah-wrap ah-top-row">
        <Link href="/" className="ah-brand" onClick={() => setMenuOpen(false)}>
          <Mark />
          Bookfront
        </Link>

        <nav className="ah-nav" aria-label="Main">
          {groups.flatMap((group) => [
            <div
              key={group.id}
              className="ah-drop"
              data-open={openId === group.id}
              onPointerEnter={enter(group.id)}
              onPointerLeave={leave}
            >
              <button
                type="button"
                className="ah-nav-link"
                aria-expanded={openId === group.id}
                aria-controls={`ah-drop-${group.id}`}
                data-current={group.pages.some((page) => page.href === pathname) || undefined}
                onClick={press(group.id)}
              >
                {group.label}
                <span className="ah-caret" aria-hidden="true" />
              </button>
              <div id={`ah-drop-${group.id}`} className="ah-drop-wrap">
                <ul className="ah-drop-panel">
                  {group.pages.map((page) => (
                    <li key={page.href}>
                      <Link
                        href={page.href}
                        className="ah-drop-item"
                        aria-current={pathname === page.href ? "page" : undefined}
                        onClick={() => setOpenId(null)}
                      >
                        <b>{page.label}</b>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>,
            ...(group.id === "plans" ? [pricingLink] : []),
          ])}
          <Link href="/about" className="ah-nav-link" aria-current={pathname === "/about" ? "page" : undefined}>
            {p.nav.about}
          </Link>
        </nav>

        <div className="ah-top-actions">
          <div className="ah-top-lang">
            <LanguageSwitch />
          </div>
          {showRequest && (
            <Link href="/request" className="ah-btn ah-btn-amber ah-btn-small" onClick={() => setMenuOpen(false)}>
              <span className="ah-cta-long">{p.nav.getStarted}</span>
              <span className="ah-cta-short">{p.nav.getStartedShort}</span>
            </Link>
          )}
          <button
            type="button"
            className="ah-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="ah-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? p.nav.close : p.nav.menu}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="ah-menu" className="ah-menu" aria-label="Main">
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {item(
              <div className="ah-menu-lang">
                <LanguageSwitch />
              </div>,
              "lang",
            )}
            {groups.flatMap((group) => [
              item(<p className="ah-menu-head">{group.label}</p>, group.id),
              ...group.pages.map((page) =>
                item(
                  <Link href={page.href} className="ah-menu-link" aria-current={pathname === page.href ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                    {page.label}
                  </Link>,
                  page.href,
                ),
              ),
              ...(group.id === "plans"
                ? [
                    item(
                      <Link href="/pricing" className="ah-menu-link ah-menu-top" aria-current={pathname === "/pricing" ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                        {p.nav.pricing}
                      </Link>,
                      "pricing",
                    ),
                  ]
                : []),
            ])}
            {item(
              <Link href="/about" className="ah-menu-link ah-menu-top" aria-current={pathname === "/about" ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                {p.nav.about}
              </Link>,
              "contact",
            )}
            {item(
              <div className="ah-menu-end">
                {showRequest && (
                  <Link href="/request" className="ah-btn ah-btn-amber" onClick={() => setMenuOpen(false)}>
                    {p.nav.getStarted}
                  </Link>
                )}
                <p style={{ margin: 0 }}>
                  <a href={t.phoneHref} style={{ color: "inherit" }}>
                    {t.phoneDisplay}
                  </a>
                </p>
              </div>,
              "end",
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
