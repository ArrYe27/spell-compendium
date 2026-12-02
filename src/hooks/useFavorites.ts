import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "spell-compendium:favorites";

function load(): Set<string> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return new Set(Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : []);
  } catch {
    return new Set();
  }
}

/** Favorite spell ids, persisted in localStorage and synced across tabs. */
export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(load);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setFavorites(load());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // storage full or unavailable: keep the in-memory state
      }
      return next;
    });
  }, []);

  return { favorites, toggleFavorite };
}
