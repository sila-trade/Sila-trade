import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { agencyChecks, PLAN_RULES, suggestPath } from "@core/agency";
import { GROUPS } from "@core/conformity";
import { originClaim } from "@core/engine";
import { EBL_TERMS_BASIS, PAPER_BASIS, PARTY, titleNext } from "@core/parties";
import { BODY, BODY_BY_KGAC, citeText, INSTRUMENT, INSTRUMENTS, type Cite } from "@core/law";
import { REQUIREMENTS } from "@core/regulation";
import { seed } from "@core/seed";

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
    ...cites(REQUIREMENTS), ...cites(PLAN_RULES), ...cites(GROUPS),
    // and what the rules say on the example files
    ...st.shipments.flatMap((s) => [st.orgs.pafn, st.orgs.pai].filter(Boolean).flatMap((o) => cites([suggestPath(st, s, o), agencyChecks(st, s, o)]))),
    ...st.shipments.flatMap((s) => cites(originClaim(st, s))),
    // the eBL's parties, the papers they give and every way its title moves (research/26)
    ...cites([PARTY, PAPER_BASIS, EBL_TERMS_BASIS]),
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
