/** The warm light that follows a mouse. Put it first inside an element marked `data-lamp`.
 *  The cursor-light CSS (app/styles/after-hours/motion.css) and the pointer listener
 *  (lib/motion/pointer.ts, via <Motion /> in PortalShell) move it; off on touch and reduced motion. */
export function Lamp() {
  return <span className="ah-lamp" aria-hidden="true" />;
}
