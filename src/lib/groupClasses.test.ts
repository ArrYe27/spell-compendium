import { describe, expect, it } from "vitest";
import { groupClasses } from "./groupClasses";

const config = [
  { name: "Core", classes: ["Wizard", "Bard", "Monk"] },
  { name: "Book B", classes: ["Witch"] },
  { name: "Unused book", classes: ["Psion"] },
];

describe("groupClasses", () => {
  it("groups present classes, sorted, and drops empty groups", () => {
    expect(groupClasses(["Witch", "Wizard", "Bard"], config)).toEqual([
      { name: "Core", classes: ["Bard", "Wizard"] },
      { name: "Book B", classes: ["Witch"] },
    ]);
  });

  it("puts unclaimed classes in a trailing Other group", () => {
    expect(groupClasses(["Bard", "Zealot", "Alchemist"], config)).toEqual([
      { name: "Core", classes: ["Bard"] },
      { name: "Other", classes: ["Alchemist", "Zealot"] },
    ]);
  });
});
