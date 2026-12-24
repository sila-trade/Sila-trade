import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { RULES } from "@core/catalog";
import { INSTRUMENT } from "@core/law";
import { meets, REQUIREMENTS, type FileFacts, type TariffLine, type Trigger } from "@core/regulation";
import { ANTI_DUMPING, inForce } from "@core/regulation/antidumping";

// Audit round 3, agent 2 (law and authorities), property 2 and 12: every rule is the one in force on the file's day,
// each window tested at its edges (the day before, the day, the day after). The days are the instruments' own, read
// from their texts (invariants.md I-01 to I-06), never from Sila's code.

const TARIFF = JSON.parse(fs.readFileSync(path.join(__dirname, "../../../web/public/data/kw-tariff.json"), "utf8")) as
  { lines: [string, unknown, unknown, unknown, unknown, number[], number[], unknown, number][]; decrees: string[] };
const LINES: TariffLine[] = TARIFF.lines.map((l) => ({ code: l[0], agencies: l[5], prohibited: l[6], ...(l[8] >= 0 ? { decree: TARIFF.decrees[l[8]] } : {}) }));
const day = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
/** The file facts the windows are read on: goods arriving on `on`, by sea, from China (and from the countries a rule names). */
const FILES = (on: string): FileFacts[] => ["CN", "SO", "NL", "KP", "IR", "IQ", "SY", "PT", "PL", "DZ", "AE", "SA"].map((c) => ({ originGroup: ["AE", "SA"].includes(c) ? "gcc" : ["IQ", "SY", "SO", "DZ"].includes(c) ? "arab" : "other", origin: c, from: c, mode: "sea", firstImport: true, on }));
/** Whether a trigger fires for some line and some file arriving on `on`. */
const fires = (t: Trigger, on: string, lines = LINES) => lines.some((l) => FILES(on).some((f) => meets(t, l, f) === true));
/** The `from` days a trigger names. */
const fromsOf = (t: Trigger): string[] => ("from" in t ? [t.from] : "all" in t ? t.all.flatMap(fromsOf) : "any" in t ? t.any.flatMap(fromsOf) : "not" in t ? [] : []);
/** The lines a requirement fires on, on a day far inside every window. */
const linesFor = (t: Trigger) => LINES.filter((l) => FILES("2027-06-01").some((f) => meets(t, l, f) === true));

/**
 * The day each instrument takes effect, where its text sets it apart from the day it was issued (I-02 to I-04): the
 * instrument, the day, and where the text says it.
 */
const EFFECTIVE: Record<string, { from: string; source: string }> = {
  // issuing decree Art. 5: "ويعمل به بعد مرور ستة أشهر من تاريخ نشره"; published in Kuwait Al-Youm 1811, 4 October 2026
  // (KUNA on e.gov.kw, 4 October 2026); web/public/law/kw-dl-102-2026.json provision D5
  "kw-dl-102-2026": { from: "2027-04-04", source: "Decree-Law 102/2026, issuing Art. 5; Kuwait Al-Youm 1811 of 4 October 2026" },
  // Art. 44: "ويعمل به من تاريخ نشره في الجريدة الرسمية"; published in Kuwait Al-Youm 1808, 13 September 2026
  // (laalaws.com register; KUNA on e.gov.kw 13 September 2026); web/public/law/kw-dl-89-2026.json provision 44
  "kw-dl-89-2026": { from: "2026-09-13", source: "Decree-Law 89/2026, Art. 44; Kuwait Al-Youm 1808 of 13 September 2026" },
  // Art. 11: "ويعمل به اعتباراً من تاريخ 2027/01/01" (lawskw.com text; Kuwait Al-Youm 1804 of 16 August 2026)
  "moh-237-2026": { from: "2027-01-01", source: "MOH Ministerial Decision 237/2026, Art. 11" },
};
/** Instruments every release or document rule cites beside its own: never the basis of a window. */
const GENERAL = new Set(["gcc-ccl", "kw-tariff", "cabinet-73-2015"]);

describe("I-01: a requirement's own window opens on its day, not the day before", () => {
  const windowed = REQUIREMENTS.filter((r) => fromsOf(r.when).length);
  it("there are windowed requirements to test", () => expect(windowed.length).toBeGreaterThan(5));
  for (const r of windowed) {
    const from = fromsOf(r.when).sort().at(-1)!, lines = linesFor(r.when);
    it(`${r.id}: not on ${day(from, -1)}, on ${from} and ${day(from, 1)}`, () => {
      expect(lines.length, "a line it fires on").toBeGreaterThan(0);
      expect(fires(r.when, day(from, -1), lines)).toBe(false);
      expect(fires(r.when, from, lines)).toBe(true);
      expect(fires(r.when, day(from, 1), lines)).toBe(true);
    });
  }
});

