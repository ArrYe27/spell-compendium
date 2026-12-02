import Fuse from "fuse.js";
import type { Spell } from "../types/spell";

export type SpellSearch = (query: string) => Spell[];

/** Builds a fuzzy searcher over name, description and tags. Empty query returns everything. */
export function createSpellSearch(spells: readonly Spell[]): SpellSearch {
  const fuse = new Fuse(spells, {
    keys: [
      { name: "name", weight: 3 },
      { name: "description", weight: 1 },
      { name: "higherLevels", weight: 0.5 },
      { name: "tags", weight: 1 },
    ],
    threshold: 0.2, // tolerates a typo without flooding results from long descriptions
    ignoreLocation: true, // descriptions are long; match anywhere in the text
    minMatchCharLength: 2,
  });

  return (query) => {
    const q = query.trim();
    if (q === "") return [...spells];
    return fuse.search(q).map((result) => result.item);
  };
}
