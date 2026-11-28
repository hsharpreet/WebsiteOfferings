/**
 * Paths that belong to a shop's booking flow (/book/*) or manage link (/m/*) (WEB-089).
 * There is no Bookfront consent banner, no Google Analytics and no Meta Pixel there:
 * the page sets no cookies and loads nothing but what booking needs.
 */
export function isEmbedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === "/book" ||
    pathname.startsWith("/book/") ||
    pathname === "/m" ||
    pathname.startsWith("/m/")
  );
}
