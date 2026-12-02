import { useEffect, useRef, useState } from "react";
import {
  addUserBook,
  getExampleBookJson,
  getUserBookJson,
  listUserBooks,
  removeUserBook,
  type UserBookInfo,
} from "../data";
import { Collapsible } from "./Collapsible";

type Notice = { kind: "ok" | "error"; text: string };

const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/** Lets a visitor load their own book files. Books stay in this browser only. */
type Props = { onChange: () => void; refreshKey: unknown };

export function BookManager({ onChange, refreshKey }: Props) {
  const [books, setBooks] = useState<UserBookInfo[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const refresh = () => listUserBooks().then(setBooks);
  // refreshKey changes whenever the spell list does (e.g. a spell was added with the form)
  useEffect(() => {
    void refresh();
  }, [refreshKey]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    const next: Notice[] = [];
    for (const file of Array.from(files)) {
      try {
        const result = await addUserBook(file.name, await file.text());
        const skipped =
          result.warnings.length > 0
            ? ` ${plural(result.warnings.length, "entry", "entries")} skipped: ${result.warnings[0]}`
            : "";
        next.push({
          kind: result.warnings.length > 0 ? "error" : "ok",
          text: `${file.name}: added ${plural(result.spellCount, "spell")}.${skipped}`,
        });
      } catch (err) {
        next.push({
          kind: "error",
          text: `${file.name}: ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    }
    if (inputRef.current) inputRef.current.value = ""; // allow re-selecting the same file
    setNotices(next);
    await refresh();
    onChange();
  }

  async function handleRemove(name: string) {
    await removeUserBook(name);
    setNotices([{ kind: "ok", text: `${name} removed.` }]);
    await refresh();
    onChange();
  }

  function download(filename: string, json: string | null) {
    if (json === null) return;
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Collapsible id="your-books" label="Your books" count={books.length} className="book-manager">
      <p className="hint">
        Spells you add and book files you load are saved in this browser only and are never
        uploaded. Export a book to back it up or share it.
      </p>

      {books.length > 0 && (
        <ul className="book-list">
          {books.map((book) => (
            <li key={book.name}>
              <span className="book-name">
                {book.name}
                <span className="book-count">
                  {book.active ? plural(book.spellCount, "spell") : "not loaded: clashes with another book"}
                </span>
              </span>
              <button
                type="button"
                className="icon-button small"
                aria-label={`Export ${book.name}`}
                title="Export as a file"
                onClick={() => download(book.name, getUserBookJson(book.name))}
              >
                ↓
              </button>
              <button
                type="button"
                className="icon-button small"
                aria-label={`Remove ${book.name}`}
                title="Remove"
                onClick={() => void handleRemove(book.name)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="book-actions">
        <label className="button file-button">
          Load book file…
          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            multiple
            onChange={(e) => void handleFiles(e.target.files)}
          />
        </label>
        <button type="button" className="button link" onClick={() => download("example-book.json", getExampleBookJson())}>
          Example file
        </button>
      </div>

      <div aria-live="polite">
        {notices.map((notice, i) => (
          <p key={i} className={`notice ${notice.kind}`}>
            {notice.text}
          </p>
        ))}
      </div>
    </Collapsible>
  );
}
