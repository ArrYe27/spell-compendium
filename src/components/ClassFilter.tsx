import { useState } from "react";
import { NO_CLASS } from "../lib/filterSpells";
import type { ClassGroup } from "../lib/groupClasses";
import { Chips } from "./ChipGroup";

type Props = {
  groups: ClassGroup[];
  selected: string[];
  onChange: (selected: string[]) => void;
  /** Offer a "No class listed" option (when some spells have no class). */
  showNoClass: boolean;
};

/**
 * Class multi-select, split into one collapsible section per book so the
 * list stays short as more books add classes. The first group starts open;
 * a group with something selected opens too, until the user toggles it.
 */
export function ClassFilter({ groups, selected, onChange, showNoClass }: Props) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  return (
    <fieldset className="filter-group">
      <legend>Class</legend>
      <div className="class-groups">
        {groups.map((group, index) => {
          const count = group.classes.filter((c) => selected.includes(c)).length;
          const open = toggled[group.name] ?? (index === 0 || count > 0);
          return (
            <div key={group.name}>
              <button
                type="button"
                className="group-toggle"
                aria-expanded={open}
                onClick={() => setToggled((prev) => ({ ...prev, [group.name]: !open }))}
              >
                <span className="chevron" aria-hidden="true">
                  ▸
                </span>
                <span className="group-name">{group.name}</span>
                {count > 0 && <span className="group-count">{count}</span>}
              </button>
              {open && (
                <Chips
                  options={group.classes.map((c) => ({ value: c, label: c }))}
                  selected={selected}
                  onChange={onChange}
                />
              )}
            </div>
          );
        })}
      </div>
      {(showNoClass || selected.includes(NO_CLASS)) && (
        <div className="no-class-option">
          <Chips
            options={[{ value: NO_CLASS, label: "No class listed" }]}
            selected={selected}
            onChange={onChange}
          />
        </div>
      )}
    </fieldset>
  );
}
