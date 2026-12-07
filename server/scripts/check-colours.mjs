// A colour class names a shade the theme defines: a shade of Sila's own palettes (navy, sea, ice) that globals.css
// doesn't define draws nothing, and the word it colours reads as plain text (audit SCR-001: six clickable words in
// text-sea-700, which the theme never had).
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../web/src/", import.meta.url).pathname;
const css = readFileSync(join(root, "app/globals.css"), "utf8");
const tokens = new Set([...css.matchAll(/--color-([a-z0-9-]+):/g)].map((m) => m[1]));
const families = new Set([...tokens].map((t) => /^([a-z]+)-\d+$/.exec(t)?.[1]).filter(Boolean));
const prefixes = "text|bg|border|border-[trblxy]|ring|ring-offset|outline|fill|stroke|from|via|to|decoration|divide|placeholder|caret|accent|shadow";
const re = new RegExp(`(?<![\\w-])(?:[a-z-]+:)*(?:${prefixes})-(${[...families].join("|")})-(\\d+)(?![\\w-])`, "g");
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (/\.(tsx?|css)$/.test(f)) files.push(p); } };
walk(root);
const bad = [];
for (const f of files) {
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((l, i) => { for (const m of l.matchAll(re)) if (!tokens.has(`${m[1]}-${m[2]}`)) bad.push(`${f.slice(root.length)}:${i + 1}: ${m[0]} (the theme defines ${[...tokens].filter((t) => t.startsWith(`${m[1]}-`)).join(", ")})`); });
}
if (bad.length) { console.log(`colours: ${bad.length} class(es) name a shade the theme doesn't define:\n${bad.map((x) => `  ${x}`).join("\n")}`); process.exit(1); }
console.log(`colours ok: every shade of ${[...families].join(", ")} named in a class is defined`);
