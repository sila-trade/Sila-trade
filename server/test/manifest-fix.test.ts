import { beforeAll, describe, expect, it } from "vitest";
import { isDeclared, manifestFiled, manifestToFix, recheck } from "@core/engine";
import { CARRIAGE_TYPES } from "@core/catalog";
import { MANIFEST_FIX, type Shipment, type State } from "@core/types";
import { boot, fresh } from "./audit-r3-3/kit";

// A transport document sent back once the vessel's manifest is likely filed (four days or less before arrival by sea, or
// its correction marked): its reason says the manifest is the carrier's agent's to correct, and the correction is the
// forwarder's or the agent's to mark until customs accepts it (audit 228 KDT-07, the owner). Never a block, never a charge.

beforeAll(() => { boot(); });
const DAY = 86_400_000;
const on = (id: string) => {
  const st0 = fresh(), st = { ...st0 } as State, s = structuredClone(st0.shipments.find((x) => x.id === id)!) as Shipment;
  st.shipments = st0.shipments.map((x) => (x.id === s.id ? s : x));
  return { st, s };
};
const NOTE = /Customs Instruction 25\/2021/;

describe("the manifest's correction, over every seeded file", () => {
  it("is likely filed by sea four days or less before arrival, or once marked; never by air or land", () => {
    const now = Date.parse("2026-12-01T09:00:00Z");
    for (const mode of ["sea", "air", "land"] as const)
      for (const days of [-1, 0, 3, 4, 5, 10, undefined])
        for (const fix of [undefined, ...MANIFEST_FIX]) {
          const s = { mode, eta: days === undefined ? undefined : new Date(now + days * DAY).toISOString(), manifestFix: fix && { state: fix, ref: "M1", at: "", by: "", org: "" } };
          expect(manifestFiled(s, now), `${mode} ${days} ${fix}`).toBe(mode === "sea" && (!!fix || (days !== undefined && days <= 4)));
        }
  });
  it("puts the note on a transport document sent back exactly when the manifest is likely filed, and the mark only until accepted", () => {
    let n = 0;
    for (const id of fresh().shipments.map((x) => x.id))
      for (const fix of [undefined, ...MANIFEST_FIX]) {
        const { st, s } = on(id);
        if (s.mode !== "sea" || isDeclared(s)) continue;
        const it = s.checklist.find((i) => CARRIAGE_TYPES.includes(i.type) && !!i.doc && !i.returnedBy && (i.state === "checked" || i.state === "needs_correction"));
        if (!it) continue;
        // send the transport document back: its consignee is not the importer
        const d = st.docs[it.doc!];
        st.docs = { ...st.docs, [d.id]: { ...d, consignee: "Someone else entirely" } as typeof d };
        if (fix) s.manifestFix = { state: fix, ref: "MC-1", at: "", by: "", org: "" };
        recheck(st, s);
        const back = s.checklist.find((i) => i.doc === it.doc)!;
        if (back.state !== "needs_correction") continue;
        const filed = manifestFiled(s);
        expect(NOTE.test(back.reason!.en), `${id} ${fix}`).toBe(filed);
        expect(!!manifestToFix(s), `${id} ${fix}`).toBe(filed && fix !== "accepted");
        if (fix && filed) expect(back.reason!.en).toContain("MC-1");
        n++;
      }
    expect(n).toBeGreaterThan(0);
  });
});
