import { beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { agencyLines, needsBooking, suggestPath } from "@core/agency";
import { arrivalOf, testsOwed } from "@core/conformity";
import { DESKS, bodyName, bodyShort, type BodyId } from "@core/law";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { Line, Org, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The samples an agency's plan takes are one list, from one rule, in every view of the file (audit run 2, t7-01: a first
// import through PAFN told the trade "samples for the lab" while customs' card had none). Over every goods line each desk
// releases, as a first import by the importer: where the plan the trade is told samples or quarantines the goods, the
// card customs and the desk read carries them.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); st = seed(AT); setEnv({ fabricate: false }); });
const desk = (body: string) => ({ id: body, kind: "agency", name: bodyName(body as BodyId), short: bodyShort(body as BodyId), agencies: DESKS[body as BodyId], country: "KW", city: { en: "", ar: "" } }) as unknown as Org;

describe("the tests of a file, one list for every view", () => {
  it("puts on customs' card every goods line the trade is told is sampled or quarantined", () => {
    const codes = (JSON.parse(fs.readFileSync(tariffPath(), "utf8")).lines as [string][]).map((l) => l[0]);
    const w: State = { ...st, measures: [], orgs: { ...st.orgs, [st.shipments[0].importer]: { ...st.orgs[st.shipments[0].importer], imported: [] } } };
    const off: string[] = [];
    let seen = 0;
    for (const body of Object.keys(DESKS)) {
      const o = desk(body);
      for (const hs of codes) {
        const s = { ...w.shipments[0], lines: [{ ...(w.shipments[0].lines[0] ?? {}), hs, desc: { en: "goods", ar: "" }, origin: "CN" } as Line] };
        if (!agencyLines(w, s, o).length) continue;
        const call = suggestPath(w, s, o);
        if (!call?.set || (call.path !== "sample" && call.path !== "quarantine") || !needsBooking(o, call.path)) continue;
        seen++;
        const told = testsOwed(w, s).length > 0, card = arrivalOf(w, s, o);
        if (told && !card?.rows.length && !card?.ban) off.push(`${body} ${hs} ${call.step}`);
      }
    }
    expect(seen).toBeGreaterThan(100);
    expect(off.slice(0, 20)).toEqual([]);
  }, 600_000);
});
