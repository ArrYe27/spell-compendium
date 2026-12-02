import type { ReactNode } from "react";

/**
 * Small, safe markdown renderer for spell text. Supports paragraphs,
 * headings, bullet lists, pipe tables, **bold** and *italic*. Everything is
 * rendered as React nodes, so no raw HTML is ever injected.
 */
export function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return <div className="markdown">{blocks.map(renderBlock)}</div>;
}

function renderInline(text: string): ReactNode[] {
  return text
    .split(/(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g)
    .map((part, i) => {
      if (/^\*\*\*.+\*\*\*$/.test(part)) {
        return (
          <strong key={i}>
            <em>{part.slice(3, -3)}</em>
          </strong>
        );
      }
      if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
      if (/^\*.+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
      return part;
    });
}

const splitRow = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());

const isSeparatorRow = (line: string) => /^\|?[\s:|-]+\|?$/.test(line) && line.includes("-");

function renderBlock(block: string, key: number): ReactNode {
  const lines = block
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return null;

  if (lines.every((l) => l.startsWith("|"))) {
    const rows = lines.filter((l) => !isSeparatorRow(l)).map(splitRow);
    const hasHeader = lines.length > 1 && isSeparatorRow(lines[1]);
    const [head, ...body] = hasHeader ? rows : [null, ...rows];
    return (
      <div className="table-wrap" key={key}>
        <table>
          {head && (
            <thead>
              <tr>
                {head.map((cell, i) => (
                  <th key={i}>{renderInline(cell)}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {body.map((row, r) => (
              <tr key={r}>
                {row!.map((cell, i) => (
                  <td key={i}>{renderInline(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (lines.every((l) => /^[-*] /.test(l))) {
    return (
      <ul key={key}>
        {lines.map((l, i) => (
          <li key={i}>{renderInline(l.slice(2))}</li>
        ))}
      </ul>
    );
  }

  const heading = lines.length === 1 ? /^#{1,6}\s+(.*)$/.exec(lines[0]) : null;
  if (heading) return <h4 key={key}>{renderInline(heading[1])}</h4>;

  return <p key={key}>{renderInline(lines.join(" "))}</p>;
}
