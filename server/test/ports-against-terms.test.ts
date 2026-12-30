import { beforeAll, describe, expect, it } from "vitest";
import { againstTerms } from "@core/bank";
import { runChecks } from "@core/engine";
import { TRANSPORT_ITEMS } from "@core/catalog";
import { INCOTERMS } from "@core/incoterms";
import type { Doc, Shipment, State } from "@core/types";
import { boot, fresh } from "./audit-r3-3/kit";

// Where the transport document loaded and discharged the goods, against the contract and the credit (audit 228
// KDT-03): under FOB or FAS the named place is where the goods are loaded, and a document loading them elsewhere is
// said; a credit's ports (fields 44E, 44F) are examined against the document's, "any port in …" the bank's to read.
// Warnings, never a bar: no law of Kuwait turns on the port of loading. Held over every rule and every case of the ports.

beforeAll(() => { boot(); });
const B = (x: string) => ({ en: x, ar: x });

describe("the ports, against the terms and the credit, over every case", () => {
  // (a place named in one script and a port in the other is no difference Sila can be sure of: said only where it is)
  it("says a port of loading other than the FOB or FAS named place, and nothing under any other rule", () => {
    for (const rule of INCOTERMS)
      for (const place of ["Ningbo", "نينغبو"])
      for (const loaded of ["Ningbo", "Shanghai"]) {
        const st0 = fresh(), s0 = st0.shipments.find((x) => x.checklist.some((i) => TRANSPORT_ITEMS.includes(i.type) && i.doc))!;
        const st = { ...st0, docs: { ...st0.docs } } as State, s = { ...structuredClone(s0), incoterm: `${rule} ${place}`, termsCode: undefined } as Shipment;
        const tid = s.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type) && i.doc)!.doc!;
        st.docs[tid] = { ...st.docs[tid], pol: B(loaded), polCode: undefined } as Doc;
        const said = runChecks(st, s).some((c) => c.key === "named-port");
        expect(said, `${rule} ${place} ${loaded}`).toBe(/^(FOB|FAS)$/.test(rule) && place === "Ningbo" && loaded !== "Ningbo");
      }
  });
  it("examines each port the credit names against the document's: the same, another, or any port the bank reads", () => {
    for (const field of ["pol", "pod"] as const)
      for (const want of [undefined, "Ningbo", "Any port in China"])
        for (const has of [undefined, "Ningbo", "Shanghai"]) {
          const st0 = fresh(), s0 = st0.shipments.find((x) => x.payment === "lc" && x.checklist.some((i) => TRANSPORT_ITEMS.includes(i.type) && i.doc))!;
          const st = { ...st0, docs: { ...st0.docs } } as State, s = structuredClone(s0) as Shipment;
          const kid = s.checklist.find((i) => i.type === "LC" && i.doc)?.doc ?? s.docs.find((d) => st.docs[d]?.type === "LC")!;
          const tid = s.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type) && i.doc)!.doc!;
          st.docs[kid] = { ...st.docs[kid], pol: undefined, pod: undefined, ...(want ? { [field]: B(want) } : {}) } as Doc;
          st.docs[tid] = { ...st.docs[tid], [field]: has ? B(has) : undefined } as Doc;
          const row = againstTerms(st, s).find((r) => r.label.en.includes(field === "pol" ? "(44E)" : "(44F)")), at = `${field} ${want ?? "-"} ${has ?? "-"}`;
          if (!want || !has) { expect(row, at).toBeUndefined(); continue; }
          expect(row?.ok, at).toBe(want === has ? true : /any/i.test(want) ? null : false);
        }
  });
});
