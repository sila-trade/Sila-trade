import { beforeAll, describe, expect, it } from "vitest";
import { agencyLines, deciders, itemOnSila } from "@core/agency";
import { agenciesNamed, meets, requirementsAt } from "@core/regulation";
import { LAW_GOODS } from "@core/regulation/requirements";
import { RULES } from "@core/catalog";
import { itemFor, RELEASED_BY, ruleApplies } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { bodyName, bodyShort, type BodyId, deskFor, DESKS, desksOf } from "@core/law";
import { seed } from "@core/seed";
import { lineOf } from "@core/tariff";
import { readFileSync } from "node:fs";
import type { Org, Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// One answer to "whose desk a tariff line reaches" (audit t6-04; decision 16): over every line of Kuwait's tariff, a desk
// sees the file if and only if a row on it is that desk's, and no row counts as on Sila that no desk sees. The desks,
// the deciders and the checklist all read law.ts desksOf.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const deskOrg = (body: string) => ({ id: body, kind: "agency", name: bodyName(body as BodyId), short: bodyShort(body as BodyId), agencies: DESKS[body], country: "KW", city: { en: "", ar: "" } }) as unknown as Org;

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT), agencies: true }); st = seed(AT); });

describe("the desk a tariff line reaches, over the whole tariff", () => {
  it("a desk sees a file if and only if a row is its; no row is on Sila that no desk sees", () => {
    const base = st.shipments.find((s) => s.id === "SF-26-0389")!;
    const goodsRules = RULES.filter((r) => !!r.when.trigger);
    const bad: string[] = [];
    for (const code of (JSON.parse(readFileSync(tariffPath(), "utf8")) as { lines: [string][] }).lines.map((l) => l[0])) {
      const kw = lineOf(code)!;
      const s = { ...base, lines: [{ ...base.lines[0], hs: code }], checklist: [] } as unknown as Shipment;
      const sees = Object.keys(DESKS).filter((d) => agencyLines(st, s, deskOrg(d)).length > 0);
      // the deciders' authorities with a desk are the desks that see it
      const deciding = deciders(st, s).map((x) => x.id).filter((a) => !!DESKS[a]);
      if (deciding.sort().join() !== [...sees].sort().join()) bad.push(`${code}: deciders ${deciding} desks ${sees}`);
      // a requirement of the desk's body the tariff's marks bring in applies where, and only where, the desk sees the goods
      // (a ban customs applies, and a body's rule on codes the tariff doesn't mark it on, are outside the desk's reach)
      // (a line the tariff marks for a body outside its law's goods reaches its desk on customs' rule alone, that
      // restricted goods need the competent authority's approval: audit run 2, t6-06)
      const outside = Object.keys(DESKS).filter((d) => { const g = LAW_GOODS[d as BodyId]; return !!g && meets(g.goods, kw, {}) !== true; });
      const lawOf = Object.keys(DESKS).filter((d) => !outside.includes(d) && requirementsAt(d, [kw], {}).some((x) => x.r.kind !== "prohibition" && agenciesNamed(x.r.when).length > 0));
      if (lawOf.sort().join() !== sees.filter((d) => !outside.includes(d)).sort().join()) bad.push(`${code}: law of ${lawOf} desks ${sees}`);
      const rows = goodsRules.filter((r) => ruleApplies(r, s, [kw])).map((r) => itemFor(r, s, [kw]));
      const rowDesks = new Set(rows.flatMap((i) => [...desksOf(i.agencies ?? []), ...(RELEASED_BY[i.type] ? [deskFor(RELEASED_BY[i.type]!)] : [])]).filter((x): x is string => !!x));
      for (const i of rows) if (itemOnSila(i) && !sees.some((d) => rowDesks.has(d))) bad.push(`${code}: ${i.rule} on Sila, no desk sees it`);
      for (const d of rowDesks) if (!sees.includes(d)) bad.push(`${code}: a row is ${d}'s, its desk doesn't see the file`);
    }
    expect(bad.slice(0, 40)).toEqual([]);
  }, 300_000);
});
