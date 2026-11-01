import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { isOpen } from "@core/engine";
import { resetEnv } from "@core/env";
import { canStateUninsured } from "@core/policy";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { customsValue } from "@core/value";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Where the terms of sale leave the insurance to the buyer (EXW, FCA, FAS, FOB, CFR, CPT), customs adds the premium the
// buyer paid to the value, and nothing where it took no cover (GCC Common Customs Law, Rules of Implementation on value,
// general provisions 5). The importer gives its certificate, or states the goods travel uninsured; under a letter of
// credit its bank has it insure, so the statement isn't offered there.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const importerOf = (s: Shipment) => ({ org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer && !p.left)!.id });
const buyerInsures = (s: Shipment) => /^(EXW|FCA|FAS|FOB|CFR|CPT)/.test((s.incoterm ?? "").toUpperCase());
const item = (s: Shipment) => s.checklist.find((i) => i.rule === "T-INSBUYER");

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("the importer's insurance under the buyer's terms", () => {
  it("is asked of the importer where its terms leave the insurance to it, and only there", () => {
    const open = st.shipments.filter((s) => !s.cancelled && s.declaration.state === "not_ready");
    expect(open.some(buyerInsures)).toBe(true);
    for (const s of open) {
      const it = item(s);
      if (buyerInsures(s)) { expect(it?.owner).toBe(s.importer); expect(it?.type).toBe("INSCERT"); }
      else expect(it).toBeUndefined();
      // never two insurance items on one file
      expect(s.checklist.filter((i) => i.type === "INSCERT").length).toBeLessThanOrEqual(1);
    }
  });

  it("comes off once the importer states the goods travel uninsured, and back when it takes that back", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && x.payment !== "lc" && !x.cancelled && x.declaration.state === "not_ready" && isOpen(item(x) ?? ({ state: "checked" } as never)) && !item(x)?.doc)!;
    expect(s).toBeDefined();
    const a = importerOf(s);
    expect(canStateUninsured(st, s, a)).toBe(true);
    COMMANDS.stateUninsured(st, a, s.id);
    const after = st.shipments.find((x) => x.id === s.id)!;
    expect(item(after)).toBeUndefined();
    expect(after.uninsured?.by).toBe(a.person);
    expect(after.events.at(-1)?.action.en).toMatch(/travel uninsured/);
    expect(customsValue(st, after).insurance).toMatchObject({ state: "none", kwd: 0, uninsured: true });
    // said once
    expect(() => COMMANDS.stateUninsured(st, a, s.id)).toThrow();
    COMMANDS.stateUninsured(st, a, s.id, false);
    const back = st.shipments.find((x) => x.id === s.id)!;
    expect(back.uninsured).toBeUndefined();
    expect(item(back)?.state).toBe("to_submit");
  });

  it("is the importer's word alone, and not under a letter of credit", () => {
    const s = st.shipments.find((x) => buyerInsures(x) && !x.cancelled && x.declaration.state === "not_ready" && !!item(x) && !item(x)!.doc)!;
    const other = Object.values(st.people).find((p) => p.org === s.exporter && !p.left);
    if (other) expect(() => COMMANDS.stateUninsured(st, { org: s.exporter, person: other.id }, s.id)).toThrow();
    s.payment = "lc";
    expect(canStateUninsured(st, s, importerOf(s))).toBe(false);
    expect(() => COMMANDS.stateUninsured(st, importerOf(s), s.id)).toThrow();
  });
});
