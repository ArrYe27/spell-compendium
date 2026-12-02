import { describe, expect, it } from "vitest";
import { makeSpell } from "../lib/testFixtures";
import { makeSpellId, removeSpell, upsertSpell } from "./userBooks";

describe("makeSpellId", () => {
  it("slugs the name with a my- prefix", () => {
    expect(makeSpellId("Bigby's Élan  Strike!", new Set())).toBe("my-bigbys-elan-strike");
  });

  it("adds a number when the id is taken", () => {
    const taken = new Set(["my-fire-bolt", "my-fire-bolt-2"]);
    expect(makeSpellId("Fire Bolt", taken)).toBe("my-fire-bolt-3");
  });

  it("copes with a name that has no letters or digits", () => {
    expect(makeSpellId("???", new Set())).toBe("my-spell");
  });
});

describe("upsertSpell / removeSpell", () => {
  const a = makeSpell({ id: "my-a" });
  const b = makeSpell({ id: "my-b" });

  it("appends a new spell, starting from nothing", () => {
    expect(upsertSpell(undefined, a)).toEqual([a]);
    expect(upsertSpell([a], b)).toEqual([a, b]);
  });

  it("replaces in place when editing", () => {
    const edited = { ...a, name: "Renamed" };
    expect(upsertSpell([a, b], edited, "my-a")).toEqual([edited, b]);
  });

  it("reads spells from the object form of a book", () => {
    expect(upsertSpell({ spells: [a] }, b)).toEqual([a, b]);
  });

  it("removes by id without mutating the input", () => {
    const list = [a, b];
    expect(removeSpell(list, "my-a")).toEqual([b]);
    expect(list).toHaveLength(2);
  });
});
