import type { Spell } from "../types/spell";

const ORDINALS = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];

export const levelLabel = (level: number): string =>
  level === 0 ? "Cantrip" : `${ORDINALS[level] ?? level} level`;

export const levelShort = (level: number): string => (level === 0 ? "C" : String(level));

/** e.g. "V, S, M (a pinch of salt)" */
export function componentsLabel({ v, s, m }: Spell["components"], withMaterial = true): string {
  const parts: string[] = [];
  if (v) parts.push("V");
  if (s) parts.push("S");
  if (m !== null) parts.push(withMaterial && m ? `M (${m})` : "M");
  return parts.length > 0 ? parts.join(", ") : "None";
}

const capitalizeWords = (s: string) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());

/**
 * Casting time for the table: drops the trigger text of reactions
 * ("1 reaction, which you take when..." -> "1 Reaction") and title-cases units.
 * The detail view still shows the full text.
 */
export function shortCastingTime(castingTime: string): string {
  const short = castingTime.split(/,|\(| which /i)[0].trim();
  return capitalizeWords(short || castingTime);
}

const MINOR_WORDS = new Set(["of", "the", "to", "a", "an", "and", "in", "for", "on"]);

/**
 * Initials for a long book name: "Valda's Spire of Secrets" -> "VSS".
 * Short names and words containing digits are kept ("SRD 5.1" stays as is).
 */
export function shortSourceName(source: string): string {
  if (source.length <= 10) return source;
  return source
    .split(/\s+/)
    .filter((word) => !MINOR_WORDS.has(word.toLowerCase()))
    .map((word) => (/\d/.test(word) ? ` ${word}` : word.charAt(0).toUpperCase()))
    .join("")
    .trim();
}
