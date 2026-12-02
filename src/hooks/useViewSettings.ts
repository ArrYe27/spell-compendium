import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "auto" | "light" | "dark";

export type ViewSettings = {
  showSource: boolean;
  shortSource: boolean;
  /** "auto" follows the operating system's light/dark setting. */
  theme: ThemeMode;
};

const DEFAULTS: ViewSettings = { showSource: true, shortSource: true, theme: "auto" };
const STORAGE_KEY = "spell-compendium:view";

export function loadViewSettings(): ViewSettings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    const merged = { ...DEFAULTS, ...(typeof saved === "object" && saved !== null ? saved : {}) };
    if (!["auto", "light", "dark"].includes(merged.theme)) merged.theme = "auto";
    return merged;
  } catch {
    return DEFAULTS;
  }
}

/** Sets <html data-mode>, which palettes.css uses to pick the light or dark colours. */
export function applyThemeMode(mode: ThemeMode): void {
  if (mode === "auto") delete document.documentElement.dataset.mode;
  else document.documentElement.dataset.mode = mode;
}

/** How the app looks; remembered in this browser. */
export function useViewSettings() {
  const [view, setView] = useState<ViewSettings>(loadViewSettings);

  useEffect(() => applyThemeMode(view.theme), [view.theme]);

  const updateView = useCallback((patch: Partial<ViewSettings>) => {
    setView((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage unavailable: the setting lasts until the page closes
      }
      return next;
    });
  }, []);

  return { view, updateView };
}
