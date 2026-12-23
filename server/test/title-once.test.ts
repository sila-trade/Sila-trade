import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// A block never repeats its page's title (CLAUDE.md, Design: "A row never repeats what its heading already says"; FC-04).
// Audit r2 FF-104: "Sila's team" over a card titled "Sila's team 3" (/admin/team/), "Team" over "Team 3" (/broker/team/).
// Over every page of the app: its title (PageHeader's, a word from the word tables) is no title of a card that a
// component it draws puts under it, compared by the words themselves, in English and in Arabic. A card the page's title
// names is drawn untitled (titled={false}: ui.tsx CardHeader without a title keeps its line and its action).
const WEB = path.join(import.meta.dirname, "../../web/src");
const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(path.join(dir, e.name)) : e.name === "page.tsx" ? [path.join(dir, e.name)] : []);
const read = (f: string) => fs.readFileSync(f, "utf8");
/** Where a file imports each name from, resolved to a file. */
const imports = (f: string, src: string) => {
  const out = new Map<string, string>();
  for (const m of src.matchAll(/^import (?:type )?\{([^}]*)\} from "([^"]+)";/gm)) {
    const spec = m[2], base = spec.startsWith("@/") ? path.join(WEB, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(f), spec) : null;
    if (!base) continue;
    const file = [".ts", ".tsx", "/index.ts"].map((x) => base + x).find((x) => fs.existsSync(x));
    if (file) for (const n of m[1].split(",").map((x) => x.trim().split(/\s+as\s+/).pop()!).filter(Boolean)) out.set(n, file);
  }
  return out;
};
/** The words a title can show (each say(TABLE.key) or L(TABLE.key) in it, a choice's branches too), as the tables hold them. */
async function words(f: string, src: string, title: string) {
  const out: { en: string; ar: string }[] = [];
  for (const m of title.matchAll(/\b(?:say|L)\((\w+)\.(\w+)\)/g)) {
    const from = imports(f, src).get(m[1]);
    if (!from) continue;
    const mod = await import(from) as Record<string, Record<string, { en: string; ar: string }>>;
    if (mod[m[1]]?.[m[2]]) out.push(mod[m[1]][m[2]]);
  }
  return out;
}
/** The value of each `title={…}` attribute of a tag, its braces matched. */
const titles = (src: string, tag: string) => [...src.matchAll(new RegExp(`<${tag}\\b[^>]*?\\btitle=\\{`, "g"))].map((m) => {
  let depth = 1, j = m.index! + m[0].length;
  for (; j < src.length && depth; j++) { const c = src[j]; if (c === "{") depth++; else if (c === "}") depth--; }
  return src.slice(m.index! + m[0].length, j - 1);
});

describe("a block never repeats its page's title (FF-104)", () => {
  it("no card a page draws is titled as the page", async () => {
    const bad: string[] = [];
    let compared = 0;
    for (const page of files(path.join(WEB, "app"))) {
      const src = read(page), heads = titles(src, "PageHeader");
      if (!heads.length) continue;
      const own = (await words(page, src, heads[0]))[0];
      if (!own) continue;
      // (the page's own cards, and those of each component it draws from the screens' components)
      // (a component the page draws untitled, `titled={false}`, every time, puts no title under it)
      const drawn = [page, ...[...imports(page, src)].filter(([n, f]) => /^[A-Z]/.test(n) && f.includes("/components/")
        && [...src.matchAll(new RegExp(`<${n}\\b[^>]*>`, "g"))].some((m) => !/\btitled=\{false\}/.test(m[0]))).map(([, f]) => f)];
      for (const f of new Set(drawn)) {
        const s2 = read(f);
        for (const t of titles(s2, "CardHeader")) {
          for (const w of await words(f, s2, t)) {
            compared++;
            if (w.en === own.en || w.ar === own.ar) bad.push(`${path.relative(WEB, page)}: "${own.en}" again on ${path.relative(WEB, f)}`);
          }
        }
      }
    }
    expect(compared).toBeGreaterThan(50);
    expect(bad).toEqual([]);
  });
});

// And a card's row never repeats its card's heading (audit r2 FD-110: the customs pack's declaration card was headed
// "Filed in the customs system · TD-26-0871206" and its first row's label said "Filed in the customs system as
// TD-26-0871206", the long label leaving its value a word wide on a phone). Over every seeded file's card, in both
// languages: no row's label holds a reference its heading gives.
import { seed } from "@core/seed";
import { standsCard } from "@core/customs-card";
import { resetEnv, setEnv } from "@core/env";
describe("a card's row never repeats its heading (FD-110)", () => {
  it("no row of the customs card names the reference its heading gives", () => {
    const AT = "2026-12-20T09:00:00.000Z";
    resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) });
    const st = seed(AT), officer = Object.values(st.people).find((p) => st.orgs[p.org]?.kind === "customs")!;
    const bad: string[] = [];
    let headed = 0;
    for (const s of st.shipments) {
      const c = standsCard(st, s, { org: officer.org, person: officer.id });
      for (const lang of ["en", "ar"] as const) {
        const refs = c.title[lang].match(/[A-Z]{2,}-[\d-]+/g) ?? [];
        if (refs.length) headed++;
        for (const r of c.rows) if (refs.some((x) => r.label[lang].includes(x)) || r.label[lang] === c.title[lang]) bad.push(`${s.id} ${lang}: "${r.label[lang]}" under "${c.title[lang]}"`);
      }
    }
    expect(headed).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });
});
