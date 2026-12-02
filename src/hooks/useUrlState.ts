import { useCallback, useEffect, useState } from "react";
import type { SpellFilters } from "../lib/filterSpells";
import { parseUrlState, serializeUrlState, type UrlState } from "../lib/urlState";

/** Filter state + open spell, mirrored into the URL query string. */
export function useUrlState() {
  const [state, setState] = useState<UrlState>(() => parseUrlState(window.location.search));

  // Keep the URL in sync without adding a history entry per keystroke.
  useEffect(() => {
    const qs = serializeUrlState(state);
    const url = window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash;
    if (url !== window.location.pathname + window.location.search + window.location.hash) {
      window.history.replaceState(null, "", url);
    }
  }, [state]);

  useEffect(() => {
    const onPop = () => setState(parseUrlState(window.location.search));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const setFilters = useCallback((patch: Partial<SpellFilters>) => {
    setState((prev) => ({ ...prev, filters: { ...prev.filters, ...patch } }));
  }, []);

  const setSpellId = useCallback((spellId: string | null) => {
    setState((prev) => ({ ...prev, spellId }));
  }, []);

  return { filters: state.filters, spellId: state.spellId, setFilters, setSpellId };
}
