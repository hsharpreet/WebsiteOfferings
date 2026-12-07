/** The warm light that follows a mouse. Put it first inside an element marked `data-lamp`.
 *  The cursor-light CSS and the pointer listener that move it are wired in step 6 (motion);
 *  until then `.ah-lamp` is `display: none` so this renders nothing. */
export function Lamp() {
  return <span className="ah-lamp" aria-hidden="true" />;
}
