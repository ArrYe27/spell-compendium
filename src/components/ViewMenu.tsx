import { useEffect, useRef } from "react";
import type { ThemeMode, ViewSettings } from "../hooks/useViewSettings";

const THEMES: { value: ThemeMode; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

type Props = { view: ViewSettings; onChange: (patch: Partial<ViewSettings>) => void };

/** Small dropdown with table display options. */
export function ViewMenu({ view, onChange }: Props) {
  const ref = useRef<HTMLDetailsElement>(null);

  // close when clicking anywhere else
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false;
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  return (
    <details className="view-menu" ref={ref}>
      <summary className="button">View</summary>
      <div className="view-menu-panel">
        <div className="view-menu-row">
          <span>Theme</span>
          <div className="segmented" role="group" aria-label="Theme">
            {THEMES.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-pressed={view.theme === t.value}
                title={t.value === "auto" ? "Follow your device's setting" : undefined}
                onClick={() => onChange({ theme: t.value })}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <label>
          <input
            type="checkbox"
            checked={view.showSource}
            onChange={(e) => onChange({ showSource: e.target.checked })}
          />
          Show source column
        </label>
        <label>
          <input
            type="checkbox"
            checked={view.shortSource}
            disabled={!view.showSource}
            onChange={(e) => onChange({ shortSource: e.target.checked })}
          />
          Abbreviate source names
        </label>
      </div>
    </details>
  );
}
