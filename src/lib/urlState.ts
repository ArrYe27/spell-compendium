import { DEFAULT_FILTERS, type SpellFilters, type TriState } from "./filterSpells";

export type UrlState = {
  filters: SpellFilters;
  /** id of the spell open in the detail view, if any */
  spellId: string | null;
};

const parseTri = (value: string | null): TriState =>
  value === "yes" || value === "no" ? value : "any";

/** Query string -> state. Unknown or malformed params fall back to defaults. */
export function parseUrlState(search: string): UrlState {
  const p = new URLSearchParams(search);
  const comp = new Set((p.get("comp") ?? "").split(","));
  return {
    filters: {
      query: p.get("q") ?? "",
      sources: p.getAll("source"),
      levels: [
        ...new Set(
          p
            .getAll("level")
            .flatMap((v) => v.split(","))
            .filter((v) => /^[0-9]$/.test(v))
            .map(Number),
        ),
      ].sort((a, b) => a - b),
      schools: p.getAll("school"),
      classes: p.getAll("class"),
      noMaterial: comp.has("nm"),
      noSomatic: comp.has("ns"),
      verbalOnly: comp.has("vo"),
      concentration: parseTri(p.get("conc")),
      ritual: parseTri(p.get("ritual")),
      favoritesOnly: p.get("fav") === "1",
      sort: p.get("sort") === "level" ? "level" : DEFAULT_FILTERS.sort,
    },
    spellId: p.get("spell"),
  };
}

/** State -> query string (without the leading "?"). Defaults are omitted. */
export function serializeUrlState({ filters: f, spellId }: UrlState): string {
  const p = new URLSearchParams();
  if (f.query.trim() !== "") p.set("q", f.query);
  f.sources.forEach((v) => p.append("source", v));
  if (f.levels.length > 0) p.set("level", f.levels.join(","));
  f.schools.forEach((v) => p.append("school", v));
  f.classes.forEach((v) => p.append("class", v));
  const comp = [f.noMaterial && "nm", f.noSomatic && "ns", f.verbalOnly && "vo"].filter(Boolean);
  if (comp.length > 0) p.set("comp", comp.join(","));
  if (f.concentration !== "any") p.set("conc", f.concentration);
  if (f.ritual !== "any") p.set("ritual", f.ritual);
  if (f.favoritesOnly) p.set("fav", "1");
  if (f.sort !== DEFAULT_FILTERS.sort) p.set("sort", f.sort);
  if (spellId) p.set("spell", spellId);
  return p.toString();
}
