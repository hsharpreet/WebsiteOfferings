import { Character, type CharacterSlot } from "./Characters";

interface Props {
  slot: CharacterSlot;
}

/**
 * A character peeking over an edge. Decorative: it has no words, takes no clicks, and its own box
 * clips it. Place it so its bottom meets the edge it hides behind.
 */
export function Peeker({ slot }: Props) {
  return (
    <span className="ah-peeker" data-peek={slot} aria-hidden="true">
      <Character slot={slot} />
    </span>
  );
}
