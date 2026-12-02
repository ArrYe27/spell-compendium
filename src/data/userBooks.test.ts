import { describe, expect, it, vi } from "vitest";
import { makeSpell } from "../lib/testFixtures";
import type { Book } from "./mergeBooks";
import { checkBook, readUserBooks, usableBooks, writeUserBooks } from "./userBooks";

const builtin: Book[] = [{ file: "core.json", entries: [makeSpell({ id: "fireball" })] }];

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

describe("checkBook", () => {
  it("counts new spells and reports only the candidate's skipped entries", () => {
    const result = checkBook(builtin, {
      file: "mine.json",
      entries: [makeSpell({ id: "hb-one" }), { ...makeSpell({ id: "hb-bad" }), level: 42 }],
    });
    expect(result.spellCount).toBe(1);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain("hb-bad");
  });

  it("rejects a book that reuses an existing id", () => {
    expect(() =>
      checkBook(builtin, { file: "mine.json", entries: [makeSpell({ id: "fireball" })] }),
    ).toThrow(/Duplicate spell id "fireball"/);
  });

  it("rejects a file with no usable spells", () => {
    expect(() => checkBook(builtin, { file: "mine.json", entries: { hello: "world" } })).toThrow();
    expect(() => checkBook(builtin, { file: "mine.json", entries: [] })).toThrow(/No spells/);
  });
});

describe("usableBooks", () => {
  it("skips a stored book that now clashes, keeping the rest", () => {
    const warn = vi.fn();
    const books = usableBooks(
      builtin,
      [
        { file: "clash.json", entries: [makeSpell({ id: "fireball" })] },
        { file: "fine.json", entries: [makeSpell({ id: "hb-two" })] },
      ],
      warn,
    );
    expect(books.map((b) => b.file)).toEqual(["core.json", "fine.json"]);
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe("storage", () => {
  it("round-trips books and tolerates missing or corrupt data", () => {
    const store = fakeStorage();
    expect(readUserBooks(store)).toEqual([]);
    const books: Book[] = [{ file: "mine.json", entries: [makeSpell({ id: "hb-one" })] }];
    writeUserBooks(books, store);
    expect(readUserBooks(store)).toEqual(books);
    expect(readUserBooks(fakeStorage({ "spell-compendium:user-books": "{not json" }))).toEqual([]);
    expect(readUserBooks(null)).toEqual([]);
  });

  it("explains a full or unavailable storage", () => {
    const full = { getItem: () => null, setItem: () => { throw new Error("quota"); } };
    expect(() => writeUserBooks([], full)).toThrow(/storage/);
    expect(() => writeUserBooks([], null)).toThrow(/storage/);
  });
});
