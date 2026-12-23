import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { suggestPath } from "@core/agency";
import { BODY, BODY_BY_KGAC, DESKS, INSTRUMENT, authorityOf, bodyName, bodyShort, desksOf } from "@core/law";
import { REQUIREMENTS, meets } from "@core/regulation";
import { CHILLED_MEAT, GMARK_LIST2, onList } from "@core/regulation/lists";
import { lineOf } from "@core/tariff";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Line, Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A desk's plan reads each goods line under the law that governs it, over the whole tariff: a step citing a department's
// law applies only to lines that department reaches, by its own number on the tariff line or by a requirement of its
// (PAAF's veterinary examination on fish traps, its veterinary quarantine on bees, KUCAS Group III said of scales: r2
// FG-101); the chilled-meat inspection PAFN does on every consignment is the one list's (r2 FG-103); a G-mark
// certificate not sent yet is no certificate found wanting (r2 FG-102).

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const desk = (b: string) => ({ id: b, kind: "agency", name: bodyName(b as never), short: bodyShort(b as never), agencies: DESKS[b], country: "KW", city: { en: "", ar: "" } }) as unknown as Org;
const tariff = () => JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines.map((l: [string]) => l[0]) as string[];
const fileOf = (code: string) => {
  const s = st.shipments[0];
  s.lines = [{ ...(s.lines[0] ?? {}), hs: code, desc: { en: "goods", ar: "" }, origin: "CN" } as Line];
  return s;
};
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });

describe("a desk's plan under the law of the goods (r2 FG-101, FG-103, FG-102)", () => {
  it("cites a department's law only on the lines that department reaches", () => {
    const bad: string[] = [];
    for (const code of tariff()) {
      const k = lineOf(code)!;
      for (const b of desksOf(k.agencies)) {
        const call = suggestPath(st, fileOf(code), desk(b));
        if (!call) continue;
        for (const law of new Set(call.cite.map((c) => c.law))) {
          const dept = INSTRUMENT[law]?.body;
          // (a department's own law, not its authority's or customs')
          if (!dept || !BODY[dept]?.parent || authorityOf(dept) !== b) continue;
          // (the department reaches the line by its own number on it, or by a requirement of its that fires on it)
          const reached = k.agencies.some((n) => BODY_BY_KGAC[n] === dept) || REQUIREMENTS.some((r) => r.body === dept && meets(r.when, k, { originGroup: "other" }) === true);
          if (!reached) bad.push(`${code} ${b} ${call.step} ${law}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
  it("PAFN's veterinary inspection of chilled meat on exactly the lines the requirement names", () => {
    const pafn = desk("pafn"), vet = REQUIREMENTS.find((r) => r.id === "pafn-veterinary")!, off: string[] = [];
    for (const code of tariff().filter((c) => lineOf(c)!.agencies.includes(2) && /^(02|16)/.test(c))) {
      const said = (suggestPath(st, fileOf(code), pafn)?.always ?? []).some((a) => a.cite.some((c) => c.art === "31") && /veterinary/i.test(a.text.en));
      if (said !== (meets(vet.when, lineOf(code)!, {}) === true) || said !== onList(CHILLED_MEAT, code)) off.push(code);
    }
    expect(off).toEqual([]);
  });
  it("PAI's G-mark step never on a List 2 file whose certificate isn't on it yet", () => {
    const pai = desk("pai"), on: string[] = [];
    for (const code of tariff().filter((c) => GMARK_LIST2.some((p) => c.startsWith(p)) && desksOf(lineOf(c)!.agencies).includes("pai")))
      if (suggestPath(st, fileOf(code), pai)?.step === "pai-gmark") on.push(code);
    expect(on).toEqual([]);
  });
});
