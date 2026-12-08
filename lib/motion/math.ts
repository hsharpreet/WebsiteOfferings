export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** The magnetic button's offset: grows toward the edge of its reach and is never longer than `max`. */
export function pull(
  dx: number,
  dy: number,
  halfWidth: number,
  halfHeight: number,
  reach: number,
  max: number,
) {
  if (Math.abs(dx) > halfWidth + reach || Math.abs(dy) > halfHeight + reach) return { x: 0, y: 0 };
  const x = (dx / (halfWidth + reach)) * max;
  const y = (dy / (halfHeight + reach)) * max;
  const length = Math.hypot(x, y);
  const scale = length > max ? max / length : 1;
  return { x: x * scale, y: y * scale };
}

/** Tilt in degrees for a pointer at (px, py), each 0 to 1 across the card. Neither axis passes `max`. */
export function tilt(px: number, py: number, max: number) {
  return { x: (0.5 - clamp(py, 0, 1)) * 2 * max, y: (clamp(px, 0, 1) - 0.5) * 2 * max };
}
