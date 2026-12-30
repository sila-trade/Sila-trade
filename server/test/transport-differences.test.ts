import { beforeAll, describe, expect, it } from "vitest";
import { isAsk, linesOf, runChecks } from "@core/engine";
import { POSTS, TRANSPORT_ITEMS } from "@core/catalog";
import type { Doc, Shipment, State } from "@core/types";
import { boot, fresh } from "./audit-r3-3/kit";

// What a broker or customs sends a transport document back for, said as warnings (audit 228 KDT-08, the owner): a
// container's check digit (ISO 6346), the delivery order's containers against the transport document's, and a certificate
// of origin issued neither where the goods are from nor where they ship from. Held over every seeded file.

beforeAll(() => { boot(); });
const files = () => fresh().shipments.map((s) => s.id);
const on = (id: string) => {
  const st0 = fresh(), st = { ...st0, docs: { ...st0.docs } } as State, s = structuredClone(st0.shipments.find((x) => x.id === id)!) as Shipment;
  st.shipments = st0.shipments.map((x) => (x.id === s.id ? s : x));
  return { st, s };
};

describe("the transport differences that matter to the release, over every seeded file", () => {
  it("says a certificate of origin issued in a third country, never one issued where the goods are from or ship from", () => {
    let n = 0;
    for (const id of files())
      for (const where of ["origin", "from", "third"] as const) {
        const { st, s } = on(id);
        const it = s.checklist.find((i) => i.type === "COO" && !i.question && !isAsk(i) && !!i.doc);
        const origins = [...new Set(linesOf(s).map((l) => l.origin).filter((c): c is string => !!c))];
        if (!it || !origins.length) continue;
        const d = st.docs[it.doc!];
        const third = ["JP", "BR", "MX", "NO"].find((c) => !origins.includes(c) && c !== s.origin.country)!;
        st.docs[d.id] = { ...d, issuedIn: where === "origin" ? origins[0] : where === "from" ? s.origin.country : third } as Doc;
        const said = runChecks(st, s).filter((c) => c.key === "coo-country");
        const claim = d.form === "gcc" || d.form === "arab";
        expect(said.length, `${id} ${where}`).toBe(where === "third" && !claim ? 1 : 0);
        for (const c of said) { expect(c.state).toBe("warn"); expect(c.ban).toBeFalsy(); }
        n++;
      }
    expect(n).toBeGreaterThan(0);
  });
  it("says the delivery order's other containers, and sends it back only for another bill or consignee", () => {
    let n = 0;
    for (const id of files())
      for (const boxes of ["same", "other"] as const) {
        const { st, s } = on(id);
        const tr = s.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type) && !!i.doc), order = s.checklist.find((i) => i.type === "DO" && !!i.doc);
        if (!tr || !order) continue;
        const t = st.docs[tr.doc!], theirs = t.container ?? s.refs.container;
        if (!theirs) continue;
        st.docs[order.doc!] = { ...st.docs[order.doc!], releases: t.number, consignee: s.importer, container: boxes === "same" ? theirs : "MSKU1234565" } as Doc;
        const c = runChecks(st, s).find((x) => x.key === "delivery-order")!;
        expect(c.state, `${id} ${boxes}`).toBe(boxes === "same" ? "pass" : "warn");
        n++;
      }
    expect(n).toBeGreaterThan(0);
  });
  it("says containers to a port that takes none, at every post, and nothing else", () => {
    let n = 0;
    for (const id of files())
      for (const post of Object.keys(POSTS))
        for (const boxes of ["", "MSKU1234565"]) {
          const { st, s } = on(id);
          const tr = s.checklist.find((i) => TRANSPORT_ITEMS.includes(i.type) && !!i.doc);
          s.post = post; s.refs = { ...s.refs, container: boxes || undefined };
          if (tr) st.docs[tr.doc!] = { ...st.docs[tr.doc!], pod: undefined, podCode: undefined, container: boxes || undefined } as Doc;
          const said = runChecks(st, s).filter((c) => c.key === "port-takes");
          const h = POSTS[post].handles;
          expect(said.length, `${id} ${post} ${boxes}`).toBe(s.mode === "sea" && !!h && !h.containers && !!boxes ? 1 : 0);
          for (const c of said) { expect(c.state).toBe("warn"); expect(c.ban).toBeFalsy(); n++; }
        }
    expect(n).toBeGreaterThan(0);
    // (each port's description carries its source and the day it was read)
    for (const p of Object.values(POSTS)) if (p.handles) { expect(p.handles.source).toBeTruthy(); expect(p.handles.at).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
  });
});
