import { describe, expect, it, vi } from "vitest";
import { makeSpell } from "../lib/testFixtures";
import { mergeBooks } from "./mergeBooks";

describe("mergeBooks", () => {
  it("merges spells from several books", () => {
    const spells = mergeBooks([
      { file: "a.json", entries: [makeSpell({ id: "one" }), makeSpell({ id: "two" })] },
      { file: "b.json", entries: [makeSpell({ id: "three", source: "Homebrew" })] },
    ]);
    expect(spells.map((s) => s.id)).toEqual(["one", "two", "three"]);
  });

  it("logs and skips invalid entries", () => {
    const warn = vi.fn();
    const spells = mergeBooks(
      [
        {
          file: "a.json",
          entries: [
            makeSpell({ id: "good" }),
            { ...makeSpell({ id: "bad-level" }), level: 12 },
            { ...makeSpell({ id: "bad-school" }), school: "Chronomancy" },
            { name: "No id" },
            "not an object",
          ],
        },
      ],
      warn,
    );
    expect(spells.map((s) => s.id)).toEqual(["good"]);
    expect(warn).toHaveBeenCalledTimes(4);
    expect(warn.mock.calls[0][0]).toContain("bad-level");
  });

  it("skips a file that is neither an array nor { spells: [...] }", () => {
    const warn = vi.fn();
    expect(mergeBooks([{ file: "a.json", entries: { spell: [] } }], warn)).toEqual([]);
    expect(warn).toHaveBeenCalledOnce();
  });

  it("accepts the object form and applies classLists across books", () => {
    const warn = vi.fn();
    const core = [makeSpell({ id: "fireball", classes: ["Wizard"] })];
    const spells = mergeBooks(
      [
        {
          file: "a-new-book.json", // loads before the book it refers to
          entries: {
            spells: [makeSpell({ id: "hex-bolt", classes: [] })],
            classLists: { Witch: ["fireball", "hex-bolt", "fireball", "missing"], Bad: "nope" },
          },
        },
        { file: "core.json", entries: core },
      ],
      warn,
    );
    expect(spells.find((s) => s.id === "fireball")?.classes).toEqual(["Witch", "Wizard"]);
    expect(spells.find((s) => s.id === "hex-bolt")?.classes).toEqual(["Witch"]);
    expect(core[0].classes).toEqual(["Wizard"]); // input not mutated
    expect(warn).toHaveBeenCalledTimes(2); // unknown id + malformed list
  });

  it("throws on duplicate ids across books", () => {
    expect(() =>
      mergeBooks([
        { file: "a.json", entries: [makeSpell({ id: "dupe" })] },
        { file: "b.json", entries: [makeSpell({ id: "dupe" })] },
      ]),
    ).toThrow(/Duplicate spell id "dupe" in b\.json.*a\.json/);
  });
});
