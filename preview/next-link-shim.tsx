import type { AnchorHTMLAttributes, ReactNode } from "react";

/** Stand-in for next/link in the static preview, where there is no Next.js router. */
export default function Link({
  href,
  children,
  ...rest
}: { href: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={href === "/" ? "#top" : href} {...rest}>
      {children}
    </a>
  );
}
