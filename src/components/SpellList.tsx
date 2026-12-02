import { memo } from "react";
import { componentsLabel, levelShort, shortCastingTime, shortSourceName } from "../lib/format";
import type { ViewSettings } from "../hooks/useViewSettings";
import type { Spell } from "../types/spell";
import { FavoriteButton } from "./FavoriteButton";

type Props = {
  spells: Spell[];
  favorites: ReadonlySet<string>;
  /** Show the Level column (useful on the "All" tab, redundant on a single level). */
  showLevel: boolean;
  view: ViewSettings;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

/** The spell results as a table: one row per spell, click a row to open it. */
export function SpellList({ spells, favorites, showLevel, view, onOpen, onToggleFavorite }: Props) {
  if (spells.length === 0) {
    return <p className="empty">No spells match these filters.</p>;
  }
  return (
    <div className="table-scroll">
      <table className="spell-table">
        <thead>
          <tr>
            <th className="col-star">
              <span className="visually-hidden">Favorite</span>
            </th>
            <th>Spell Name</th>
            {showLevel && (
              <th className="col-level" title="Level (C = cantrip)">
                Lvl
              </th>
            )}
            <th>School</th>
            <th className="col-cast">Casting Time</th>
            <th className="col-range">Range</th>
            <th className="col-duration">Duration</th>
            <th className="col-comp">Components</th>
            {view.showSource && <th className="col-source">Source</th>}
          </tr>
        </thead>
        <tbody>
          {spells.map((spell) => (
            <SpellRow
              key={spell.id}
              spell={spell}
              favorite={favorites.has(spell.id)}
              showLevel={showLevel}
              view={view}
              onOpen={onOpen}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

type RowProps = {
  spell: Spell;
  favorite: boolean;
  showLevel: boolean;
  view: ViewSettings;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

const SpellRow = memo(function SpellRow({
  spell,
  favorite,
  showLevel,
  view,
  onOpen,
  onToggleFavorite,
}: RowProps) {
  const castShort = shortCastingTime(spell.castingTime);
  return (
    // The whole row opens the spell; the name is also a real button for keyboard users.
    <tr className="spell-row" onClick={() => onOpen(spell.id)}>
      <td className="col-star" onClick={(e) => e.stopPropagation()}>
        <FavoriteButton
          name={spell.name}
          active={favorite}
          onToggle={() => onToggleFavorite(spell.id)}
        />
      </td>
      <td className="col-name">
        <button type="button" className="spell-link" onClick={() => onOpen(spell.id)}>
          {spell.name}
        </button>
        {spell.concentration && (
          <span className="badge" title="Concentration">
            C
          </span>
        )}
        {spell.ritual && (
          <span className="badge" title="Ritual">
            R
          </span>
        )}
      </td>
      {showLevel && <td className="col-level">{levelShort(spell.level)}</td>}
      <td className="col-school">{spell.school}</td>
      <td className="col-cast" title={castShort !== spell.castingTime ? spell.castingTime : undefined}>
        {castShort}
      </td>
      <td className="col-range">{spell.range}</td>
      <td className="col-duration">{spell.duration}</td>
      <td className="col-comp">{componentsLabel(spell.components, false)}</td>
      {view.showSource && (
        <td className="col-source" title={view.shortSource ? spell.source : undefined}>
          {view.shortSource ? shortSourceName(spell.source) : spell.source}
        </td>
      )}
    </tr>
  );
});
