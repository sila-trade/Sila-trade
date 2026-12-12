// Audit 4, RL: the UN arms bans (Iran Res. 1747 para. 5; DPRK Res. 1718 para. 8(a)(i), (b)) against every tariff line
// Kuwait's own tariff names as military (combat aircraft and helicopters "for military purposes", warships, war boats,
// submarines, military parts). Run: cd server && npx vitest run test/zz-audit4/RL/RL-arms-lines.test.ts
import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";

const NOW = "2026-12-04T08:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const lines = (JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../../../../web/public/data/kw-tariff.json"), "utf8")) as { lines: [string, string][] }).lines;
// every line the tariff itself names as military or a war vessel, outside chapter 93 and heading 8710 (already listed)
const military = lines.filter(([c, n]) => !c.startsWith("93") && !c.startsWith("8710") && /military|warship|warboat|^submarines$|sights for fitting to arms/i.test(n) && !/tents|hats|berets|braids|uniforms/i.test(n)).map(([c, n]) => [c, n] as const);
const opening = (country: string, code: string) => {
  try { return COMMANDS.createShipment(st, imp, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: [code], payment: "open", billKind: "swb", share: false } as never) as string; }
  catch (e) { return `refused:${(e as { code?: string }).code}`; }
};
describe("arms the tariff names, from Iran and North Korea", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) }); st = seed(NOW); });
  it("lists the military lines found", () => { console.log(military.map(([c, n]) => `${c} ${n}`).join("\n")); expect(military.length).toBeGreaterThan(0); });
  for (const country of ["IR", "KP"]) it(`refuses every military line made in ${country}`, () => {
    const opened = military.filter(([c]) => !opening(country, c).startsWith("refused:prohibited")).map(([c, n]) => `${c} ${n}`);
    console.log(`${country}: opened ${opened.length} of ${military.length}\n${opened.join("\n")}`);
    expect(opened).toEqual([]);
  });
});
