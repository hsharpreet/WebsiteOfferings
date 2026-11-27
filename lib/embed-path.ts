/**
 * Paths that are embedded inside a shop's own website (WEB-089). There is no Bookfront
 * consent banner, no Google Analytics and no Meta Pixel there: the page sets no cookies
 * and loads nothing but what booking needs.
 */
export function isEmbedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname === "/book" || pathname.startsWith("/book/");
}
