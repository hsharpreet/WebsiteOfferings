/**
 * Colour presets from docs/playbook/INTAKE.md section 2, mapped to the simple template's look
 * (`accent`, `tint`, `ink`). The simple template is a light page, so dark combos (navy, stone,
 * charcoal) keep their hue as the button colour and use a light tint; the accent is darkened
 * where the playbook's button colour would not read as text on white.
 * palettes.test.ts fails any preset under 4.5:1.
 */

export const PALETTE_IDS = [
  "barber-navy",
  "stone-brass",
  "paper-wine",
  "sage",
  "blush-rose",
  "plum",
  "clinical",
  "clean-blue",
  "charcoal-orange",
  "forest",
  "clay",
  "teal",
] as const;

export type PaletteId = (typeof PALETTE_IDS)[number];

export interface Palette {
  id: PaletteId;
  label: string;
  /** Button and link colour. */
  accent: string;
  /** Soft background tint for alternate sections. */
  tint: string;
  /** Dark ink for headings. */
  ink: string;
}

export const PALETTES: Record<PaletteId, Palette> = {
  "barber-navy": { id: "barber-navy", label: "Night navy and pole red", accent: "#C8283B", tint: "#F1F4F9", ink: "#0C1422" },
  "stone-brass": { id: "stone-brass", label: "Stone and brass", accent: "#7A5F28", tint: "#F6F1E7", ink: "#14110E" },
  "paper-wine": { id: "paper-wine", label: "Warm paper and wine", accent: "#9D3459", tint: "#F6F0E6", ink: "#2A1220" },
  sage: { id: "sage", label: "Sage", accent: "#3F6B53", tint: "#F4F7F2", ink: "#1F2A24" },
  "blush-rose": { id: "blush-rose", label: "Blush and rose", accent: "#B44069", tint: "#FFF8F9", ink: "#4A0520" },
  plum: { id: "plum", label: "Plum", accent: "#6B3F7A", tint: "#FAF5FB", ink: "#2A1530" },
  clinical: { id: "clinical", label: "Clinical teal", accent: "#0F766E", tint: "#F0F9FF", ink: "#0C4A6E" },
  "clean-blue": { id: "clean-blue", label: "Clean white and blue", accent: "#1D4ED8", tint: "#F8FAFC", ink: "#0F172A" },
  "charcoal-orange": { id: "charcoal-orange", label: "Charcoal and orange", accent: "#B8470B", tint: "#FFF4EB", ink: "#09090B" },
  forest: { id: "forest", label: "Forest", accent: "#2F6B3A", tint: "#F3F8F1", ink: "#14261A" },
  clay: { id: "clay", label: "Clay", accent: "#A0452A", tint: "#FBF5EF", ink: "#3A1D12" },
  teal: { id: "teal", label: "Teal", accent: "#0F766E", tint: "#F0FAF8", ink: "#10302C" },
};

/** Presets suggested per business type (INTAKE.md section 2), default first. */
export const PALETTES_BY_KIND: Record<string, PaletteId[]> = {
  barbershop: ["barber-navy", "stone-brass", "paper-wine"],
  salon: ["paper-wine", "sage", "blush-rose"],
  nail_studio: ["blush-rose", "plum", "paper-wine"],
  dental: ["clinical", "clean-blue", "sage"],
  auto_detailing: ["charcoal-orange", "clean-blue", "stone-brass"],
  other: ["paper-wine", "forest", "clay"],
  pet_retail: ["teal", "forest", "clay"],
};

export function isPaletteId(v: unknown): v is PaletteId {
  return typeof v === "string" && (PALETTE_IDS as readonly string[]).includes(v);
}

/** The palette as the simple template's colour fields. */
export function paletteLook(id: PaletteId): { accent: string; tint: string; ink: string } {
  const { accent, tint, ink } = PALETTES[id];
  return { accent, tint, ink };
}
