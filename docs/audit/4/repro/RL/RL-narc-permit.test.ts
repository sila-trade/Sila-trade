// Audit 4, RL: the MOH narcotics and precursors permit (OO-04, rule G-NARC, type AGENCY) asked at opening. Answering it
// for a precursor (acetone, sulphuric acid, ephedrine: lines that also carry MOI's forensic laboratories, agency 81) or
// beside another approved good (pistols, drones, fireworks) drops the file's other approval item (G-AGENCY), because the
// checklist keeps one item per document type (engine.ts buildChecklist); and the permit is named after MOH's drug
// registration administration, not the Control of Licences for Narcotic and Psychotropic Substances that issues it.
// Run: cd server && npx vitest run test/zz-audit4/RL/RL-narc-permit.test.ts
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

const NOW = "2026-12-04T08:00:00.000Z";
let st: State;
const open = (codes: string[], asked: string[]) => {
  const id = COMMANDS.createShipment(st, { org: "gulf", person: "p-fatima" }, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes, payment: "open", billKind: "swb", share: false, asked } as never) as string;
  return st.shipments.find((x) => x.id === id)!.checklist.filter((i) => i.type === "AGENCY").map((i) => ({ key: i.key, rule: i.rule, label: i.label.en }));
};
describe("the narcotics permit asked at opening", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });
  for (const codes of [["291411000000"], ["280700100000"], ["293941000000"], ["300490910001", "930200000001"], ["300490910001", "880621100000"], ["300490910001", "360410100000"]])
    it(`keeps the other approval beside it: ${codes.join(" + ")}`, () => {
      const without = open(codes, []), withNarc = open(codes, ["G-NARC"]);
      const other = without.find((i) => i.rule === "G-AGENCY");
      console.log(codes.join("+"), { without, withNarc });
      // the other body's approval stays when the permit is asked
      if (other) expect(withNarc.some((i) => i.rule === "G-AGENCY")).toBe(true);
      // the permit is named for what it is, from the body that issues it
      expect(withNarc.find((i) => i.rule === "G-NARC")?.label).toMatch(/narcotic/i);
    });
});
