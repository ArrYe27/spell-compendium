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
