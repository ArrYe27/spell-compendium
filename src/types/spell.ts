export type Spell = {
  id: string; // slug, unique across all books
  name: string;
  level: number; // 0 = cantrip
  school:
    | "Abjuration"
    | "Conjuration"
    | "Divination"
    | "Enchantment"
    | "Evocation"
    | "Illusion"
    | "Necromancy"
    | "Transmutation";
  components: { v: boolean; s: boolean; m: string | null };
  castingTime: string;
  range: string;
  duration: string;
  concentration: boolean;
  ritual: boolean;
  classes: string[];
  source: string; // book name, e.g. "SRD 5.1" or "My Homebrew Vol. 1"
  description: string; // markdown allowed
  higherLevels?: string;
  tags?: string[]; // optional book-specific labels, e.g. "chronomancy"
};

export type School = Spell["school"];

export const SCHOOLS: readonly School[] = [
  "Abjuration",
  "Conjuration",
  "Divination",
  "Enchantment",
  "Evocation",
  "Illusion",
  "Necromancy",
  "Transmutation",
];

export const LEVELS: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
