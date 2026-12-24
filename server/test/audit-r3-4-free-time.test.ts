// Round-3 audit, agent 4 (one truth, property 4: one fact, "the goods not released yet", read two ways). The daily
// round warns the importer and its broker as the carrier's free time runs out "on goods not released yet ... since every
// day after it costs demurrage and storage" (actions.ts remindDue, the owner, 11 December). Between the declaration and
// the release (customs' examination, the duty's payment, an agency's inspection: TRADE-FLOWS §2 S14-S18) the goods are
// at the port and their free time runs: the warning must reach that window too.
import { beforeEach, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

const AT = "2026-10-01T09:00:00.000Z", DAY = 86_400_000;
let st: State;
beforeEach(() => { installServerEnv(); loadTariffFile(tariffPath()); resetEnv(); setEnv({ now: () => Date.parse(AT) }); st = seed(AT); });

it("the free time running out is warned on a file declared and not released yet", () => {
  // (SF-26-0377: filed in MicroClear, arrived, not released)
  const s = st.shipments.find((x) => x.id === "SF-26-0377")!;
  expect(s.declaration.release).toBeUndefined();
  s.freeUntil = new Date(Date.parse(AT) + 2 * DAY).toISOString();
  delete s.freeWarned;
  const had = new Set(st.notices.map((n) => n.id));
  COMMANDS.remindDue(st, { org: "sila", person: "" }, undefined, true);
  const warned = st.notices.filter((n) => !had.has(n.id) && n.org === s.importer && /free time/i.test(n.title.en + n.body.en));
  expect(warned.length).toBeGreaterThan(0);
});

it("(control) the same warning on a file not declared yet", () => {
  const s = st.shipments.find((x) => x.id === "SF-26-0418")!;
  s.freeUntil = new Date(Date.parse(AT) + 2 * DAY).toISOString();
  delete s.freeWarned;
  const had = new Set(st.notices.map((n) => n.id));
  COMMANDS.remindDue(st, { org: "sila", person: "" }, undefined, true);
  expect(st.notices.filter((n) => !had.has(n.id) && n.org === s.importer && /free time/i.test(n.title.en + n.body.en)).length).toBeGreaterThan(0);
});
