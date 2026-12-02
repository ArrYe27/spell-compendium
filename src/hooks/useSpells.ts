import { useCallback, useEffect, useState } from "react";
import { getAllSpells, getClassGroups, getCustomSpellIds } from "../data";
import type { ClassGroup } from "../lib/groupClasses";
import type { Spell } from "../types/spell";

type SpellsState = {
  spells: Spell[];
  classGroupConfig: ClassGroup[];
  /** ids of spells made with the in-app form (editable) */
  customIds: ReadonlySet<string>;
  loading: boolean;
  error: string | null;
};

export function useSpells(): SpellsState & { reload: () => void } {
  const [state, setState] = useState<SpellsState>({
    spells: [],
    classGroupConfig: [],
    customIds: new Set(),
    loading: true,
    error: null,
  });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getAllSpells(), getClassGroups(), getCustomSpellIds()])
      .then(([spells, classGroupConfig, customIds]) => {
        if (!cancelled) {
          setState({ spells, classGroupConfig, customIds, loading: false, error: null });
        }
      })
      .catch((err: unknown) => {
        console.error(err);
        if (!cancelled) {
          setState({
            spells: [],
            classGroupConfig: [],
            customIds: new Set(),
            loading: false,
            error: err instanceof Error ? err.message : String(err),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  /** Re-read the spell list, e.g. after a book was added or removed. */
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { ...state, reload };
}
