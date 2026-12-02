import { validateSpell } from "../lib/validateSpell";
import type { Spell } from "../types/spell";

export type Book = { file: string; entries: unknown };

/** class name -> ids of spells (from any book) that the class can cast */
export type ClassLists = Record<string, string[]>;

type Logger = (message: string) => void;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * A book file is either a plain array of spells, or an object
 * `{ spells: [...], classLists: { "Witch": ["fireball", ...] } }`.
 */
function parseBook(
  { file, entries }: Book,
  warn: Logger,
): { spells: unknown[]; classLists: ClassLists } | null {
  if (Array.isArray(entries)) return { spells: entries, classLists: {} };

  if (!isRecord(entries) || !Array.isArray(entries.spells)) {
    warn(
      `[spells] ${file}: expected an array of spells or an object with a "spells" array, skipping file`,
    );
    return null;
  }

  const classLists: ClassLists = {};
  if (isRecord(entries.classLists)) {
    for (const [className, ids] of Object.entries(entries.classLists)) {
      if (Array.isArray(ids) && ids.every((id) => typeof id === "string")) {
        classLists[className] = ids;
      } else {
        warn(`[spells] ${file}: classLists["${className}"] must be an array of spell ids, ignoring`);
      }
    }
  } else if (entries.classLists !== undefined) {
    warn(`[spells] ${file}: "classLists" must be an object, ignoring`);
  }
  return { spells: entries.spells, classLists };
}

/**
 * Merge raw book files into one spell list.
 * - Invalid entries are logged and skipped.
 * - Duplicate ids (within or across books) throw.
 * - Each book's classLists add classes to spells from any book.
 */
export function mergeBooks(books: Book[], warn: Logger = console.warn): Spell[] {
  const byId = new Map<string, Spell>();
  const firstFile = new Map<string, string>();
  const pendingLists: { file: string; classLists: ClassLists }[] = [];

  for (const book of books) {
    const parsed = parseBook(book, warn);
    if (parsed === null) continue;
    const { file } = book;

    parsed.spells.forEach((entry, i) => {
      const result = validateSpell(entry);
      if (!result.ok) {
        const id = (entry as { id?: unknown } | null)?.id;
        const label = typeof id === "string" ? `"${id}"` : `entry #${i + 1}`;
        warn(`[spells] ${file}: skipping ${label}: ${result.errors.join("; ")}`);
        return;
      }
      const { spell } = result;
      const earlier = firstFile.get(spell.id);
      if (earlier !== undefined) {
        throw new Error(
          `Duplicate spell id "${spell.id}" in ${file} (already defined in ${earlier}). Spell ids must be unique across all books.`,
        );
      }
      firstFile.set(spell.id, file);
      // copy, so class lists never mutate the imported JSON
      byId.set(spell.id, { ...spell, classes: [...spell.classes] });
    });

    pendingLists.push({ file, classLists: parsed.classLists });
  }

  // Applied after every book is loaded, so load order doesn't matter.
  for (const { file, classLists } of pendingLists) {
    for (const [className, ids] of Object.entries(classLists)) {
      for (const id of ids) {
        const spell = byId.get(id);
        if (!spell) {
          warn(`[spells] ${file}: classLists["${className}"] refers to unknown spell "${id}"`);
        } else if (!spell.classes.includes(className)) {
          spell.classes.push(className);
          spell.classes.sort();
        }
      }
    }
  }

  return [...byId.values()];
}
