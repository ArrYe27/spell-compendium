import { useCallback, useMemo, useState } from "react";
import { BookManager } from "./components/BookManager";
import { FilterPanel } from "./components/FilterPanel";
import { Footer } from "./components/Footer";
import { SpellDetail } from "./components/SpellDetail";
import { SpellList } from "./components/SpellList";
import { useFavorites } from "./hooks/useFavorites";
import { useSpells } from "./hooks/useSpells";
import { useUrlState } from "./hooks/useUrlState";
import {
  DEFAULT_FILTERS,
  countActiveFilters,
  filterSpells,
  sortSpells,
  type SortKey,
} from "./lib/filterSpells";
import { groupClasses } from "./lib/groupClasses";
import { createSpellSearch } from "./lib/searchSpells";

const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

export default function App() {
  const { spells, classGroupConfig, loading, error, reload } = useSpells();
  const { favorites, toggleFavorite } = useFavorites();
  const { filters, spellId, setFilters, setSpellId } = useUrlState();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = useMemo(() => createSpellSearch(spells), [spells]);
  const sources = useMemo(() => unique(spells.map((s) => s.source)), [spells]);
  const classGroups = useMemo(
    () => groupClasses(unique(spells.flatMap((s) => s.classes)), classGroupConfig),
    [spells, classGroupConfig],
  );

  const matched = useMemo(() => search(filters.query), [search, filters.query]);
  const visible = useMemo(
    () => sortSpells(filterSpells(matched, filters, favorites), filters.sort),
    [matched, filters, favorites],
  );

  const selected = useMemo(
    () => (spellId ? (spells.find((s) => s.id === spellId) ?? null) : null),
    [spells, spellId],
  );
  const closeDetail = useCallback(() => setSpellId(null), [setSpellId]);

  const activeCount = countActiveFilters(filters);
  const canReset = activeCount > 0 || filters.query !== "";

  return (
    <div className="app">
      <header className="site-header">
        <h1>Spell Compendium</h1>
        <input
          type="search"
          className="search"
          placeholder="Search name or description…"
          aria-label="Search spells by name or description"
          value={filters.query}
          onChange={(e) => setFilters({ query: e.target.value })}
        />
      </header>

      <div className="layout">
        <aside className={filtersOpen ? "sidebar open" : "sidebar"} aria-label="Filters">
          <FilterPanel
            filters={filters}
            sources={sources}
            classGroups={classGroups}
            onChange={setFilters}
          />
          <BookManager onChange={reload} />
        </aside>

        <main className="results">
          <div className="toolbar">
            <button
              type="button"
              className="button filters-toggle"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((open) => !open)}
            >
              Filters{activeCount > 0 ? ` (${activeCount})` : ""}
            </button>
            <p className="count" aria-live="polite">
              {loading ? "Loading spells…" : `${visible.length} of ${spells.length} spells`}
            </p>
            {canReset && (
              <button
                type="button"
                className="button link"
                onClick={() => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort })}
              >
                Clear all
              </button>
            )}
            <label className="sort">
              Sort by
              <select
                value={filters.sort}
                onChange={(e) => setFilters({ sort: e.target.value as SortKey })}
              >
                <option value="name">Name</option>
                <option value="level">Level</option>
              </select>
            </label>
          </div>

          {error ? (
            <p className="error" role="alert">
              Could not load spells: {error}
            </p>
          ) : (
            !loading && (
              <SpellList
                spells={visible}
                favorites={favorites}
                onOpen={setSpellId}
                onToggleFavorite={toggleFavorite}
              />
            )
          )}
        </main>
      </div>

      <Footer />

      {selected && (
        <SpellDetail
          spell={selected}
          favorite={favorites.has(selected.id)}
          onToggleFavorite={() => toggleFavorite(selected.id)}
          onClose={closeDetail}
        />
      )}
    </div>
  );
}
