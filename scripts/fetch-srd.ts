/**
 * Downloads the 2014 SRD 5.1 spells (CC-BY-4.0) from dnd5eapi.co and converts
 * them to this app's Spell format.
 *
 *   npm run fetch-srd
 *
 * Output: src/data/books/srd.json
 */
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { validateSpell } from "../src/lib/validateSpell";
import type { Spell } from "../src/types/spell";

const API = "https://www.dnd5eapi.co";
const LIST_PATH = "/api/2014/spells"; // 2014 rules (SRD 5.1), not the 2024 SRD 5.2
const SOURCE = "SRD 5.1";
const OUT_FILE = fileURLToPath(new URL("../src/data/books/srd.json", import.meta.url));
const CONCURRENCY = 6;

type ApiRef = { index: string; name: string; url: string };
type ApiSpell = {
  index: string;
  name: string;
  desc: string[];
  higher_level?: string[];
  range: string;
  components: string[];
  material?: string;
  ritual: boolean;
  duration: string;
  concentration: boolean;
  casting_time: string;
  level: number;
  school: ApiRef;
  classes: ApiRef[];
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson<T>(path: string, attempts = 5): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(API + path, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as T;
    } catch (err) {
      if (attempt >= attempts) throw new Error(`GET ${path} failed: ${String(err)}`);
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
}

async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const blockKind = (line: string) =>
  line.startsWith("|") ? "table" : /^[-*] /.test(line) ? "list" : null;

/**
 * The API gives one array item per paragraph, but also one per table row /
 * list item. Keep rows of the same table or list on adjacent lines so they
 * stay a single markdown block.
 */
function joinParagraphs(parts: string[]): string {
  let out = "";
  let prevKind: string | null = null;
  for (const raw of parts) {
    const part = raw.trim();
    if (part === "") continue;
    const kind = blockKind(part);
    if (out !== "") out += kind !== null && kind === prevKind ? "\n" : "\n\n";
    out += part;
    prevKind = kind;
  }
  return out;
}

function toSpell(api: ApiSpell): Spell {
  const has = (c: string) => api.components.includes(c);
  const higher = joinParagraphs(api.higher_level ?? []);
  return {
    id: api.index,
    name: api.name,
    level: api.level,
    school: api.school.name as Spell["school"],
    components: {
      v: has("V"),
      s: has("S"),
      m: has("M") ? (api.material ?? "").trim().replace(/\.$/, "") : null,
    },
    castingTime: api.casting_time,
    range: api.range,
    duration: api.duration,
    concentration: api.concentration,
    ritual: api.ritual,
    classes: api.classes.map((c) => c.name).sort(),
    source: SOURCE,
    description: joinParagraphs(api.desc),
    ...(higher !== "" ? { higherLevels: higher } : {}),
  };
}

async function main() {
  const list = await getJson<{ count: number; results: ApiRef[] }>(LIST_PATH);
  console.log(`Fetching ${list.count} spells from ${API}${LIST_PATH} ...`);

  let done = 0;
  const raw = await mapLimit(list.results, CONCURRENCY, async (ref) => {
    const spell = await getJson<ApiSpell>(ref.url);
    done++;
    if (done % 50 === 0 || done === list.results.length) {
      console.log(`  ${done}/${list.results.length}`);
    }
    return spell;
  });

  const spells: Spell[] = [];
  for (const api of raw) {
    const result = validateSpell(toSpell(api));
    if (result.ok) spells.push(result.spell);
    else console.warn(`Skipping "${api.index}": ${result.errors.join("; ")}`);
  }
  spells.sort((a, b) => a.name.localeCompare(b.name));

  await writeFile(OUT_FILE, JSON.stringify(spells, null, 2) + "\n", "utf8");
  console.log(`Wrote ${spells.length} spells to ${OUT_FILE}`);
  if (spells.length !== raw.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
