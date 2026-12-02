/**
 * Books a visitor adds through the "Your books" panel. They live only in
 * that browser's localStorage and are never sent anywhere.
 */
import { mergeBooks, type Book } from "./mergeBooks";

const STORAGE_KEY = "spell-compendium:user-books";

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function browserStorage(): StorageLike | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null; // storage blocked (e.g. privacy settings)
  }
}

export function readUserBooks(store: StorageLike | null = browserStorage()): Book[] {
  if (!store) return [];
  try {
    const parsed: unknown = JSON.parse(store.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((b): b is Book => typeof b === "object" && b !== null && typeof b.file === "string")
      .map((b) => ({ file: b.file, entries: b.entries }));
  } catch {
    return [];
  }
}

export function writeUserBooks(books: Book[], store: StorageLike | null = browserStorage()): void {
  if (!store) throw new Error("Browser storage is not available, so books can't be saved here.");
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(books));
  } catch {
    throw new Error("Not enough browser storage left for this book. Remove another book first.");
  }
}

export type BookCheck = { spellCount: number; warnings: string[] };

/**
 * Checks a candidate book against the books already loaded.
 * Throws (with a readable message) if it has no usable spells or reuses an id.
 */
export function checkBook(loaded: Book[], candidate: Book): BookCheck {
  const before = mergeBooks(loaded, () => {}).length;
  const warnings: string[] = [];
  const prefix = `[spells] ${candidate.file}: `;
  const merged = mergeBooks([...loaded, candidate], (message) => {
    if (message.startsWith(prefix)) warnings.push(message.slice(prefix.length));
  });
  const spellCount = merged.length - before;
  if (spellCount === 0) {
    throw new Error(warnings[0] ?? "No spells found in this file.");
  }
  return { spellCount, warnings };
}

/**
 * Built-in books plus every stored user book that still merges cleanly.
 * A user book that now clashes (e.g. the site gained a spell with the same
 * id) is skipped with a warning instead of breaking the whole app.
 */
export function usableBooks(builtin: Book[], user: Book[], warn: (m: string) => void = console.warn): Book[] {
  const accepted = [...builtin];
  for (const book of user) {
    try {
      checkBook(accepted, book);
      accepted.push(book);
    } catch (err) {
      warn(`[spells] skipping your book "${book.file}": ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return accepted;
}
