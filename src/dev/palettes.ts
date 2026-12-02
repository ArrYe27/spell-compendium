/** Palettes defined in styles.css. The first one is the default. */
export const PALETTES = [
  { id: "crimson", name: "Crimson", swatch: ["#8c2f24", "#e08a7c", "#c98a0c", "#22201c"] },
  { id: "navy-sky", name: "Navy Sky", swatch: ["#01060f", "#072d59", "#6ec6ff", "#dbf2fc"] },
  { id: "molten-gold", name: "Molten Gold", swatch: ["#a77e01", "#d59716", "#eba31f", "#8e5203"] },
  { id: "arcane-violet", name: "Arcane Violet", swatch: ["#6a2fa0", "#c79bff", "#e8b84a", "#1c1a21"] },
  { id: "verdant-grove", name: "Verdant Grove", swatch: ["#23703a", "#6fdc8c", "#e0b84a", "#1a1e1a"] },
  { id: "frost-sapphire", name: "Frost Sapphire", swatch: ["#1a5fae", "#6cb6ff", "#e8bd55", "#181c22"] },
  { id: "warm-book", name: "Warm Book Vibes", swatch: ["#772d12", "#b8622f", "#eba87b", "#2a150f"] },
] as const;

export type PaletteId = (typeof PALETTES)[number]["id"];

const STORAGE_KEY = "spell-compendium:dev-palette";

export function applyPalette(id: string): void {
  if (id === PALETTES[0].id) delete document.documentElement.dataset.palette;
  else document.documentElement.dataset.palette = id;
}

export function savedPalette(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? PALETTES[0].id;
  } catch {
    return PALETTES[0].id;
  }
}

export function savePalette(id: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // storage unavailable: the choice lasts until reload
  }
}
