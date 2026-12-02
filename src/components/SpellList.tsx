import { memo } from "react";
import { componentsLabel, levelLabel } from "../lib/format";
import type { Spell } from "../types/spell";
import { FavoriteButton } from "./FavoriteButton";

type Props = {
  spells: Spell[];
  favorites: ReadonlySet<string>;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

export function SpellList({ spells, favorites, onOpen, onToggleFavorite }: Props) {
  if (spells.length === 0) {
    return <p className="empty">No spells match these filters.</p>;
  }
  return (
    <ul className="spell-list">
      {spells.map((spell) => (
        <SpellRow
          key={spell.id}
          spell={spell}
          favorite={favorites.has(spell.id)}
          onOpen={onOpen}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </ul>
  );
}

type RowProps = {
  spell: Spell;
  favorite: boolean;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
};

const SpellRow = memo(function SpellRow({ spell, favorite, onOpen, onToggleFavorite }: RowProps) {
  return (
    <li className="spell-row">
      <FavoriteButton
        name={spell.name}
        active={favorite}
        onToggle={() => onToggleFavorite(spell.id)}
      />
      <button type="button" className="spell-row-main" onClick={() => onOpen(spell.id)}>
        <span className="spell-name">
          {spell.name}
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
        </span>
        <span className="spell-meta">
          {levelLabel(spell.level)} · {spell.school} · {componentsLabel(spell.components, false)}
        </span>
        <span className="spell-source">{spell.source}</span>
      </button>
    </li>
  );
});
