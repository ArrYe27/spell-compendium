// Generates src/palettes.css (and the dev switcher's list) from one table,
// after checking every palette's text contrast.  Run: node scripts/gen-palettes.cjs
const fs = require("fs");

// Neutral backgrounds (like Crimson) + one strong accent per palette.
const P = [
  { id: "crimson", name: "Crimson", swatch: ["#8c2f24", "#e08a7c", "#c98a0c", "#22201c"],
    light: { bg: "#f7f5f0", surface: "#f3f3f1", text: "#22201c", muted: "#6b665d", border: "#ddd8cd", accent: "#8c2f24", "accent-contrast": "#ffffff", "accent-soft": "#f4e4e1", star: "#b8800b", scrollbar: "#cfc9bc" },
    dark: { bg: "#17161a", surface: "#212026", text: "#ebe8e1", muted: "#a39e95", border: "#37353d", accent: "#e08a7c", "accent-contrast": "#1b1210", "accent-soft": "#3a2623", star: "#f0b93a", scrollbar: "#3f3d46" } },
  { id: "navy-sky", name: "Navy Sky", swatch: ["#01060f", "#072d59", "#6ec6ff", "#dbf2fc"],
    light: { bg: "#dbf2fc", "bg-end": "#8ac6e8", surface: "#f3f3f1", text: "#072d59", muted: "#2d4a69", border: "#b0d6ea", accent: "#08488a", "accent-contrast": "#ffffff", "accent-soft": "#dceefc", star: "#08488a", scrollbar: "#9ccbe6" },
    dark: { bg: "#072d59", "bg-end": "#01060f", surface: "#031530", text: "#dbf2fc", muted: "#9fbfdc", border: "#1c4677", accent: "#6ec6ff", "accent-contrast": "#04182f", "accent-soft": "#0f3a66", star: "#6ec6ff", scrollbar: "#1f4a7a" } },
  { id: "molten-gold", name: "Molten Gold", swatch: ["#a77e01", "#d59716", "#eba31f", "#8e5203"],
    light: { bg: "#f6f5f2", surface: "#f3f3f1", text: "#1f1d1a", muted: "#66625b", border: "#dcd8d0", accent: "#8e5203", "accent-contrast": "#ffffff", "accent-soft": "#f7ecd6", star: "#b8780c", scrollbar: "#d2cdc3" },
    dark: { bg: "#161514", surface: "#201f1d", text: "#eeebe4", muted: "#a6a196", border: "#36332e", accent: "#eba31f", "accent-contrast": "#1f1503", "accent-soft": "#3a2c12", star: "#eba31f", scrollbar: "#45413a" } },
  { id: "arcane-violet", name: "Arcane Violet", swatch: ["#6a2fa0", "#c79bff", "#e8b84a", "#1c1a21"],
    light: { bg: "#f6f5f7", surface: "#f3f3f1", text: "#1c1a21", muted: "#625e6b", border: "#dbd8e0", accent: "#6a2fa0", "accent-contrast": "#ffffff", "accent-soft": "#efe6f8", star: "#a87a08", scrollbar: "#cfcbd6" },
    dark: { bg: "#161519", surface: "#201f25", text: "#ece9f1", muted: "#a39fac", border: "#36343d", accent: "#c79bff", "accent-contrast": "#1c1030", "accent-soft": "#322548", star: "#e8b84a", scrollbar: "#45424e" } },
  { id: "verdant-grove", name: "Verdant Grove", swatch: ["#23703a", "#6fdc8c", "#e0b84a", "#1a1e1a"],
    light: { bg: "#f4f6f3", surface: "#f3f3f1", text: "#1a1e1a", muted: "#5f665f", border: "#d8ddd6", accent: "#23703a", "accent-contrast": "#ffffff", "accent-soft": "#e0f0e2", star: "#a77a0a", scrollbar: "#c9d0c6" },
    dark: { bg: "#141615", surface: "#1e2120", text: "#e8ece8", muted: "#9fa69f", border: "#333835", accent: "#6fdc8c", "accent-contrast": "#0c2413", "accent-soft": "#1d3a26", star: "#e0b84a", scrollbar: "#414843" } },
  { id: "frost-sapphire", name: "Frost Sapphire", swatch: ["#1a5fae", "#6cb6ff", "#e8bd55", "#181c22"],
    light: { bg: "#f3f5f8", surface: "#f3f3f1", text: "#181c22", muted: "#5c6470", border: "#d6dbe2", accent: "#1a5fae", "accent-contrast": "#ffffff", "accent-soft": "#e1ecf9", star: "#a97a0e", scrollbar: "#c6ccd6" },
    dark: { bg: "#141619", surface: "#1e2125", text: "#e7ebf0", muted: "#9ea5b0", border: "#33373e", accent: "#6cb6ff", "accent-contrast": "#0a1f36", "accent-soft": "#1a3150", star: "#e8bd55", scrollbar: "#41464f" } },
  { id: "warm-book", name: "Warm Book Vibes", swatch: ["#772d12", "#b8622f", "#eba87b", "#2a150f"],
    light: { bg: "#f7f4f1", surface: "#f3f3f1", text: "#221a17", muted: "#6a5f59", border: "#ddd5cf", accent: "#772d12", "accent-contrast": "#ffffff", "accent-soft": "#f3ddc9", star: "#b05a28", scrollbar: "#d4cbc4" },
    dark: { bg: "#171514", surface: "#211e1c", text: "#eee8e3", muted: "#a69d96", border: "#38322f", accent: "#eba87b", "accent-contrast": "#2a150f", "accent-soft": "#3d2619", star: "#d9824c", scrollbar: "#48403c" } },
];

