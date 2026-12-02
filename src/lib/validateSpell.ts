import { SCHOOLS, type Spell } from "../types/spell";

export type ValidationResult =
  | { ok: true; spell: Spell }
  | { ok: false; errors: string[] };

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0;

/** Runtime check that an unknown JSON value matches the Spell type. */
export function validateSpell(value: unknown): ValidationResult {
  if (!isRecord(value)) return { ok: false, errors: ["entry is not an object"] };

  const errors: string[] = [];
  const v = value;

  for (const key of ["id", "name", "castingTime", "range", "duration", "source", "description"]) {
    if (!isNonEmptyString(v[key])) errors.push(`"${key}" must be a non-empty string`);
  }
  if (isNonEmptyString(v.id) && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.id)) {
    errors.push(`"id" must be a lowercase slug (letters, digits, hyphens)`);
  }
  if (typeof v.level !== "number" || !Number.isInteger(v.level) || v.level < 0 || v.level > 9) {
    errors.push(`"level" must be an integer from 0 to 9`);
  }
  if (!SCHOOLS.includes(v.school as Spell["school"])) {
    errors.push(`"school" must be one of: ${SCHOOLS.join(", ")}`);
  }

  const c = v.components;
  if (!isRecord(c)) {
    errors.push(`"components" must be an object { v, s, m }`);
  } else {
    if (typeof c.v !== "boolean") errors.push(`"components.v" must be a boolean`);
    if (typeof c.s !== "boolean") errors.push(`"components.s" must be a boolean`);
    if (c.m !== null && typeof c.m !== "string") {
      errors.push(`"components.m" must be a string or null`);
    }
  }

  for (const key of ["concentration", "ritual"]) {
    if (typeof v[key] !== "boolean") errors.push(`"${key}" must be a boolean`);
  }
  if (!Array.isArray(v.classes) || !v.classes.every(isNonEmptyString)) {
    errors.push(`"classes" must be an array of strings`);
  }
  if (v.higherLevels !== undefined && typeof v.higherLevels !== "string") {
    errors.push(`"higherLevels" must be a string when present`);
  }

  if (v.tags !== undefined && !(Array.isArray(v.tags) && v.tags.every(isNonEmptyString))) {
    errors.push(`"tags" must be an array of strings when present`);
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, spell: value as Spell };
}
