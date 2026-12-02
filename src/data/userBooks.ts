/**
 * Books a visitor adds through the "Your books" panel. They live only in
 * that browser's localStorage and are never sent anywhere.
 */
import type { Spell } from "../types/spell";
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

// ---- spells written with the in-app form ----

/** The spell entries of a book in either file form (plain array or { spells }). */
function spellEntries(entries: unknown): unknown[] {
  if (Array.isArray(entries)) return entries;
  const spells = (entries as { spells?: unknown } | null)?.spells;
  return Array.isArray(spells) ? spells : [];
}

const hasId = (entry: unknown, id: string) => (entry as { id?: unknown } | null)?.id === id;

/** Adds a spell, or replaces the entry whose id is `replaceId`. Returns a new list. */
export function upsertSpell(entries: unknown, spell: Spell, replaceId?: string): unknown[] {
  const list = spellEntries(entries);
  const index = replaceId === undefined ? -1 : list.findIndex((e) => hasId(e, replaceId));
  return index >= 0 ? list.map((e, i) => (i === index ? spell : e)) : [...list, spell];
}

export function removeSpell(entries: unknown, id: string): unknown[] {
  return spellEntries(entries).filter((e) => !hasId(e, id));
}

/** A unique "my-..." id slug for a new spell name. */
export function makeSpellId(name: string, taken: ReadonlySet<string>): string {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const base = `my-${slug || "spell"}`;
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
}
