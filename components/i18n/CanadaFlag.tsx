/** Small Canadian flag (red | white with a red maple leaf | red, 1:2:1). Decorative; the words next to it carry the meaning. */
export function CanadaFlag({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="12"
      viewBox="0 0 60 30"
      aria-hidden
      focusable="false"
    >
      <rect width="60" height="30" fill="#fff" />
      <rect width="15" height="30" fill="#d80621" />
      <rect x="45" width="15" height="30" fill="#d80621" />
      <path
        fill="#d80621"
        d="M30 5L32 8.6L33.2 7.9L32.8 12L35.8 10L36.5 10.8L35.7 14.6L38.4 13.8L38.2 14.8L36 17.6L31.3 17.2L30.5 25L29.5 25L28.7 17.2L24 17.6L21.8 14.8L21.6 13.8L24.3 14.6L23.5 10.8L24.2 10L27.2 12L26.8 7.9L28 8.6Z"
      />
    </svg>
  );
}