function mixWithWhite(hex, amount) {
  const ch = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return "#" + ch.map((v) => Math.round(v + (255 - v) * amount).toString(16).padStart(2, "0")).join("");
}

for (const p of P) for (const mode of ["light", "dark"]) {
  const c = p[mode];
  if (!c["bg-end"]) {
    // Gentle gradient: the bottom keeps the palette's background colour,
    // the top is mixed slightly towards white so it reads a little lighter.
    const { bg, ...rest } = c;
    p[mode] = { bg: mixWithWhite(bg, mode === "dark" ? 0.07 : 0.5), "bg-end": bg, ...rest };
  }
}

// ---- contrast check ----
const L = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const x = L(a), y = L(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const fails = [];
const report = [];
for (const p of P) for (const mode of ["light", "dark"]) {
  const c = p[mode];
  const checks = [["text", "bg", 4.5], ["text", "bg-end", 4.5], ["muted", "bg-end", 4.5], ["accent", "bg-end", 4.5], ["text", "surface", 4.5], ["muted", "surface", 4.5], ["accent", "surface", 4.5], ["accent", "bg", 4.5], ["accent-contrast", "accent", 4.5], ["accent", "accent-soft", 4.5], ["text", "accent-soft", 4.5], ["star", "surface", 3]];
  for (const [f, b, min] of checks) { const r = cr(c[f], c[b]); if (r < min) fails.push(`${p.id} ${mode}: ${f} on ${b} = ${r.toFixed(2)}`); }
  report.push(`${p.name.padEnd(16)} ${mode.padEnd(5)} accent on surface ${cr(c.accent, c.surface).toFixed(1)}:1`);
}
if (fails.length) { console.log("CONTRAST FAILS:\n" + fails.join("\n")); process.exit(1); }
console.log(report.join("\n"));

// ---- CSS ----
const vars = (c, indent) => Object.entries(c).map(([k, v]) => `${indent}--${k}: ${v};`).join("\n");
const [def, ...rest] = P;
const sel = (id, prefix) => (id === def.id ? prefix : `${prefix}[data-palette="${id}"]`);
let css = `/*
 * Colour palettes. GENERATED by scripts/gen-palettes.cjs: edit the table there
 * and re-run it rather than editing this file.
 *
 * <html data-palette="...">  picks a palette (none = ${def.name}, the default).
 * <html data-mode="light|dark"> forces a mode; without it the OS setting decides.
 */

/* ---- light (default) ---- */
`;
for (const p of P) css += `\n${sel(p.id, ":root")} {\n${vars(p.light, "  ")}\n}\n`;
css += `\n/* ---- dark: forced with data-mode="dark" ---- */\n`;
for (const p of P) css += `\n${sel(p.id, ':root[data-mode="dark"]')} {\n${vars(p.dark, "  ")}\n}\n`;
css += `\n/* ---- dark: following the OS, unless light is forced ---- */\n@media (prefers-color-scheme: dark) {`;
for (const p of P) css += `\n  ${sel(p.id, ':root:not([data-mode="light"])')} {\n${vars(p.dark, "    ")}\n  }\n`;
css += `}

/* native controls (scrollbars, form fields) follow the chosen mode */
:root[data-mode="light"] {
  color-scheme: light;
}

:root[data-mode="dark"] {
  color-scheme: dark;
}
`;
fs.writeFileSync("src/palettes.css", css);


// ---- palette list for the dev switcher ----
let ts = fs.readFileSync("src/dev/palettes.ts", "utf8").replace(/\r\n/g, "\n");
const start = ts.indexOf("export const PALETTES = [");
const stop = ts.indexOf("] as const;");
ts = ts.slice(0, start) + "export const PALETTES = [\n" +
  P.map((p) => `  { id: "${p.id}", name: "${p.name}", swatch: [${p.swatch.map((x) => `"${x}"`).join(", ")}] },`).join("\n") +
  "\n" + ts.slice(stop);
fs.writeFileSync("src/dev/palettes.ts", ts);
console.log("written");
