import { useEffect, useRef } from "react";
import { componentsLabel, levelLabel } from "../lib/format";
import type { Spell } from "../types/spell";
import { FavoriteButton } from "./FavoriteButton";
import { Markdown } from "./Markdown";

type Props = {
  spell: Spell;
  favorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
  /** Present only for spells made with the in-app form. */
  onEdit?: () => void;
  onDelete?: () => void;
};

export function SpellDetail({
  spell,
  favorite,
  onToggleFavorite,
  onClose,
  onEdit,
  onDelete,
}: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("modal-open");
      previouslyFocused?.focus();
    };
  }, [onClose]);

  const subtitle =
    spell.level === 0
      ? `${spell.school} cantrip`
      : `${levelLabel(spell.level)} ${spell.school.toLowerCase()}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="spell-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <h2 id="spell-detail-title">{spell.name}</h2>
            <p className="modal-subtitle">
              {subtitle}
              {spell.ritual && " (ritual)"}
              {spell.tags?.map((tag) => ` (${tag})`)}
            </p>
          </div>
          <div className="modal-actions">
            <FavoriteButton name={spell.name} active={favorite} onToggle={onToggleFavorite} />
            <button
              ref={closeRef}
              type="button"
              className="icon-button"
              aria-label="Close"
              onClick={onClose}
            >
              ✕
            </button>
          </div>
        </header>

        <div className="modal-body">
          <dl className="stat-grid">
            <Stat label="Casting time" value={spell.castingTime} />
            <Stat label="Range" value={spell.range} />
            <Stat label="Duration" value={spell.duration} />
            <Stat label="Components" value={componentsLabel(spell.components)} />
            <Stat label="Concentration" value={spell.concentration ? "Yes" : "No"} />
            <Stat label="Ritual" value={spell.ritual ? "Yes" : "No"} />
            <Stat label="Classes" value={spell.classes.join(", ") || "None"} />
            <Stat label="Source" value={spell.source} />
          </dl>

          <Markdown text={spell.description} />

          {spell.higherLevels && (
            <section className="higher-levels">
              <h3>At Higher Levels</h3>
              <Markdown text={spell.higherLevels} />
            </section>
          )}

          {(onEdit || onDelete) && (
            <div className="detail-actions">
              {onEdit && (
                <button type="button" className="button" onClick={onEdit}>
                  Edit spell
                </button>
              )}
              {onDelete && (
                <button type="button" className="button danger" onClick={onDelete}>
                  Delete spell
                </button>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
