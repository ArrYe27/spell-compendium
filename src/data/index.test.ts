import { expect, it, vi } from "vitest";
import { getAllSpells } from "./index";

it("loads every book in src/data/books without invalid entries", async () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const spells = await getAllSpells();
  expect(warn).not.toHaveBeenCalled();
  expect(spells.length).toBeGreaterThan(300);
  expect(new Set(spells.map((s) => s.source)).size).toBeGreaterThanOrEqual(2);
  expect(new Set(spells.map((s) => s.id)).size).toBe(spells.length);
  expect(spells.find((s) => s.id === "fireball")?.classes).toEqual(["Sorcerer", "Wizard"]);
});
