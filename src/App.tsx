import { useCallback, useMemo, useState } from "react";
import { BookManager } from "./components/BookManager";
import { FilterPanel } from "./components/FilterPanel";
import { LevelTabs } from "./components/LevelTabs";
import { Footer } from "./components/Footer";
import { SpellDetail } from "./components/SpellDetail";
import { SpellForm } from "./components/SpellForm";
import { deleteCustomSpell, saveCustomSpell } from "./data";
import { SpellList } from "./components/SpellList";
import { ViewMenu } from "./components/ViewMenu";
import { useViewSettings } from "./hooks/useViewSettings";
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
import type { Spell } from "./types/spell";

const unique = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

export default function App() {
  const { spells, classGroupConfig, customIds, loading, error, reload } = useSpells();
  const { favorites, toggleFavorite } = useFavorites();
  const { filters, spellId, setFilters, setSpellId } = useUrlState();
  const { view, updateView } = useViewSettings();
  const [filtersOpen, setFiltersOpen] = useState(false);
  // "new" = blank form, a Spell = editing that spell, null = form closed
  const [editing, setEditing] = useState<Spell | "new" | null>(null);

  const search = useMemo(() => createSpellSearch(spells), [spells]);
  const sources = useMemo(() => unique(spells.map((s) => s.source)), [spells]);
  const classGroups = useMemo(
    () => groupClasses(unique(spells.flatMap((s) => s.classes)), classGroupConfig),
    [spells, classGroupConfig],
  );

  const matched = useMemo(() => search(filters.query), [search, filters.query]);
  // Everything that matches the filters except the level: feeds the tab counts.
  const anyLevel = useMemo(
    () => filterSpells(matched, { ...filters, levels: [] }, favorites),
    [matched, filters, favorites],
  );
  const levelCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const s of anyLevel) counts.set(s.level, (counts.get(s.level) ?? 0) + 1);
    return counts;
  }, [anyLevel]);
  const visible = useMemo(
    () => sortSpells(filterSpells(anyLevel, filters, favorites), filters.sort),
    [anyLevel, filters, favorites],
  );

  const selected = useMemo(
    () => (spellId ? (spells.find((s) => s.id === spellId) ?? null) : null),
    [spells, spellId],
  );
  const closeDetail = useCallback(() => setSpellId(null), [setSpellId]);

  // Previous / next spell in the list as currently filtered and sorted.
  const selectedIndex = selected ? visible.findIndex((s) => s.id === selected.id) : -1;
  const prevId = selectedIndex > 0 ? visible[selectedIndex - 1].id : null;
  const nextId =
    selectedIndex >= 0 && selectedIndex < visible.length - 1 ? visible[selectedIndex + 1].id : null;
  const goPrev = useCallback(() => prevId && setSpellId(prevId), [prevId, setSpellId]);
  const goNext = useCallback(() => nextId && setSpellId(nextId), [nextId, setSpellId]);
  const closeForm = useCallback(() => setEditing(null), []);

  const existingIds = useMemo(() => new Set(spells.map((s) => s.id)), [spells]);
  const hasClassless = useMemo(() => spells.some((s) => s.classes.length === 0), [spells]);
  const classOptions = useMemo(() => classGroups.flatMap((g) => g.classes), [classGroups]);

  async function handleSave(spell: Spell, replaceId?: string) {
    await saveCustomSpell(spell, replaceId); // throws with a readable message if it can't be saved
    reload();
    setEditing(null);
    setSpellId(spell.id);
  }

  async function handleDelete(spell: Spell) {
    if (!window.confirm(`Delete "${spell.name}"? This can't be undone.`)) return;
    await deleteCustomSpell(spell.id);
    setSpellId(null);
    reload();
  }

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
            hasClassless={hasClassless}
            onChange={setFilters}
          />
          <BookManager onChange={reload} refreshKey={spells} />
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
            <button type="button" className="button" onClick={() => setEditing("new")}>
              + Add spell
            </button>
            <ViewMenu view={view} onChange={updateView} />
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

          {!error && !loading && (
            <LevelTabs
              selected={filters.levels}
              counts={levelCounts}
              total={anyLevel.length}
              onSelect={(levels) => setFilters({ levels })}
            />
          )}

          {error ? (
            <p className="error" role="alert">
              Could not load spells: {error}
            </p>
          ) : (
            !loading && (
              <SpellList
                spells={visible}
                favorites={favorites}
                showLevel={filters.levels.length !== 1}
                view={view}
                onOpen={setSpellId}
                onToggleFavorite={toggleFavorite}
              />
            )
          )}
        </main>
      </div>

      <Footer />

      {selected && editing === null && (
        <SpellDetail
          spell={selected}
          favorite={favorites.has(selected.id)}
          onToggleFavorite={() => toggleFavorite(selected.id)}
          onClose={closeDetail}
          onEdit={customIds.has(selected.id) ? () => setEditing(selected) : undefined}
          onDelete={customIds.has(selected.id) ? () => void handleDelete(selected) : undefined}
          onPrev={prevId ? goPrev : undefined}
          onNext={nextId ? goNext : undefined}
          position={selectedIndex >= 0 ? `${selectedIndex + 1} of ${visible.length}` : undefined}
        />
      )}

      {editing !== null && (
        <SpellForm
          initial={editing === "new" ? null : editing}
          classOptions={classOptions}
          existingIds={existingIds}
          onSave={handleSave}
          onClose={closeForm}
        />
      )}
    </div>
  );
}
