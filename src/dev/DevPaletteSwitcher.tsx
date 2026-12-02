import { useState } from "react";
import { PALETTES, applyPalette, savePalette, savedPalette } from "./palettes";

/**
 * Floating palette picker. Only mounted when running `npm run dev`
 * (see main.tsx), so it never appears on the deployed site.
 */
export function DevPaletteSwitcher() {
  const [current, setCurrent] = useState(savedPalette);
  const palette = PALETTES.find((p) => p.id === current) ?? PALETTES[0];

  function choose(id: string) {
    setCurrent(id);
    applyPalette(id);
    savePalette(id);
  }

  return (
    <div className="dev-palette" title="Dev only: not shown on the deployed site">
      <span className="dev-swatches" aria-hidden="true">
        {palette.swatch.map((color) => (
          <span key={color} style={{ background: color }} />
        ))}
      </span>
      <label>
        <span className="visually-hidden">Palette</span>
        <select value={palette.id} onChange={(e) => choose(e.target.value)}>
          {PALETTES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
