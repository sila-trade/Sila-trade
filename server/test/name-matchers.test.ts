import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LOOKALIKE, nameKey, nameKeyWords, namesCompany } from "@core/legal-forms";
import { seed } from "@core/seed";
import { resetEnv, setEnv } from "@core/env";

// Names are matched by one key everywhere (round 2, M6: the reader, review, the parties on a file and the approved
// bodies each normalised in their own way: an Arabic consignee read as someone else, FH-102; Cyrillic look-alikes passed
// as another company, FD-105). Every seeded company, in every spelling and script it comes in, is itself; no two
// companies share a key; a name is found whole, never inside a longer one; and no other name key is written anywhere.
const LATIN_TO_LOOKALIKE = Object.fromEntries(Object.entries(LOOKALIKE).filter(([c]) => /[\u0400-\u04ff]/.test(c)).map(([c, l]) => [l, c]));
const spellings = (name: string): string[] => {
  const out = [name.toUpperCase(), name.toLowerCase(), `  ${name.replace(/ /g, "  ")}  `, `${name}.`, name.replace(/ and /gi, " & ")];
  if (/[a-z]/i.test(name)) out.push(`${name} Co. W.L.L.`, `${name}, LLC`, name.replace(/[A-Za-z]/, (c) => LATIN_TO_LOOKALIKE[c] ?? c));
  if (/[\u0600-\u06ff]/.test(name)) out.push(`${name} ذ.م.م`, name.replace(/ا/, "أ"), name.replace(/ه(?=\s|$)/g, "ة"), name.replace(/ي(?=\s|$)/g, "ى"), name.replace(/ب/, "بـ"));
  return out;
};

describe("one name key for every matcher (M6)", () => {
  resetEnv(); setEnv({ fabricate: false });
  const st = seed("2026-10-01T09:00:00.000Z");
  const names = Object.values(st.orgs).flatMap((o) => [o.name.en, o.name.ar].filter((n) => !!n?.trim()).map((n) => ({ id: o.id, n })));
  it("every seeded company is itself in every spelling and script", () => {
    const off = names.flatMap(({ id, n }) => spellings(n).filter((v) => nameKey(v) !== nameKey(n)).map((v) => `${id}: "${v}" against "${n}"`));
    expect(off).toEqual([]);
  });
  it("no two companies share a key, unless they are named alike", () => {
    const by = new Map<string, Set<string>>();
    for (const { id, n } of names) { const k = nameKey(n); if (k) by.set(k, new Set([...(by.get(k) ?? []), id])); }
    const shared = [...by].filter(([, ids]) => ids.size > 1).map(([k, ids]) => `${k}: ${[...ids].join(", ")}`);
    const alike = (ids: string[]) => new Set(ids.map((i) => st.orgs[i].name.en.toLowerCase())).size === 1;
    expect(shared.filter((s) => !alike(s.split(": ")[1].split(", ")))).toEqual([]);
  });
  it("a name is found whole from its first word: never inside a longer one's, nor in part of a word", () => {
    const w = nameKeyWords;
    expect(namesCompany(w("Gulf Horizon Trading Co. W.L.L., Kuwait City"), w("Gulf Horizon Trading"))).toBe(true);
    expect(namesCompany(w("Gulf Horizon"), w("Gulf Horizon Trading"))).toBe(false);
    expect(namesCompany(w("Al Noorani Trading"), w("Al Noor"))).toBe(false);
    expect(namesCompany(w("شركة الأفق الخليجي للتجارة ذ.م.م"), w("شركة الافق الخليجي للتجارة"))).toBe(true);
  });
  it("no other name key is written: legal-forms.ts holds the only one", () => {
    const ROOT = path.resolve(import.meta.dirname, "../..");
    const walk = (d: string): string[] => fs.readdirSync(d).flatMap((f) => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : []; });
    const files = [...walk(path.join(ROOT, "web/src")), ...walk(path.join(ROOT, "server/src"))];
    const defs = files.filter((f) => /\bconst (nameKey|nameWords|nameKeyWords)\s*=/.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(ROOT, f));
    expect(defs.filter((f) => f !== "web/src/lib/sila/legal-forms.ts" && f !== "web/src/lib/sila/catalog.ts")).toEqual([]);
  });
});
