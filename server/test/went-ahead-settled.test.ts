import { describe, expect, it } from "vitest";
import { seed } from "@core/seed";
import { resetEnv, setEnv } from "@core/env";
import { openNow } from "@core/procedure";
import { wentAheadRows } from "@core/went-ahead";
const b = (en: string, ar: string) => ({ en, ar });

// Run C7 (14 December): the supplier sent the phytosanitary certificate before the importer's PAAF import permit it is
// made from was in. Once the permit was in, the importer's page still listed the certificate under "Steps taken with
// something still open", the permit's absence its open item. What a later step settles leaves the list; the history keeps it.

describe("a step taken past something a later step settles", () => {
  const setup = () => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0389")!;
    const permit = s.checklist.find((i) => i.type === "PAAF")!;
    const was = permit.state;
    permit.state = "to_submit";
    s.wentAhead = [{ step: "submit:PHYTO", type: "PHYTO", at: "2026-10-01T09:00:00.000Z", org: s.exporter, by: "x",
      open: [{ code: "made_from", reason: b("The phytosanitary certificate is made from the import permit (PAAF), which isn't in yet", "-") }, { code: "other_flag", reason: b("Something else", "-") }] }];
    return { st, s, permit, was };
  };
  it("is listed while what it went past is still open", () => {
    const { st, s } = setup();
    expect(openNow(st, s, s.wentAhead![0]).map((o) => o.code)).toEqual(["made_from", "other_flag"]);
  });
  it("drops what is settled since, keeps what isn't, and leaves the list once nothing is open", () => {
    const { st, s, permit, was } = setup();
    permit.state = was;
    expect(openNow(st, s, s.wentAhead![0]).map((o) => o.code)).toEqual(["other_flag"]);
    s.wentAhead![0].open = s.wentAhead![0].open.filter((o) => o.code === "made_from");
    expect(wentAheadRows(st, s, (w) => openNow(st, s, w))).toEqual([]);
    // (the record itself is kept: the history and the file still say what was open when it went ahead)
    expect(s.wentAhead![0].open).toHaveLength(1);
  });
});

// Run C26 (16 December): a house air waybill named the importer as consignee under a D/A collection. The draft paid and
// the proceeds remitted, the supplier's page still listed it under "Steps taken with something still open". The risk it
// warned of ends once the seller is paid through the banks; a collection returned unpaid keeps it.
describe("goods consigned to the importer under a collection", () => {
  const setup = (kind: "paid" | "remitted" | "returned" | "accepted") => {
    resetEnv();
    const st = seed("2026-10-01T09:00:00.000Z");
    setEnv({ fabricate: false });
    const s = st.shipments.find((x) => x.id === "SF-26-0389")!;
    s.payment = "cad"; s.bank = "qibla";
    s.wentAhead = [{ step: "consigned", type: "AWB", at: "2026-10-01T09:00:00.000Z", org: s.exporter, by: "x",
      open: [{ code: "consigned_to_buyer", reason: b("The air waybill names the importer as consignee", "-") }] }];
    st.bankSets = [...(st.bankSets ?? []), { id: "BS-T", shipment: s.id, org: s.exporter, to: "qibla", docs: [], acts: [{ kind, at: "2026-10-02T09:00:00.000Z" }] } as never];
    return { st, s };
  };
  it("stays listed until the seller is paid, and while the documents came back unpaid", () => {
    for (const k of ["accepted", "returned"] as const) { const { st, s } = setup(k); expect(openNow(st, s, s.wentAhead![0])).toHaveLength(1); }
  });
  it("leaves the list once the draft is paid or the proceeds remitted", () => {
    for (const k of ["paid", "remitted"] as const) { const { st, s } = setup(k); expect(wentAheadRows(st, s, (w) => openNow(st, s, w))).toEqual([]); }
  });
});
