// The showcase screen leans a little as the page scrolls, and its phone drifts against it.
import { clamp } from "./math";

export function scrollLean(): () => void {
  const screens = [...document.querySelectorAll<HTMLElement>("[data-lean]")];
  const phones = [...document.querySelectorAll<HTMLElement>("[data-drift]")];
  if (!screens.length && !phones.length) return () => {};
  if (typeof window.matchMedia !== "function") return () => {};
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wide = window.matchMedia("(min-width: 768px)");
  let frame = 0;

  // "hero": 0 at the top of the page, 1 a screen down. Otherwise -1 to 1 as the element crosses the middle.
  const progress = (el: HTMLElement, kind: string | undefined) => {
    if (kind === "hero") return clamp(window.scrollY / window.innerHeight, 0, 1);
    const box = (el.parentElement ?? el).getBoundingClientRect();
    return clamp((box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight, -1, 1);
  };

  const draw = () => {
    frame = 0;
    for (const el of screens) {
      const p = progress(el, el.dataset.lean);
      const degrees = p * (el.dataset.lean === "hero" ? 6 : 4);
      el.style.transform = still.matches || !degrees ? "" : `perspective(1400px) rotateX(${degrees.toFixed(2)}deg)`;
    }
    for (const el of phones) {
      const hero = el.dataset.drift === "hero";
      const shift = progress(el, el.dataset.drift) * (hero ? -36 : 20);
      el.style.transform = still.matches || !wide.matches || !shift ? "" : `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
  };
  const queue = () => {
    frame ||= window.requestAnimationFrame(draw);
  };

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  still.addEventListener("change", queue);
  queue();
  return () => {
    window.cancelAnimationFrame(frame);
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
    still.removeEventListener("change", queue);
  };
}
