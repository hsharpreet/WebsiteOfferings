// Fade and rise, once. Only things still below the screen are ever hidden, and only by this script,
// so without it (or if it fails) the whole page is simply there.

const STAGGER_MS = 60;

export function revealOnScroll(): () => void {
  if (
    !("IntersectionObserver" in window) ||
    typeof window.matchMedia !== "function" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return () => {};
  const waiting = new Map<Element, "rv" | "pk">();
  const timers: number[] = [];

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, i) => {
          const el = entry.target as HTMLElement;
          const kind = waiting.get(el);
          if (!kind) return;
          observer.unobserve(el);
          waiting.delete(el);
          el.style.setProperty("--rv-delay", `${Math.min(i, 3) * STAGGER_MS}ms`);
          el.dataset[kind] = "in";
          // Once arrived, hand the element back to its own styles.
          timers.push(
            window.setTimeout(() => {
              delete el.dataset[kind];
              el.style.removeProperty("--rv-delay");
            }, 1100),
          );
        });
    },
    { rootMargin: "0px 0px -40px 0px" },
  );

  // A frame later, so a page change has finished scrolling before anything is measured.
  const frame = window.requestAnimationFrame(() => {
    document.querySelectorAll<HTMLElement>("[data-reveal], [data-peek]").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return;
      const kind = el.hasAttribute("data-peek") ? "pk" : "rv";
      el.dataset[kind] = "wait";
      waiting.set(el, kind);
      observer.observe(el);
    });
  });

  return () => {
    window.cancelAnimationFrame(frame);
    timers.forEach((timer) => window.clearTimeout(timer));
    observer.disconnect();
    document.querySelectorAll<HTMLElement>("[data-rv], [data-pk]").forEach((el) => {
      delete el.dataset.rv;
      delete el.dataset.pk;
    });
  };
}
