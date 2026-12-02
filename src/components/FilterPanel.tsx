import type { SpellFilters } from "../lib/filterSpells";
import { LEVELS, SCHOOLS } from "../types/spell";
import type { ClassGroup } from "../lib/groupClasses";
import { ChipGroup } from "./ChipGroup";
import { ClassFilter } from "./ClassFilter";
import { TriToggle } from "./TriToggle";

type Props = {
  filters: SpellFilters;
  sources: string[];
  classGroups: ClassGroup[];
  onChange: (patch: Partial<SpellFilters>) => void;
};

const asOptions = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }));

const LEVEL_OPTIONS = LEVELS.map((level) => ({
  value: level,
  label: level === 0 ? "Cantrip" : String(level),
}));

const COMPONENT_FLAGS = [
  { key: "noMaterial", label: "No material" },
  { key: "noSomatic", label: "No somatic" },
  { key: "verbalOnly", label: "Verbal only" },
] as const;

export function FilterPanel({ filters, sources, classGroups, onChange }: Props) {
  return (
    <div className="filter-panel">
      <fieldset className="filter-group">
        <legend>Spellbook</legend>
        <div className="chips">
          <button
            type="button"
            className="chip"
            aria-pressed={filters.favoritesOnly}
            onClick={() => onChange({ favoritesOnly: !filters.favoritesOnly })}
          >
            ★ Favorites only
          </button>
        </div>
      </fieldset>

      <ChipGroup
        label="Source"
        options={asOptions(sources)}
        selected={filters.sources}
        onChange={(sources) => onChange({ sources })}
      />
      <ChipGroup
        label="Level"
        options={LEVEL_OPTIONS}
        selected={filters.levels}
        onChange={(levels) => onChange({ levels: [...levels].sort((a, b) => a - b) })}
      />
      <ChipGroup
        label="School"
        options={asOptions(SCHOOLS)}
        selected={filters.schools}
        onChange={(schools) => onChange({ schools })}
      />
      <ClassFilter
        groups={classGroups}
        selected={filters.classes}
        onChange={(classes) => onChange({ classes })}
      />

      <fieldset className="filter-group">
        <legend>Components</legend>
        <div className="chips">
          {COMPONENT_FLAGS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className="chip"
              aria-pressed={filters[key]}
              onClick={() => onChange({ [key]: !filters[key] })}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      <TriToggle
        label="Concentration"
        value={filters.concentration}
        onChange={(concentration) => onChange({ concentration })}
      />
      <TriToggle
        label="Ritual"
        value={filters.ritual}
        onChange={(ritual) => onChange({ ritual })}
      />
    </div>
  );
}
