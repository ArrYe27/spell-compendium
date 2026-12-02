type Option<T> = { value: T; label: string };

type ChipsProps<T> = {
  options: Option<T>[];
  selected: T[];
  onChange: (selected: T[]) => void;
};

/** A row of toggle chips for a multi-select. */
export function Chips<T extends string | number>({ options, selected, onChange }: ChipsProps<T>) {
  const toggle = (value: T) =>
    onChange(
      selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
    );

  return (
    <div className="chips">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="chip"
          aria-pressed={selected.includes(option.value)}
          onClick={() => toggle(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Labelled multi-select. Nothing selected = no restriction. */
export function ChipGroup<T extends string | number>({
  label,
  ...chips
}: ChipsProps<T> & { label: string }) {
  return (
    <fieldset className="filter-group">
      <legend>{label}</legend>
      <Chips {...chips} />
    </fieldset>
  );
}
