/**
 * Data access module. The rest of the app only talks to the functions
 * exported here, so this file can later be swapped for a remote source
 * (e.g. Supabase) without touching the UI.
 */
import type { ClassGroup } from "../lib/groupClasses";
import type { Spell } from "../types/spell";
import exampleBook from "./books/homebrew-example.json";
import { mergeBooks, type Book } from "./mergeBooks";
import { validateSpell } from "../lib/validateSpell";
import {
  checkBook,
  readUserBooks,
  removeSpell,
  upsertSpell,
  usableBooks,
  writeUserBooks,
} from "./userBooks";

// Every JSON file in ./books is picked up automatically at build time.
const modules = import.meta.glob<unknown>("./books/*.json", {
  eager: true,
  import: "default",
});

// class-groups.json plus an optional, git-ignored class-groups.local.json
const classGroupModules = import.meta.glob<ClassGroup[]>("./class-groups*.json", {
  eager: true,
  import: "default",
});

const builtinBooks = (): Book[] =>
  Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, entries]) => ({ file: path.replace("./books/", ""), entries }));

let cache: Spell[] | null = null;

export async function getAllSpells(): Promise<Spell[]> {
  if (cache === null) {
    cache = mergeBooks(usableBooks(builtinBooks(), readUserBooks()));
  }
  return cache;
}

/** Which classes belong to which book, for grouping the class filter. */
export async function getClassGroups(): Promise<ClassGroup[]> {
  return Object.entries(classGroupModules)
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([, groups]) => groups);
}

// ---- books added by the visitor (stored in their browser only) ----

export type UserBookInfo = { name: string; spellCount: number; active: boolean };
export type AddBookResult = { name: string; spellCount: number; warnings: string[] };

export async function listUserBooks(): Promise<UserBookInfo[]> {
  const builtin = builtinBooks();
  const user = readUserBooks();
  const active = new Set(usableBooks(builtin, user, () => {}).map((b) => b.file));
  return user.map((book) => ({
    name: book.file,
    spellCount: mergeBooks([book], () => {}).length,
    active: active.has(book.file),
  }));
}

/** Adds (or replaces, if the name matches) a book from the text of a JSON file. */
export async function addUserBook(name: string, jsonText: string): Promise<AddBookResult> {
  let entries: unknown;
  try {
    entries = JSON.parse(jsonText);
  } catch {
    throw new Error("This file is not valid JSON.");
  }
  const candidate: Book = { file: name, entries };
  const others = readUserBooks().filter((b) => b.file !== name);
  const check = checkBook(usableBooks(builtinBooks(), others, () => {}), candidate);
  writeUserBooks([...others, candidate]);
  cache = null;
  return { name, ...check };
}

export async function removeUserBook(name: string): Promise<void> {
  writeUserBooks(readUserBooks().filter((b) => b.file !== name));
  cache = null;
}

/** The stored JSON of one of the visitor's books, for exporting it as a file. */
export function getUserBookJson(name: string): string | null {
  const book = readUserBooks().find((b) => b.file === name);
  return book ? JSON.stringify(book.entries, null, 2) + "\n" : null;
}

// ---- spells written with the in-app form, kept in one personal book ----

export const MY_SPELLS_FILE = "my-spells.json";
export const MY_SPELLS_SOURCE = "My Spells";

/** Ids of the spells that can be edited or deleted in the app. */
export async function getCustomSpellIds(): Promise<Set<string>> {
  const book = readUserBooks().find((b) => b.file === MY_SPELLS_FILE);
  return new Set(book ? mergeBooks([book], () => {}).map((s) => s.id) : []);
}

function writeMySpells(entries: unknown[]): void {
  const others = readUserBooks().filter((b) => b.file !== MY_SPELLS_FILE);
  if (entries.length === 0) {
    writeUserBooks(others);
  } else {
    const candidate: Book = { file: MY_SPELLS_FILE, entries };
    checkBook(usableBooks(builtinBooks(), others, () => {}), candidate); // throws on a duplicate id
    writeUserBooks([...others, candidate]);
  }
  cache = null;
}

/** Saves a new spell, or replaces the one with id `replaceId`. */
export async function saveCustomSpell(spell: Spell, replaceId?: string): Promise<void> {
  const result = validateSpell(spell);
  if (!result.ok) throw new Error(result.errors.join("; "));
  const mine = readUserBooks().find((b) => b.file === MY_SPELLS_FILE);
  writeMySpells(upsertSpell(mine?.entries, spell, replaceId));
}

export async function deleteCustomSpell(id: string): Promise<void> {
  const mine = readUserBooks().find((b) => b.file === MY_SPELLS_FILE);
  writeMySpells(removeSpell(mine?.entries, id));
}

/** A small valid book, offered as a starting point for writing your own. */
export function getExampleBookJson(): string {
  return JSON.stringify(exampleBook, null, 2) + "\n";
}