describe("I-02 to I-04: a requirement resting on an instrument applies from the day that instrument takes effect", () => {
  // the requirements whose own basis (beside the customs law, the tariff and the single window) is only instruments
  // whose day of effect their text sets; a release the tariff's agency mark brings in rests on the mark, so is left out
  const resting = REQUIREMENTS.filter((r) => !r.id.endsWith("-release")).map((r) => {
    const own = [...new Set(r.cite.map((c) => c.law))].filter((l) => !GENERAL.has(l));
    return { r, own, eff: own.length && own.every((l) => EFFECTIVE[l]) ? own.map((l) => EFFECTIVE[l].from).sort()[0] : undefined };
  }).filter((x) => x.eff);
  it("finds the requirements resting on such instruments", () => expect(resting.map((x) => x.r.id).sort()).toEqual(
    ["cinema-equipment", "drone-approval", "drone-frequencies", "drone-permit", "moh-nicotine", "moh-nicotine-oral"]));
  for (const { r, own, eff } of resting) {
    it(`${r.id} (${own.join(", ")}): not on ${day(eff!, -1)}, on ${eff}`, () => {
      const lines = linesFor(r.when);
      expect(lines.length).toBeGreaterThan(0);
      expect({ before: fires(r.when, day(eff!, -1), lines), on: fires(r.when, eff!, lines) }, EFFECTIVE[own[0]].source).toEqual({ before: false, on: true });
    });
  }
  it("Sila's own record of the instrument names the day it takes effect apart from the day it was issued", () => {
    // (law.ts Instrument has `issued` and a note: no field a rule could read the day of effect from)
    const out = Object.keys(EFFECTIVE).filter((id) => INSTRUMENT[id] && !("effective" in INSTRUMENT[id]) && INSTRUMENT[id].issued !== EFFECTIVE[id].from)
      .map((id) => `${id}: issued ${INSTRUMENT[id].issued ?? "-"}, in force from ${EFFECTIVE[id].from}, no field holds it`);
    expect(out).toEqual([]);
  });
});

describe("I-05: an anti-dumping duty is the one in force on the day, its first and last days included", () => {
  for (const m of ANTI_DUMPING) {
    it(`${m.law}: from ${m.from}${m.until ? ` to ${m.until}` : ""}`, () => {
      expect(inForce(m, day(m.from, -1))).toBe(false);
      expect(inForce(m, m.from)).toBe(true);
      expect(inForce(m, day(m.from, 1))).toBe(true);
      if (m.until) { expect(inForce(m, m.until)).toBe(true); expect(inForce(m, day(m.until, 1))).toBe(false); }
    });
  }
  it("the certificate of origin naming the producer is asked on the same days (catalog O-COO)", () => {
    const rule = RULES.find((r) => r.id === "O-COO")!;
    const t = rule.when.trigger!;
    for (const m of ANTI_DUMPING.filter((x) => x.until)) {
      const any = "any" in t ? t.any : [t];
      const mine = any.find((x) => JSON.stringify(x).includes(JSON.stringify(m.hs)) && JSON.stringify(x).includes(m.from));
      if (!mine) continue;
      const lines = linesFor(mine);
      if (!lines.length) continue;
      expect(fires(mine, m.until!, lines), `${m.law} on ${m.until}`).toBe(true);
      expect(fires(mine, day(m.until!, 1), lines), `${m.law} on ${day(m.until!, 1)}`).toBe(false);
      expect(fires(mine, day(m.from, -1), lines), `${m.law} on ${day(m.from, -1)}`).toBe(false);
    }
  });
});

describe("I-06: a window's day is the one the text it cites gives", () => {
  // the held texts, as their files print them: a day in either of the forms the notices use
  const LAW = path.join(__dirname, "../../../web/public/law");
  const said = (law: string, art?: string) => {
    const f = path.join(LAW, `${law}.json`);
    if (!fs.existsSync(f)) return undefined;
    const ps = (JSON.parse(fs.readFileSync(f, "utf8")) as { provisions: { id: string; text: { en?: string; ar?: string } }[] }).provisions;
    return ps.filter((p) => !art || p.id === art).map((p) => `${p.text.en ?? ""} ${p.text.ar ?? ""}`).join(" ");
  };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const forms = (d: string) => { const [y, m, dd] = d.split("-"); return [`${dd}-${m}-${y}`, `${dd}/${m}/${y}`, `${+dd}/${+m}/${y}`, `${+dd} ${MONTHS[+m - 1]} ${y}`, ...(dd === "01" ? [`${MONTHS[+m - 1]} ${y}`] : [])]; };
  // (a day Sila takes from its record of when the instrument takes effect, which EFFECTIVE above checks against the text
  // and its publication, is not printed in the text: "six months after its publication")
  const effect = (r: (typeof REQUIREMENTS)[number], from: string) => r.cite.some((c) => INSTRUMENT[c.law]?.effective === from);
  for (const r of REQUIREMENTS.filter((x) => fromsOf(x.when).length && !effect(x, fromsOf(x.when).sort().at(-1)!))) {
    const from = fromsOf(r.when).sort().at(-1)!;
    const held = r.cite.map((c) => said(c.law, c.art)).filter((x): x is string => x !== undefined);
    if (!held.length) continue;
    it(`${r.id}: ${from} is in ${r.cite.map((c) => `${c.law}${c.art ? ` ${c.art}` : ""}`).join(", ")}`, () => {
      expect(forms(from).some((f) => held.some((t) => t.includes(f))), held.join(" ").slice(0, 300)).toBe(true);
    });
  }
});
