import { useEffect, useRef, useState, type FormEvent } from "react";
import { MY_SPELLS_SOURCE } from "../data";
import { makeSpellId } from "../data/userBooks";
import { levelLabel } from "../lib/format";
import { LEVELS, SCHOOLS, type School, type Spell } from "../types/spell";
import { Chips } from "./ChipGroup";

type Props = {
  /** The spell being edited, or null for a new one. */
  initial: Spell | null;
  /** Known class names, offered as quick picks. */
  classOptions: string[];
  /** Every id already in use, so a new spell gets a unique one. */
  existingIds: ReadonlySet<string>;
  /** Rejects with a readable message if the spell can't be saved. */
  onSave: (spell: Spell, replaceId?: string) => Promise<void>;
  onClose: () => void;
};

type Draft = {
  name: string;
  level: number;
  school: School;
  castingTime: string;
  range: string;
  duration: string;
  v: boolean;
  s: boolean;
  material: string;
  concentration: boolean;
  ritual: boolean;
  classes: string[];
  otherClasses: string;
  source: string;
  description: string;
  higherLevels: string;
};

function toDraft(spell: Spell | null, classOptions: string[]): Draft {
  if (!spell) {
    return {
      name: "",
      level: 1,
      school: "Evocation",
      castingTime: "1 action",
      range: "",
      duration: "Instantaneous",
      v: true,
      s: true,
      material: "",
      concentration: false,
      ritual: false,
      classes: [],
      otherClasses: "",
      source: MY_SPELLS_SOURCE,
      description: "",
      higherLevels: "",
    };
  }
  return {
    name: spell.name,
    level: spell.level,
    school: spell.school,
    castingTime: spell.castingTime,
    range: spell.range,
    duration: spell.duration,
    v: spell.components.v,
    s: spell.components.s,
    material: spell.components.m ?? "",
    concentration: spell.concentration,
    ritual: spell.ritual,
    classes: spell.classes.filter((c) => classOptions.includes(c)),
    otherClasses: spell.classes.filter((c) => !classOptions.includes(c)).join(", "),
    source: spell.source,
    description: spell.description,
    higherLevels: spell.higherLevels ?? "",
  };
}

function toSpell(draft: Draft, initial: Spell | null, existingIds: ReadonlySet<string>): Spell {
  const extra = draft.otherClasses
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);
  const higherLevels = draft.higherLevels.trim();
  return {
    id: initial?.id ?? makeSpellId(draft.name, existingIds),
    name: draft.name.trim(),
    level: draft.level,
    school: draft.school,
    components: { v: draft.v, s: draft.s, m: draft.material.trim() || null },
    castingTime: draft.castingTime.trim(),
    range: draft.range.trim(),
    duration: draft.duration.trim(),
    concentration: draft.concentration,
    ritual: draft.ritual,
    classes: [...new Set([...draft.classes, ...extra])].sort((a, b) => a.localeCompare(b)),
    source: draft.source.trim(),
    ...(initial?.tags ? { tags: initial.tags } : {}),
    description: draft.description.trim(),
    ...(higherLevels ? { higherLevels } : {}),
  };
}

export function SpellForm({ initial, classOptions, existingIds, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial, classOptions));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("modal-open");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("modal-open");
    };
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave(toSpell(draft, initial, existingIds), initial?.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSaving(false);
    }
  }

  const text = (key: "name" | "castingTime" | "range" | "duration" | "source" | "material" | "otherClasses") => ({
    type: "text" as const,
    value: draft[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
  });

  return (
    // No close-on-backdrop-click here: a stray click shouldn't discard a half-written spell.
    <div className="modal-backdrop">
      <form
        className="modal spell-form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="spell-form-title"
        onSubmit={(e) => void handleSubmit(e)}
      >
        <header className="modal-header">
          <h2 id="spell-form-title">{initial ? "Edit spell" : "Add a spell"}</h2>
          <button type="button" className="icon-button" aria-label="Close" onClick={onClose}>
            ✕
          </button>
        </header>

        <div className="modal-body">
          <div className="form-grid">
            <label className="field">
              Name
              <input ref={nameRef} required {...text("name")} />
            </label>
            <label className="field">
              Level
              <select value={draft.level} onChange={(e) => set("level", Number(e.target.value))}>
                {LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {levelLabel(level)}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              School
              <select value={draft.school} onChange={(e) => set("school", e.target.value as School)}>
                {SCHOOLS.map((school) => (
                  <option key={school}>{school}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Casting time
              <input required placeholder="1 action" {...text("castingTime")} />
            </label>
            <label className="field">
              Range
              <input required placeholder="60 feet" {...text("range")} />
            </label>
            <label className="field">
              Duration
              <input required placeholder="Concentration, up to 1 minute" {...text("duration")} />
            </label>
          </div>

          <div className="checks">
            <label>
              <input type="checkbox" checked={draft.v} onChange={(e) => set("v", e.target.checked)} />
              Verbal
            </label>
            <label>
              <input type="checkbox" checked={draft.s} onChange={(e) => set("s", e.target.checked)} />
              Somatic
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.concentration}
                onChange={(e) => set("concentration", e.target.checked)}
              />
              Concentration
            </label>
            <label>
              <input
                type="checkbox"
                checked={draft.ritual}
                onChange={(e) => set("ritual", e.target.checked)}
              />
              Ritual
            </label>
          </div>

          <label className="field">
            Material component
            <input placeholder="Leave empty if the spell has none" {...text("material")} />
          </label>

          <div className="field">
            Classes
            <Chips
              options={classOptions.map((c) => ({ value: c, label: c }))}
              selected={draft.classes}
              onChange={(classes) => set("classes", classes)}
            />
          </div>
          <label className="field">
            Other classes
            <input placeholder="Comma-separated, e.g. Alchemist, Psion" {...text("otherClasses")} />
          </label>

          <label className="field">
            Description
            <textarea
              required
              rows={7}
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
            />
            <span className="hint">
              Leave a blank line between paragraphs. **bold**, *italic* and "- " lists work.
            </span>
          </label>
          <label className="field">
            At higher levels
            <textarea
              rows={3}
              placeholder="Optional"
              value={draft.higherLevels}
              onChange={(e) => set("higherLevels", e.target.value)}
            />
          </label>
          <label className="field">
            Source (book name)
            <input required {...text("source")} />
          </label>
        </div>

        <footer className="form-footer">
          {error && (
            <p className="notice error" role="alert">
              {error}
            </p>
          )}
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button primary" disabled={saving}>
            {initial ? "Save changes" : "Add spell"}
          </button>
        </footer>
      </form>
    </div>
  );
}
