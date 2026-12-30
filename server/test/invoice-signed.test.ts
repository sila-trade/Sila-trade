import { beforeAll, describe, expect, it } from "vitest";
import { certifiesOrigin, isAsk, ruleApplies, runChecks } from "@core/engine";
import { RULES } from "@core/catalog";
import type { Doc, Shipment, State } from "@core/types";
import { boot, fresh } from "./audit-r3-3/kit";

// An invoice standing for the certificate of origin (Customs Instruction 43/2024) is one its exporter signed and stamped,
// stating the goods' origin: where its sender hasn't ticked that it is, the file says so, never bars (audit 228 KDT-05).
// Held over every invoice of every seeded file, ticked and not.

beforeAll(() => { boot(); });

describe("the invoice's signature, stamp and statement of origin, over every invoice", () => {
  it("is said exactly where the invoice stands for the certificate and its sender hasn't ticked it, and never bars", () => {
    const coo = RULES.find((r) => r.id === "O-COO-INV")!;
    let stands = 0;
    for (const s0 of fresh().shipments)
      for (const ticked of [false, true]) {
        const st0 = fresh(), st = { ...st0, docs: { ...st0.docs } } as State, s = structuredClone(st0.shipments.find((x) => x.id === s0.id)!) as Shipment;
        st.shipments = st0.shipments.map((x) => (x.id === s.id ? s : x));
        const invs = s.checklist.filter((i) => i.type === "INV" && !i.question && !isAsk(i) && !!i.doc && !!st.docs[i.doc]);
        for (const i of invs) st.docs[i.doc!] = { ...st.docs[i.doc!], originCertified: ticked } as Doc;
        const said = new Set(runChecks(st, s).filter((c) => c.key === "invoice-signed").flatMap((c) => { expect(c.state).toBe("warn"); expect(c.ban).toBeFalsy(); return c.docs; }));
        for (const i of invs) {
          const d = st.docs[i.doc!], hasCoo = s.checklist.some((x) => x.type === "COO" && x.part === i.part && !x.question && !isAsk(x));
          const standing = ruleApplies(coo, { ...s, invoiceUncertified: true }) && certifiesOrigin(d, s) && !hasCoo;
          if (standing) stands++;
          expect(said.has(d.id), `${s.id} ${d.id} ticked ${ticked}`).toBe(standing && !ticked);
        }
      }
    expect(stands).toBeGreaterThan(0);
  });
});
