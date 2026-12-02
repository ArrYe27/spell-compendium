import type { TriState } from "../lib/filterSpells";

const OPTIONS: { value: TriState; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

type Props = { label: string; value: TriState; onChange: (value: TriState) => void };

export function TriToggle({ label, value, onChange }: Props) {
  return (
    <fieldset className="filter-group">
      <legend>{label}</legend>
      <div className="segmented">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
