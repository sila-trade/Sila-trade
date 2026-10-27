import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The supplier's forwarder sending its documents (docs/build/WORKFLOW-GAPS.md §5.2, row 17): from its link, the
// supplier hands its document request to its forwarder at origin, which sends the supplier's shipping documents for it,
// as received from it; the documents stay the supplier's (it issued them), and the supplier can take the request back.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, sup = { org: "ningbo", person: "p-chen" };
let st: State, now = Date.parse(AT);
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const req = (id: string, org: string) => st.requests.find((r) => r.shipment === id && r.to === org && r.state === "open");
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
function planOf(org: string, id: string) {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, now, words as never);
}
const open = () => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30" }) as string;
  COMMANDS.submitDocument(st, sup, id, item(id, "PROFORMA").key, pdf("pi"), "link", undefined, { number: "PI-1", currency: "USD", total: 9000 });
  return id;
};
const handOver = (id: string) => COMMANDS.handToForwarder(st, sup, id, { name: "Ningbo Ocean Link Logistics", email: "ops@oceanlink.example", country: "CN" });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); now = Date.parse(AT); setEnv({ fabricate: false, now: () => now }); st = seed(AT); });

describe("the supplier's forwarder sending its documents", () => {
  it("the supplier hands its request over; the forwarder sends its documents for it, as the supplier's", () => {
    const id = open();
    handOver(id);
    const fwd = file(id).sellerAgent!.org;
    expect(st.orgs[fwd].name.en).toBe("Ningbo Ocean Link Logistics");
    // the forwarder's request carries what the supplier owes; the supplier waits on it, and may take it back
    expect(req(id, fwd)?.keys).toEqual(expect.arrayContaining([item(id, "INV").key, item(id, "PL").key]));
    expect(planOf("ningbo", id)).toMatchObject({ tone: "wait", title: "Ningbo Ocean Link Logistics sends your documents for you" });
    expect(planOf(fwd, id)).toMatchObject({ tone: "do" });
    expect(planOf(fwd, id).title).toMatch(/for Ningbo Everbright Lighting$/);
    // sent by the forwarder, the invoice stays the supplier's: issued by it, sent for it
    const by = { org: fwd, person: Object.values(st.people).find((p) => p.org === fwd)!.id };
    COMMANDS.submitDocument(st, by, id, item(id, "INV").key, pdf("inv"), "link", undefined, { number: "INV-1", currency: "USD", total: 9000 });
    const inv = st.docs[item(id, "INV").doc!];
    expect(inv).toMatchObject({ issuer: "ningbo", submittedBy: fwd, addedFor: "ningbo" });
    // not the proforma, nor anyone else's documents
    expect(() => COMMANDS.submitDocument(st, by, id, item(id, "MANDATE").key, pdf("m"), "link")).toThrow(expect.objectContaining({ code: "not_yours" }));
  });

  it("the supplier takes the request back, and sends the rest itself", () => {
    const id = open();
    handOver(id);
    const fwd = file(id).sellerAgent!.org;
    COMMANDS.takeBackFromForwarder(st, sup, id);
    expect(file(id).sellerAgent).toBeUndefined();
    expect(req(id, fwd)?.keys ?? []).not.toContain(item(id, "INV").key);
    expect(planOf("ningbo", id).tone).toBe("do");
    const by = { org: fwd, person: Object.values(st.people).find((p) => p.org === fwd)!.id };
    expect(() => COMMANDS.submitDocument(st, by, id, item(id, "INV").key, pdf("inv"), "link")).toThrow(expect.objectContaining({ code: "not_yours" }));
    // only the supplier hands its request over, and to a forwarder
    expect(() => COMMANDS.handToForwarder(st, imp, id, "wafra")).toThrow(expect.objectContaining({ code: "not_yours" }));
  });
});
