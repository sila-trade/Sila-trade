import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ANTI_DUMPING } from "@core/regulation/antidumping";
import { INSTRUMENT } from "@core/law";

// The anti-dumping measures are compared one by one with the GCC-TSAIP's published list of its official gazettes
// (audit run 2, t6-02: the GCC's 33% duty on aluminium alloy sheet from China, Gazette 32, was missing). The list as
// read is kept in scripts/law/gcc-tsaip-gazettes.json; every gazette that imposes, continues or reviews a duty names the
// measure that carries it in Sila, or says why none does, and every measure Sila carries is on the list.

type Gazette = { n: number; date: string; act: string; goods: string; measure?: string; none?: string };
const LIST = JSON.parse(fs.readFileSync(path.join(__dirname, "../../scripts/law/gcc-tsaip-gazettes.json"), "utf8")) as { source: { url: string; read: string }; gazettes: Gazette[] };
const DUTY = new Set(["final", "continuation", "review", "provisional"]);

describe("the measures against the GCC's list of gazettes", () => {
  it("lists every gazette once, from the first to the last read", () => {
    const ns = LIST.gazettes.map((g) => g.n).sort((a, b) => a - b);
    expect(ns).toEqual(Array.from({ length: ns.length }, (_, i) => i + 1));
    expect(LIST.source.url).toMatch(/^https:\/\/www\.gcc-sg\.org\//);
  });

  it("gives every gazette that imposes, continues or reviews a duty its measure in Sila, or the reason there is none", () => {
    const laws = new Set(ANTI_DUMPING.map((m) => m.law));
    for (const g of LIST.gazettes) {
      if (!DUTY.has(g.act)) { expect(g.measure ?? g.none, `gazette ${g.n}`).toBeUndefined(); continue; }
      expect(Boolean(g.measure) !== Boolean(g.none), `gazette ${g.n}: a measure or a reason, one of them`).toBe(true);
      if (g.measure) expect(laws.has(g.measure), `gazette ${g.n}: ${g.measure} carries no measure`).toBe(true);
    }
  });

  it("finds every measure Sila carries on the list, and its gazette in the corpus", () => {
    const listed = new Set(LIST.gazettes.flatMap((g) => (g.measure ? [g.measure] : [])));
    for (const m of ANTI_DUMPING) {
      expect(listed.has(m.law), `${m.law} is on no gazette of the list`).toBe(true);
      expect(INSTRUMENT[m.law], m.law).toBeDefined();
      if (m.bulletin) expect(LIST.gazettes.find((g) => String(g.n) === m.bulletin)?.measure, `${m.law}: bulletin ${m.bulletin}`).toBe(m.law);
    }
  });
});
