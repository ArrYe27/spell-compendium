import { describe, expect, it } from "vitest";
import { DEFAULT_FILTERS } from "./filterSpells";
import { parseUrlState, serializeUrlState, type UrlState } from "./urlState";

describe("urlState", () => {
  it("serializes defaults to an empty string", () => {
    expect(serializeUrlState({ filters: DEFAULT_FILTERS, spellId: null })).toBe("");
  });

  it("parses an empty string to defaults", () => {
    expect(parseUrlState("")).toEqual({ filters: DEFAULT_FILTERS, spellId: null });
  });

  it("round-trips a full state", () => {
    const state: UrlState = {
      filters: {
        query: "fire & ice",
        sources: ["SRD 5.1", "Homebrew, Vol. 1"],
        levels: [0, 3, 9],
        schools: ["Evocation"],
        classes: ["Wizard", "Bard"],
        noMaterial: true,
        noSomatic: false,
        verbalOnly: true,
        concentration: "no",
        ritual: "yes",
        favoritesOnly: true,
        sort: "level",
      },
      spellId: "fireball",
    };
    expect(parseUrlState("?" + serializeUrlState(state))).toEqual(state);
  });

  it("falls back to defaults for malformed values", () => {
    const { filters } = parseUrlState("?level=abc,12,2&conc=maybe&sort=size&fav=yes");
    expect(filters.levels).toEqual([2]);
    expect(filters.concentration).toBe("any");
    expect(filters.sort).toBe("name");
    expect(filters.favoritesOnly).toBe(false);
  });
});
