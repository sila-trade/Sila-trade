import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { agencyChecks, PLAN_RULES, suggestPath } from "@core/agency";
import { RULES } from "@core/catalog";
import { CHECK_LAW } from "@core/check-law";
import { LIBRARY } from "@core/library";
import { GROUPS } from "@core/conformity";
import { originClaim } from "@core/engine";
import { SHEET } from "@core/guide";
import { EBL_TERMS_BASIS, PAPER_BASIS, PARTY, titleNext } from "@core/parties";
import { DUTY_BASIS } from "@core/exemptions";
import { authorityOf, BODY, BODY_BY_KGAC, citeText, INSTRUMENT, INSTRUMENTS, type Cite } from "@core/law";
import { meets, readsLines, REQUIREMENTS, type FileFacts, type TariffLine, type Trigger } from "@core/regulation";
import * as LISTS from "@core/regulation/lists";
import { seed } from "@core/seed";
import { spellOut } from "@core/spell";
import { SOURCES } from "../src/regulation/sources";

// The regulatory corpus holds together (docs/adr/0025): every citation a rule makes names an instrument Sila lists, and
// where Sila holds its text, an article that text has; every instrument whose text Sila holds has its file and its
// source in the build; every agency the tariff names is a body Sila knows, with a requirement that brings it in.

const LAW = path.join(__dirname, "../../web/public/law");
const texts = new Map<string, { provisions: { id: string }[] }>();
const text = (id: string) => {
  if (!texts.has(id)) texts.set(id, JSON.parse(fs.readFileSync(path.join(LAW, `${id}.json`), "utf8")));
  return texts.get(id)!;
};

/** Every citation inside a value: any object with a `law` naming an instrument. */
function cites(x: unknown, out: Cite[] = [], seen = new Set<unknown>()): Cite[] {
  if (!x || typeof x !== "object" || seen.has(x)) return out;
  seen.add(x);
  if (Array.isArray(x)) { for (const y of x) cites(y, out, seen); return out; }
  const o = x as Record<string, unknown>;
  if (typeof o.law === "string" && Object.keys(o).every((k) => ["law", "art", "item"].includes(k))) out.push(o as Cite);
  for (const v of Object.values(o)) cites(v, out, seen);
  return out;
}

