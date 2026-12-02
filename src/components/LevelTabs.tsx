import { LEVELS } from "../types/spell";

type Props = {
  /** The level filter: [] = all levels, [n] = one level. */
  selected: number[];
  /** Spells per level that match every other filter, keyed by level. */
  counts: ReadonlyMap<number, number>;
  total: number;
  onSelect: (levels: number[]) => void;
};

const ORDINAL = ["Cantrip", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];

/** One tab per spell level, plus "All". */
export function LevelTabs({ selected, counts, total, onSelect }: Props) {
  const tabs = [
    { key: "all", label: "All", title: "All levels", levels: [] as number[], count: total },
    ...LEVELS.map((level) => ({
      key: String(level),
      label: ORDINAL[level],
      title: level === 0 ? "Cantrips" : `${ORDINAL[level]}-level spells`,
      levels: [level],
      count: counts.get(level) ?? 0,
    })),
  ];
  const isActive = (levels: number[]) =>
    levels.length === selected.length && levels.every((l, i) => l === selected[i]);

  return (
    <div className="level-tabs" role="tablist" aria-label="Spell level">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          className="level-tab"
          title={tab.title}
          aria-selected={isActive(tab.levels)}
          disabled={tab.count === 0 && !isActive(tab.levels)}
          onClick={() => onSelect(tab.levels)}
        >
          <span className="tab-label">{tab.label}</span>
          <span className="tab-count">{tab.count}</span>
        </button>
      ))}
    </div>
  );
}
