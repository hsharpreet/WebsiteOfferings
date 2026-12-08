// Magnetic button, card tilt and the lamp. Mouse-like pointers only; one frame of work per move.
import { pull, tilt } from "./math";

const REACH = 36;
const PULL = 6;

export function pointerEffects(): () => void {
  if (typeof window.matchMedia !== "function") return () => {};
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let last: PointerEvent | null = null;
  let tilted: HTMLElement | null = null;
  let lit = new Set<HTMLElement>();
  const pulled = new Set<HTMLElement>();

  const rest = () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
    if (tilted) tilted.style.transform = "";
    tilted = null;
    lit.forEach((el) => delete el.dataset.on);
    lit = new Set();
    pulled.forEach((el) => (el.style.translate = ""));
    pulled.clear();
  };

  const draw = () => {
    frame = 0;
    if (!last || !(last.target instanceof Element)) return;
    const { clientX: x, clientY: y, target } = last;

    // Lamp: move each pre-drawn disc under the pointer, in its own section or card.
    const now = new Set<HTMLElement>();
    for (
      let el = target.closest<HTMLElement>("[data-lamp]");
      el;
      el = el.parentElement?.closest<HTMLElement>("[data-lamp]") ?? null
    ) {
      const lamp = el.querySelector<HTMLElement>(":scope > .ah-lamp");
      if (!lamp) continue;
      const box = el.getBoundingClientRect();
      lamp.style.transform = `translate3d(${Math.round(x - box.left)}px, ${Math.round(y - box.top)}px, 0)`;
      el.dataset.on = "";
      now.add(el);
    }
    lit.forEach((el) => !now.has(el) && delete el.dataset.on);
    lit = now;

    const card = target.closest<HTMLElement>("[data-tilt]");
    if (tilted && tilted !== card) tilted.style.transform = "";
    tilted = card;
    if (card) {
      const box = card.getBoundingClientRect();
      const turn = tilt((x - box.left) / box.width, (y - box.top) / box.height, Number(card.dataset.tilt));
      card.style.transform = `perspective(1100px) rotateX(${turn.x.toFixed(2)}deg) rotateY(${turn.y.toFixed(2)}deg) translateY(-3px)`;
    }

    document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
      const box = el.getBoundingClientRect();
      const move = pull(
        x - (box.left + box.width / 2),
        y - (box.top + box.height / 2),
        box.width / 2,
        box.height / 2,
        REACH,
        PULL,
      );
      if (move.x || move.y) {
        el.style.translate = `${move.x.toFixed(1)}px ${move.y.toFixed(1)}px`;
        pulled.add(el);
      } else if (pulled.delete(el)) {
        el.style.translate = "";
      }
    });
  };

  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch" || !fine.matches || still.matches) return;
    last = event;
    frame ||= window.requestAnimationFrame(draw);
  };

  const page = document.documentElement;
  document.addEventListener("pointermove", move, { passive: true });
  page.addEventListener("pointerleave", rest);
  still.addEventListener("change", rest);
  fine.addEventListener("change", rest);
  return () => {
    rest();
    document.removeEventListener("pointermove", move);
    page.removeEventListener("pointerleave", rest);
    still.removeEventListener("change", rest);
    fine.removeEventListener("change", rest);
  };
}