describe("the corpus", () => {
  const st = seed();
  const all = [
    ...cites(REQUIREMENTS), ...cites(PLAN_RULES), ...cites(GROUPS), ...cites(CHECK_LAW),
    // and what the rules say on the example files
    ...st.shipments.flatMap((s) => [st.orgs.pafn, st.orgs.pai].filter(Boolean).flatMap((o) => cites([suggestPath(st, s, o), agencyChecks(st, s, o)]))),
    ...st.shipments.flatMap((s) => cites(originClaim(st, s))),
    // the eBL's parties, the papers they give and every way its title moves (research/26)
    ...cites([PARTY, PAPER_BASIS, EBL_TERMS_BASIS]),
    // the duty exemptions' laws (audit LKW-003)
    ...cites(DUTY_BASIS),
    ...(["lc", "cad", "open"] as const).flatMap((payment) => {
      const s = { ...st.shipments[0], payment, sellerBank: "qibla", bank: "qibla" };
      return cites(titleNext(st, s, { form: "to_order", holder: "qibla", steps: [{ kind: "endorsed", by: s.exporter, to: "qibla" }] }));
    }),
  ];

  it("finds the rules' citations", () => {
    expect(all.length).toBeGreaterThan(200);
  });

  it("every citation names an instrument Sila lists, and an article its text has", () => {
    const bad: string[] = [];
    for (const c of all) {
      const i = INSTRUMENT[c.law];
      if (!i) { bad.push(`${c.law}: not listed`); continue; }
      if (i.text === "reference" || !c.art) continue;
      if (!text(c.law).provisions.some((p) => p.id === c.art)) bad.push(`${citeText([c]).en}: no such article in ${c.law}.json`);
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  it("every instrument whose text Sila holds has its file, with its source and provisions, and is in the build", () => {
    const built = new Set((JSON.parse(fs.readFileSync(path.join(__dirname, "../../scripts/law/sources.json"), "utf8")) as { id: string }[]).map((x) => x.id));
    for (const i of INSTRUMENTS.filter((x) => x.text !== "reference")) {
      expect(built.has(i.id), `${i.id} in scripts/law/sources.json`).toBe(true);
      const t = text(i.id) as { source?: { url: string; sha256: string }; provisions: { id: string; text: Record<string, string>; blank?: boolean }[] };
      expect(t.source?.url, i.id).toMatch(/^https:\/\//);
      expect(t.source?.sha256, i.id).toMatch(/^[0-9a-f]{64}$/);
      expect(t.provisions.length, i.id).toBeGreaterThan(0);
      // an article printed as its number alone is marked blank; any other has its text
      for (const p of t.provisions) expect(p.blank || Object.values(p.text).join("").trim().length > 0, `${i.id} ${p.id}`).toBe(true);
    }
    for (const id of built) expect(INSTRUMENT[id], `${id} listed in law.ts`).toBeDefined();
  });

  it("a text Sila holds in full numbers its articles without a gap, unless its publisher leaves one (audit LKW-001)", () => {
    // (the publisher's own text skips them: not an article Sila lost)
    const PRINTED: Record<string, string> = {
      "kw-dl-68-1980": "54 then 86: the publisher's page goes from Art. 54 to Art. 86",
      "citra-law-37-2014": "82 then 84: CITRA's English text prints no Art. 83",
    };
    const gaps: string[] = [];
    for (const i of INSTRUMENTS.filter((x) => x.text === "full" && fs.existsSync(path.join(LAW, `${x.id}.json`)))) {
      // the instrument's own articles (an issuing decree's D1… and a regulation's R… are numbered apart)
      const ns = text(i.id).provisions.map((p) => p.id).filter((id) => /^\d+$/.test(id)).map(Number);
      for (let k = 1; k < ns.length; k++) {
        const gap = `${ns[k - 1]} then ${ns[k]}`;
        if (ns[k] - ns[k - 1] > 1 && !PRINTED[i.id]?.startsWith(gap)) gaps.push(`${i.id}: ${gap}`);
      }
    }
    expect(gaps).toEqual([]);
  });

  it("every agency the tariff names is a body Sila knows, with a requirement that brings it in", () => {
    const tariff = JSON.parse(fs.readFileSync(path.join(__dirname, "../../web/public/data/kw-tariff.json"), "utf8")) as { lines: unknown[][] };
    const codes = new Set<number>();
    for (const l of tariff.lines) for (const a of (l[5] as number[]) ?? []) codes.add(a);
    expect(codes.size).toBeGreaterThan(20);
    const missing: string[] = [];
    for (const n of codes) {
      const body = BODY_BY_KGAC[n];
      if (!body || !BODY[body]) { missing.push(`agency ${n}: no body`); continue; }
      const named = REQUIREMENTS.some((r) => JSON.stringify(r.when).match(new RegExp(`"kgac":\\[[^\\]]*\\b${n}\\b`)));
      if (!named) missing.push(`agency ${n} (${body}): no requirement`);
    }
    expect(missing).toEqual([]);
  });

  it("every requirement cites the corpus (a practice rule says where it comes from), says who decides, and reads in both languages", () => {
    for (const r of REQUIREMENTS) {
      expect(r.cite.length > 0 || (r.basis === "practice" && !!r.ask?.source), r.id).toBe(true);
      expect(BODY[r.body], r.id).toBeDefined();
      expect(r.what.en && r.what.ar, r.id).toBeTruthy();
    }
  });
});

// The registry's connections (docs/build/REGULATORY-GAPS.md, the corpus audit): every code a rule reads is a code of
// Kuwait's tariff, every rule that reads the goods fires on some of them, each rule is whole (its documents, its
// lists, its languages), the test groups reach the lines their agency releases, the watcher watches rules that exist,
// and the guide that explains a document names the law the rules apply.
const TARIFF = JSON.parse(fs.readFileSync(path.join(__dirname, "../../web/public/data/kw-tariff.json"), "utf8")) as
  { lines: [string, string, string, number, number, number[], number[], string, number][]; decrees: string[]; marked?: Record<string, string[]>; added?: Record<string, string>; corrected?: Record<string, string> };
const LINES: TariffLine[] = TARIFF.lines.map((l) => ({ code: l[0], agencies: l[5], prohibited: l[6], ...(l[8] >= 0 ? { decree: TARIFF.decrees[l[8]] } : {}) }));
const under = (p: string) => LINES.filter((l) => l.code.startsWith(p));
const codesOf = (t: Trigger): string[] => ("hs" in t ? [...t.hs] : "all" in t ? t.all.flatMap(codesOf) : "any" in t ? t.any.flatMap(codesOf) : "not" in t ? codesOf(t.not) : []);
const arabic = (x?: { ar: string }) => !x || /[\u0600-\u06FF]/.test(x.ar);

describe("the registry's connections", () => {
  it("every code a list or a requirement names is under a line of Kuwait's tariff", () => {
    const bad: string[] = [];
    for (const [name, v] of Object.entries(LISTS)) if (Array.isArray(v)) for (const c of v as string[]) if (!under(c).length) bad.push(`${name}: ${c}`);
    for (const r of REQUIREMENTS) for (const c of codesOf(r.when)) if (!under(c).length) bad.push(`${r.id}: ${c}`);
    expect(bad).toEqual([]);
  });

  it("every requirement that reads the goods fires on some line, from outside the GCC or from a GCC State, by sea, land or air", () => {
    const files: FileFacts[] = [{ originGroup: "other", mode: "sea", on: "2027-06-01" }, { originGroup: "gcc", mode: "land", on: "2027-06-01" }, { originGroup: "other", mode: "air", firstImport: true, on: "2027-06-01" },
      // (and from Somalia, for the UN's ban on its charcoal; from the Netherlands, for its beef's BSE certificate; from
      // North Korea, for the UN's goods bans; from Iran, for the UN's arms ban)
      { originGroup: "other", origin: "SO", from: "SO", mode: "sea", on: "2027-06-01" }, { originGroup: "other", origin: "NL", from: "NL", mode: "sea", on: "2027-06-01" },
      // (from Poland and Portugal for their beef's BSE certificate, from Algeria for its meat's chapter 8.8 conditions)
      { originGroup: "other", origin: "PL", from: "PL", mode: "sea", on: "2027-06-01" }, { originGroup: "other", origin: "PT", from: "PT", mode: "sea", on: "2027-06-01" },
      { originGroup: "other", origin: "DZ", from: "DZ", mode: "sea", on: "2027-06-01" },
      { originGroup: "other", origin: "KP", from: "KP", mode: "sea", on: "2027-06-01" }, { originGroup: "other", origin: "IR", from: "IR", mode: "sea", on: "2027-06-01" },
      // (and from Iraq and Syria, for the UN's bans on trade in their cultural property)
      { originGroup: "arab", origin: "IQ", from: "IQ", mode: "land", on: "2027-06-01" }, { originGroup: "arab", origin: "SY", from: "SY", mode: "land", on: "2027-06-01" }];
    const dead = REQUIREMENTS.filter((r) => readsLines(r.when) && !LINES.some((l) => files.some((f) => meets(r.when, l, f) === true))).map((r) => r.id);
    expect(dead).toEqual([]);
  });

  it("each requirement is whole: one id, a document where it asks one, an age limit only on a bar, every text in Arabic too", () => {
    const ids = REQUIREMENTS.map((r) => r.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    const iids = INSTRUMENTS.map((i) => i.id);
    expect(iids.filter((id, i) => iids.indexOf(id) !== i)).toEqual([]);
    for (const r of REQUIREMENTS) {
      if (r.ask) expect(r.doc, r.id).toBeDefined();
      // a document that depends on a list Sila can't read (the species, the substance) is not asked of everyone: only as
      // a question at opening, the importer's to answer (optional)
      expect(!!(r.onList && r.ask && !r.ask.optional), r.id).toBe(false);
      if (r.maxAge !== undefined) expect(r.kind, r.id).toBe("prohibition");
      expect(arabic(r.what) && arabic(r.unmet?.what) && arabic(r.ask?.note) && arabic(r.onList), r.id).toBe(true);
    }
  });

  it("a requirement fires only on agencies of its own body's authority (customs' restricted-goods rule aside)", () => {
    const kgacOf = (t: Trigger): number[] => ("kgac" in t ? t.kgac : "all" in t ? t.all.flatMap(kgacOf) : "any" in t ? t.any.flatMap(kgacOf) : []);
    const bad = REQUIREMENTS.filter((r) => r.body !== "kgac").flatMap((r) => kgacOf(r.when).filter((n) => !BODY_BY_KGAC[n] || authorityOf(BODY_BY_KGAC[n]) !== authorityOf(r.body)).map((n) => `${r.id}: ${n}`));
    expect(bad).toEqual([]);
  });

  it("a superseded instrument is cited only beside the instrument that supersedes it (round 2, FA-104)", () => {
    const by = new Map(INSTRUMENTS.flatMap((i) => (i.amends ?? []).map((old) => [old, i.id] as const)));
    const bad: string[] = [];
    // each table's entries: a rule, a check, a basis; its citations together
    const entries = [...REQUIREMENTS.map((r) => cites(r)), ...Object.values(CHECK_LAW).map((c) => c.cite), ...Object.values(DUTY_BASIS).map((d) => d.law),
      ...Object.values(PAPER_BASIS).map((x) => x ?? [])];
    for (const cs of entries) for (const c of cs) {
      if (INSTRUMENT[c.law]?.status !== "superseded") continue;
      const next = by.get(c.law);
      if (next && !cs.some((x) => x.law === next)) bad.push(`${citeText(cs).en}: cites ${c.law} without ${next}`);
    }
    expect([...new Set(bad)]).toEqual([]);
  });

  it("an instrument on a host the regulation watcher reads from anywhere isn't marked as answering only from Kuwait (round 2, FA-107)", () => {
    const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
    // (a source whose content the watcher reads; a link checked for answering proves nothing of its host: audit run 2, t6-12)
    const read = new Set(SOURCES.filter((x) => !x.kuwaitOnly && x.kind !== "link").map((x) => host(x.url)));
    expect(INSTRUMENTS.filter((i) => i.kuwaitOnly && read.has(host(i.source))).map((i) => i.id)).toEqual([]);
  });

  it("a superseded instrument is cited only where its note says what of it still applies", () => {
    for (const c of cites(REQUIREMENTS)) {
      const i = INSTRUMENT[c.law];
      if (i?.status === "superseded") expect(i.note?.en, c.law).toMatch(/still/);
    }
  });

  it("the test groups' codes are tariff lines, and each reaches lines its agency releases", () => {
    for (const g of GROUPS) {
      const nums = Object.entries(BODY_BY_KGAC).filter(([, b]) => authorityOf(b) === g.agency).map(([n]) => Number(n));
      const lines = g.hs.flatMap(under);
      for (const c of g.hs) expect(under(c).length, `${g.id}: ${c}`).toBeGreaterThan(0);
      if (g.hs.length) expect(lines.some((l) => l.agencies.some((a) => nums.includes(a))), g.id).toBe(true);
    }
  });

  it("the watcher's sources name rules and requirements that exist", () => {
    const known = new Set([...RULES.map((r) => r.id), ...REQUIREMENTS.map((r) => r.id)]);
    expect(SOURCES.flatMap((s) => s.rules.filter((r) => !known.has(r)).map((r) => `${s.id}: ${r}`))).toEqual([]);
  });

  it("the tariff's own marks name lines it has, and agencies Sila knows", () => {
    const has = new Set(LINES.map((l) => l.code));
    for (const k of [...Object.keys(TARIFF.marked ?? {}), ...Object.keys(TARIFF.added ?? {}), ...Object.keys(TARIFF.corrected ?? {})]) expect(has.has(k), k).toBe(true);
    const unknown = [...new Set(LINES.flatMap((l) => [...l.agencies, ...(l.prohibited ?? [])]))].filter((n) => !BODY_BY_KGAC[n]);
    expect(unknown).toEqual([]);
  });

  it("every law the document guide, the library and the checklist name in a citation is in the corpus, at an article its text has", () => {
    const named = INSTRUMENTS.flatMap((i) => [i.short.en, spellOut(i.short.en)].map((n) => ({ n, id: i.id })));
    // the instrument a citation names: by its short name, the start of it, or the numbered end of it ("Law 20/2014")
    const lawOf = (name: string) => [...new Set(named.filter((x) => x.n === name || x.n.startsWith(`${name} `) || (/\d/.test(name) && x.n.endsWith(name))).map((x) => x.id))];
    const texts: string[] = [];
    const walk = (x: unknown) => { if (typeof x === "string") texts.push(x); else if (x && typeof x === "object") Object.values(x).forEach(walk); };
    walk([SHEET, LIBRARY, RULES.map((r) => r.note)]);
    const bad: string[] = [];
    let seen = 0;
    for (const t of texts) for (const m of t.matchAll(/\(([^()]*?(?:Art\.|Arts\.|item)\s[^()]*)\)/g)) {
      for (const part of m[1].split(";").map((x) => x.trim())) {
        const at = part.match(/^(.+?),?\s+(?:Arts?\.|items?)\s+([\d.,–\s]+(?:and\s+[\d.]+)?)$/);
        if (!at) continue;
        const ids = lawOf(at[1].trim());
        if (ids.length !== 1) { bad.push(`${part}: ${ids.length ? `names ${ids.join(" or ")}` : "no instrument"}`); continue; }
        seen++;
        if (INSTRUMENT[ids[0]].text === "reference") continue;
        for (const n of at[2].split(/,|and|–/).map((x) => x.trim()).filter(Boolean))
          if (!text(ids[0]).provisions.some((p) => p.id === n)) bad.push(`${part}: ${ids[0]} has no article ${n}`);
      }
    }
    expect(seen).toBeGreaterThan(10);
    expect([...new Set(bad)]).toEqual([]);
  });
});

describe("the agencies' rules the audit found missing (AGT-003, 004, 006 to 009, 020, 023, 024)", () => {
  const kgacOf = (t: Trigger): number[] => ("kgac" in t ? t.kgac : "all" in t ? t.all.flatMap(kgacOf) : "any" in t ? t.any.flatMap(kgacOf) : []);
  const fired = (code: string, f: FileFacts = {}) => REQUIREMENTS.filter((r) => readsLines(r.when) && meets(r.when, LINES.find((l) => l.code === code)!, f) === true).map((r) => r.id);

  it("every agency the tariff names brings something of its own beyond customs' generic release: its approval asked before shipping, or its own rule", () => {
    // (named for what they are: an inspection on arrival, not an approval the importer obtains first; or a body the tariff
    // leaves unnamed, whose approval Sila can't name)
    const ARRIVAL: Record<number, string> = { 86: "the General Traffic Department's technical inspection of silencers at the port", 99: "another body the tariff doesn't name" };
    const codes = new Set(LINES.flatMap((l) => l.agencies));
    const bare = [...codes].filter((n) => !ARRIVAL[n] && !REQUIREMENTS.some((r) => kgacOf(r.when).includes(n) && (!!r.ask || !r.id.endsWith("-release"))));
    expect(bare).toEqual([]);
  });

  it("a law Sila names in a requirement's words is one it registers", () => {
    const named = REQUIREMENTS.flatMap((r) => [r.what, r.onList, r.unmet?.what].filter(Boolean).flatMap((t) => [...t!.en.matchAll(/\b(?:Law|Decree-Law|Resolution|Instruction) (\d+)\/(\d{4})/g)].map((m) => ({ r: r.id, n: m[1], y: m[2] }))));
    const bad = named.filter((x) => !INSTRUMENTS.some((i) => i.id.endsWith(`-${x.n}-${x.y}`))).map((x) => `${x.r}: ${x.n}/${x.y}`);
    expect(bad).toEqual([]);
  });

  it("a requirement says its basis is the text only where Sila holds the text of one instrument it cites", () => {
    const bad = REQUIREMENTS.filter((r) => r.basis === "text" && !r.cite.some((c) => INSTRUMENT[c.law] && INSTRUMENT[c.law].text !== "reference")).map((r) => r.id);
    expect(bad).toEqual([]);
  });

  it("broadcasting equipment cites the Media Law's Art. 27; a cinema's projectors its Art. 50, shown and not asked", () => {
    const eng = REQUIREMENTS.find((r) => r.id === "moinfo-eng-release")!;
    expect(eng.cite.some((c) => c.law === "kw-dl-102-2026" && c.art === "27")).toBe(true);
    // (the Media Law takes effect on 4 April 2027, six months after its publication)
    expect(fired("900720000000", { on: "2027-04-04" })).toContain("cinema-equipment");
    expect(fired("900720000000", { on: "2027-04-03" })).not.toContain("cinema-equipment");
    expect(fired("900710000000", { on: "2027-04-04" })).not.toContain("cinema-equipment");
    expect(REQUIREMENTS.find((r) => r.id === "cinema-equipment")!.ask).toBeUndefined();
  });

  it("food lines show what PAFN's counter takes (items 7, 9 and 10 of its arrival list)", () => {
    const food = LINES.find((l) => l.agencies.includes(2))!;
    expect(fired(food.code)).toContain("pafn-counter");
    const c = REQUIREMENTS.find((r) => r.id === "pafn-counter")!;
    expect(c.cite.filter((x) => x.law === "pafn-arrival-docs").map((x) => x.art)).toEqual(["7", "9", "10"]);
  });

  it("meat products show that a halal certificate from the country that made them is needed where it isn't the meat's (Art. 25)", () => {
    const sausage = LINES.find((l) => l.code.startsWith("1601") && l.agencies.includes(2))!;
    const beef = LINES.find((l) => l.code.startsWith("0201") && l.agencies.includes(2))!;
    expect(fired(sausage.code)).toContain("pafn-halal-processed");
    expect(fired(beef.code)).not.toContain("pafn-halal-processed");
  });

  it("scales go to PAI's calibration laboratory: no KUCAS inspection report asked of them", () => {
    expect(fired("842310000003")).toContain("pai-calibration");
    expect(fired("842310000003")).not.toContain("pai-report");
    // (a line PAI's conformity scheme also names keeps the report)
    expect(fired("842320000000")).toContain("pai-report");
  });

  it("MOH's spectacles and polishes are asked MOH's approval before shipping; the lines its Occupational Health Department releases are not", () => {
    expect(fired("900490100001")).toContain("moh-approval");
    const oh = LINES.find((l) => l.agencies.includes(4) && LISTS.MOH_OH_RELEASE.includes(l.code))!;
    expect(fired(oh.code)).not.toContain("moh-approval");
  });
});
