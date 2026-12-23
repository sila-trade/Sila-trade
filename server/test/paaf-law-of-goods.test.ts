import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { suggestPath } from "@core/agency";
import { DESKS, bodyName, bodyShort } from "@core/law";
import { meets } from "@core/regulation";
import { VET_GOODS } from "@core/regulation/requirements";
import { lineOf } from "@core/tariff";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Line, Measure, Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// PAAF's plants are the agricultural quarantine law's, its animals the veterinary law's: what it does on every
// consignment, and a circular's measure on the goods, are said and cited under the law of the goods on the file, never
// both laws on rice or on cattle (r2 FG-105).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const tariff = () => JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines.map((l: [string]) => l[0]) as string[];
const fileOf = (code: string) => {
  const s = st.shipments[0];
  s.lines = [{ ...(s.lines[0] ?? {}), hs: code, desc: { en: "goods", ar: "" }, origin: "CN" } as Line];
  return s;
};
const paaf = () => ({ id: "paaf", kind: "agency", name: bodyName("paaf" as never), short: bodyShort("paaf" as never), agencies: DESKS.paaf, country: "KW", city: { en: "", ar: "" } }) as unknown as Org;
/** The laws whose goods the line is (animal feed, PAAF's two numbers on it, is both laws'). */
const lawsOf = (code: string) => { const k = lineOf(code)!; return [...(meets(VET_GOODS, k, {}) === true ? ["gcc-vet-quarantine"] : []), ...(k.agencies.includes(26) ? ["gcc-agri-quarantine"] : [])]; };
const lawOf = (code: string) => { const l = lawsOf(code); return l.length === 1 ? l[0] : undefined; };
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("PAAF's steps under the law of the goods (FG-105)", () => {
  it("what it does on every consignment cites the law of the goods alone", () => {
    const off: string[] = [];
    let seen = 0;
    for (const code of tariff()) {
      const want = lawsOf(code);
      if (!want.length) continue;
      const call = suggestPath(st, fileOf(code), paaf());
      if (!call) continue;
      seen++;
      const laws = new Set((call.always ?? []).flatMap((a) => a.cite.map((c) => c.law)));
      if (laws.size !== want.length || want.some((w) => !laws.has(w))) off.push(`${code} ${[...laws].join(",")}`);
    }
    expect(seen).toBeGreaterThan(100);
    expect(off).toEqual([]);
  });
  it("a ban on plants cites the agricultural law; on animals, the veterinary regulation", () => {
    const plant = tariff().find((c) => lawOf(c) === "gcc-agri-quarantine")!, animal = tariff().find((c) => lawOf(c) === "gcc-vet-quarantine")!;
    for (const [code, law] of [[plant, "gcc-agri-quarantine"], [animal, "kw-decree-151-2015"]] as const) {
      const s = fileOf(code);
      const m: Measure = { id: "m-x", org: "paaf", ref: "1/2026", hs: code.slice(0, 6), product: { en: "goods", ar: "بضاعة" }, action: "ban", hazard: { en: "disease", ar: "مرض" }, since: "2026-01-01", by: "p-x" };
      const w: State = { ...st, measures: [m] };
      const call = suggestPath(w, s, paaf());
      expect(call?.step, code).toBe("ban");
      expect(new Set(call!.cite.map((c) => c.law)), code).toEqual(new Set([law]));
      expect(new Set((call!.always ?? []).flatMap((a) => a.cite.map((c) => c.law))).size, code).toBe(1);
    }
  });
});
