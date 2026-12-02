import { useState, type ReactNode } from "react";

type Props = {
  /** Used to remember open/closed between visits. */
  id: string;
  label: string;
  /** Shown as a small badge, e.g. how many items are selected. Hidden when 0. */
  count?: number;
  defaultOpen?: boolean;
  className?: string;
  children: ReactNode;
};

const storageKey = (id: string) => `spell-compendium:open:${id}`;

function readOpen(id: string, fallback: boolean): boolean {
  try {
    const value = localStorage.getItem(storageKey(id));
    return value === null ? fallback : value === "1";
  } catch {
    return fallback;
  }
}

/** A filter section whose heading toggles its contents. */
export function Collapsible({ id, label, count = 0, defaultOpen = false, className, children }: Props) {
  const [open, setOpen] = useState(() => readOpen(id, defaultOpen));

  const toggle = () =>
    setOpen((prev) => {
      try {
        localStorage.setItem(storageKey(id), prev ? "0" : "1");
      } catch {
        // storage unavailable: just don't remember it
      }
      return !prev;
    });

  return (
    <section className={["filter-group", "collapsible", className].filter(Boolean).join(" ")}>
      <h2 className="collapsible-heading">
        <button type="button" className="group-toggle" aria-expanded={open} onClick={toggle}>
          <span className="chevron" aria-hidden="true">
            ▸
          </span>
          <span className="group-name">{label}</span>
          {count > 0 && <span className="group-count">{count}</span>}
        </button>
      </h2>
      {open && <div className="collapsible-body">{children}</div>}
    </section>
  );
}
