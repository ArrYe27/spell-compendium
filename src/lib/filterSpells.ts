import type { Spell } from "../types/spell";

/** Value in the class filter meaning "spells that list no class at all". */
export const NO_CLASS = "(none)";

export type TriState = "any" | "yes" | "no";
export type SortKey = "name" | "level";

export type SpellFilters = {
  /** Free-text search. Applied by searchSpells (Fuse.js), not by filterSpells. */
  query: string;
  sources: string[];
  levels: number[];
  schools: string[];
  classes: string[];
  noMaterial: boolean;
  noSomatic: boolean;
  verbalOnly: boolean;
  concentration: TriState;
  ritual: TriState;
  favoritesOnly: boolean;
  sort: SortKey;
};

export const DEFAULT_FILTERS: SpellFilters = {
  query: "",
  sources: [],
  levels: [],
  schools: [],
  classes: [],
  noMaterial: false,
  noSomatic: false,
  verbalOnly: false,
  concentration: "any",
  ritual: "any",
  favoritesOnly: false,
  sort: "name",
};

const matchesTri = (state: TriState, value: boolean) =>
  state === "any" || (state === "yes") === value;

/** An empty selection means "no restriction" for that category. */
const matchesAny = <T>(selected: T[], value: T) =>
  selected.length === 0 || selected.includes(value);

/**
 * Pure filter: AND across categories, OR within a multi-select category.
 * Preserves input order.
 */
export function filterSpells(
  spells: readonly Spell[],
  filters: SpellFilters,
  favorites: ReadonlySet<string> = new Set(),
): Spell[] {
  return spells.filter((spell) => {
    const { v, s, m } = spell.components;
    return (
      matchesAny(filters.sources, spell.source) &&
      matchesAny(filters.levels, spell.level) &&
      matchesAny(filters.schools, spell.school) &&
      (filters.classes.length === 0 ||
        spell.classes.some((c) => filters.classes.includes(c)) ||
        (spell.classes.length === 0 && filters.classes.includes(NO_CLASS))) &&
      (!filters.noMaterial || m === null) &&
      (!filters.noSomatic || !s) &&
      (!filters.verbalOnly || (v && !s && m === null)) &&
      matchesTri(filters.concentration, spell.concentration) &&
      matchesTri(filters.ritual, spell.ritual) &&
      (!filters.favoritesOnly || favorites.has(spell.id))
    );
  });
}

/** Returns a new sorted array. Level sort breaks ties by name. */
export function sortSpells(spells: readonly Spell[], sort: SortKey): Spell[] {
  const byName = (a: Spell, b: Spell) => a.name.localeCompare(b.name);
  return [...spells].sort(
    sort === "level" ? (a, b) => a.level - b.level || byName(a, b) : byName,
  );
}

export function countActiveFilters(filters: SpellFilters): number {
  return (
    filters.sources.length +
    filters.levels.length +
    filters.schools.length +
    filters.classes.length +
    [filters.noMaterial, filters.noSomatic, filters.verbalOnly, filters.favoritesOnly].filter(
      Boolean,
    ).length +
    (filters.concentration !== "any" ? 1 : 0) +
    (filters.ritual !== "any" ? 1 : 0)
  );
}
