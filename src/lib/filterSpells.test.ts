import { describe, expect, it } from "vitest";
import {
  DEFAULT_FILTERS,
  NO_CLASS,
  countActiveFilters,
  filterSpells,
  sortSpells,
  type SpellFilters,
} from "./filterSpells";
import { makeSpell } from "./testFixtures";

const spells = [
  makeSpell({
    id: "fire-bolt",
    name: "Fire Bolt",
    level: 0,
    school: "Evocation",
    classes: ["Sorcerer", "Wizard"],
    components: { v: true, s: true, m: null },
  }),
  makeSpell({
    id: "detect-magic",
    name: "Detect Magic",
    level: 1,
    school: "Divination",
    classes: ["Bard", "Cleric", "Wizard"],
    concentration: true,
    ritual: true,
  }),
  makeSpell({
    id: "healing-word",
    name: "Healing Word",
    level: 1,
    school: "Evocation",
    classes: ["Bard", "Cleric"],
    components: { v: true, s: false, m: null },
  }),
  makeSpell({
    id: "fireball",
    name: "Fireball",
    level: 3,
    school: "Evocation",
    classes: ["Sorcerer", "Wizard"],
    components: { v: true, s: true, m: "a tiny ball of bat guano and sulfur" },
  }),
  makeSpell({
    id: "hb-quiet-step",
    name: "Quiet Step",
    level: 2,
    school: "Illusion",
    classes: ["Rogue"],
    source: "Homebrew",
    components: { v: false, s: true, m: null },
    concentration: true,
  }),
];

const ids = (filters: Partial<SpellFilters>, favorites?: Set<string>) =>
  filterSpells(spells, { ...DEFAULT_FILTERS, ...filters }, favorites).map((s) => s.id);

describe("filterSpells", () => {
  it("returns everything with default filters", () => {
    expect(ids({})).toHaveLength(spells.length);
  });

  it("does not mutate its input", () => {
    const copy = [...spells];
    filterSpells(spells, { ...DEFAULT_FILTERS, levels: [1] });
    expect(spells).toEqual(copy);
  });

  it("filters by source (OR within)", () => {
    expect(ids({ sources: ["Homebrew"] })).toEqual(["hb-quiet-step"]);
    expect(ids({ sources: ["Homebrew", "SRD 5.1"] })).toHaveLength(5);
  });

  it("filters by level (OR within), including cantrips", () => {
    expect(ids({ levels: [0] })).toEqual(["fire-bolt"]);
    expect(ids({ levels: [0, 3] })).toEqual(["fire-bolt", "fireball"]);
  });

  it("filters by school", () => {
    expect(ids({ schools: ["Divination", "Illusion"] })).toEqual([
      "detect-magic",
      "hb-quiet-step",
    ]);
  });

  it("filters by class: a spell matches if it has any selected class", () => {
    expect(ids({ classes: ["Cleric"] })).toEqual(["detect-magic", "healing-word"]);
    expect(ids({ classes: ["Rogue", "Sorcerer"] })).toEqual([
      "fire-bolt",
      "fireball",
      "hb-quiet-step",
    ]);
  });

  it('matches spells with no class when "no class" is selected', () => {
    const classless = makeSpell({ id: "orphan", classes: [] });
    const all = [...spells, classless];
    const pick = (classes: string[]) =>
      filterSpells(all, { ...DEFAULT_FILTERS, classes }).map((s) => s.id);
    expect(pick([NO_CLASS])).toEqual(["orphan"]);
    expect(pick([NO_CLASS, "Rogue"])).toEqual(["hb-quiet-step", "orphan"]);
    expect(pick(["Rogue"])).toEqual(["hb-quiet-step"]);
  });

  it("combines categories with AND", () => {
    expect(ids({ classes: ["Wizard"], schools: ["Evocation"], levels: [3] })).toEqual([
      "fireball",
    ]);
    expect(ids({ classes: ["Rogue"], schools: ["Evocation"] })).toEqual([]);
  });

  it("filters by component flags", () => {
    expect(ids({ noMaterial: true })).not.toContain("fireball");
    expect(ids({ noMaterial: true })).toHaveLength(4);
    expect(ids({ noSomatic: true })).toEqual(["healing-word"]);
    expect(ids({ verbalOnly: true })).toEqual(["healing-word"]);
  });

  it("verbal only excludes spells with no verbal component", () => {
    const silent = makeSpell({ id: "silent", components: { v: false, s: false, m: null } });
    expect(filterSpells([silent], { ...DEFAULT_FILTERS, verbalOnly: true })).toEqual([]);
    expect(filterSpells([silent], { ...DEFAULT_FILTERS, noSomatic: true })).toEqual([silent]);
  });

  it("filters by concentration yes/no/any", () => {
    expect(ids({ concentration: "yes" })).toEqual(["detect-magic", "hb-quiet-step"]);
    expect(ids({ concentration: "no" })).toEqual(["fire-bolt", "healing-word", "fireball"]);
    expect(ids({ concentration: "any" })).toHaveLength(5);
  });

  it("filters by ritual yes/no/any", () => {
    expect(ids({ ritual: "yes" })).toEqual(["detect-magic"]);
    expect(ids({ ritual: "no" })).toHaveLength(4);
  });

  it("filters to favorites only", () => {
    const favorites = new Set(["fireball", "healing-word"]);
    expect(ids({ favoritesOnly: true }, favorites)).toEqual(["healing-word", "fireball"]);
    expect(ids({ favoritesOnly: true })).toEqual([]);
    expect(ids({ favoritesOnly: false }, favorites)).toHaveLength(5);
  });

  it("ignores the free-text query (search is applied separately)", () => {
    expect(ids({ query: "zzzz" })).toHaveLength(5);
  });
});

describe("sortSpells", () => {
  it("sorts by name", () => {
    expect(sortSpells(spells, "name").map((s) => s.name)).toEqual([
      "Detect Magic",
      "Fire Bolt",
      "Fireball",
      "Healing Word",
      "Quiet Step",
    ]);
  });

  it("sorts by level, then name", () => {
    expect(sortSpells(spells, "level").map((s) => s.id)).toEqual([
      "fire-bolt",
      "detect-magic",
      "healing-word",
      "hb-quiet-step",
      "fireball",
    ]);
  });

  it("returns a new array", () => {
    expect(sortSpells(spells, "name")).not.toBe(spells);
  });
});

describe("countActiveFilters", () => {
  it("counts selections, not the query or sort", () => {
    expect(countActiveFilters(DEFAULT_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        ...DEFAULT_FILTERS,
        query: "fire",
        sort: "level",
        levels: [1, 2],
        noMaterial: true,
        ritual: "no",
      }),
    ).toBe(4);
  });
});
