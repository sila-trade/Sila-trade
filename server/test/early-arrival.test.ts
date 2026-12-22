import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { kwDay } from "../../web/src/lib/format";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { canDate, canRecordRelease } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// After the filing, the importer records the day its goods arrived, which its release waits on (audit t3b-08): a truck in
// a day before its expected date left the importer with no "Mark as released" and no way to move the arrival, only the
// broker could. The ship date stays the carrier's, its agent's or the broker's to correct (policy.ts datesClosedTo).

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0377";
let st: State, now = Date.parse(AT);
const as = (person: string) => ({ org: st.people[person].org, person });
const file = () => st.shipments.find((s) => s.id === FILE)!;
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
function planOf(org: string) {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === FILE)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  const me = { ws: "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: false, st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, now, words as never);
}

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, sandbox: true, now: () => now }); st = seed(AT); });

describe("an early arrival after the filing", () => {
  it("the importer moves the arrival to the day the goods came, and marks the release", () => {
    const s = file(), imp = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer && !p.left)!.id };
    expect(s.declaration.state).toBe("filed");
    // (expected a few days on: the goods came in today)
    s.eta = new Date(now + 3 * 86_400_000).toISOString();
    expect(canRecordRelease(st, imp, s)).toBe(false);
    expect(canDate(s, imp)).toBe(true);
    expect(planOf(s.importer).secondary).toMatchObject({ kind: "dates", label: "Change the arrival date" });
    // (the ship date stays the carrier's to correct)
    expect(() => COMMANDS.updateDates(st, imp, FILE, "2026-09-20T06:00:00.000Z")).toThrow(/carrier/);
    COMMANDS.updateDates(st, imp, FILE, s.etd, new Date(now).toISOString());
    expect(kwDay(s.eta!)).toBe("2026-10-01");
    expect(canRecordRelease(st, imp, s)).toBe(true);
    // (the supplier, on a filed file, still moves neither)
    expect(canDate(s, as("p-chen"))).toBe(false);
  });
});
