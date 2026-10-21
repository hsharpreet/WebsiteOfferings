/** Small Canadian flag. Decorative; the words next to it carry the meaning. */
export function CanadaFlag({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="11"
      viewBox="0 0 60 30"
      aria-hidden
      focusable="false"
    >
      <rect width="60" height="30" fill="#fff" />
      <rect width="15" height="30" fill="#d80621" />
      <rect x="45" width="15" height="30" fill="#d80621" />
      <path
        fill="#d80621"
        d="M30 5.2l1.2 3.4h1.5l-1.1 2.2 1.7 2.4h-2.1L30 15.8l-1.2-2.6h-2.1l1.7-2.4-1.1-2.2h1.5L30 5.2zM30 16.2l.7 2.2h1.6L30 20.6l-2.3-2.2h1.6L30 16.2z"
      />
    </svg>
  );
}
