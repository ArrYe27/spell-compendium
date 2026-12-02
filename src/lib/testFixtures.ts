import type { Spell } from "../types/spell";

/** Builds a valid spell for tests; override only the fields a test cares about. */
export function makeSpell(overrides: Partial<Spell> & { id: string }): Spell {
  return {
    name: overrides.id,
    level: 1,
    school: "Evocation",
    components: { v: true, s: true, m: null },
    castingTime: "1 action",
    range: "60 feet",
    duration: "Instantaneous",
    concentration: false,
    ritual: false,
    classes: ["Wizard"],
    source: "SRD 5.1",
    description: "Test spell.",
    ...overrides,
  };
}
