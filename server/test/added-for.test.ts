import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { addsFor } from "@core/procedure";
import { seed } from "@core/seed";
import type { Doc, State } from "@core/types";
import { seesDoc } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// A party in the chain that won't use its link or register (the owner's call of 13 October): the importer, or its
// broker, adds that party's document as it had it outside Sila. It is recorded as added for that party, signed by
// whoever added it, and the checks say it isn't signed by its issuer. An eBL with no shipping agent on the file is
// surrendered to the line that issued it.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const OPEN = { mode: "sea" as const, country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["940330100000"], payment: "open" as const };
let st: State;
// the broker takes on the shipment its client asked it to clear
const take = (id: string) => { const s = st.shipments.find((x) => x.id === id)!; if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, { org: s.awaitingBroker, person: Object.values(st.people).find((p) => p.org === s.awaitingBroker && !p.left)!.id }, id); return id; };
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const brokerOf = (id: string) => ({ org: file(id).broker!, person: Object.values(st.people).find((p) => p.org === file(id).broker)!.id });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("a document added for a party that won't use its link", () => {
  it("is added by the importer as received outside Sila: issued by the supplier, unsigned by it, and the checks say so", () => {
    const id = take(COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab" }) as string);
    const inv = file(id).checklist.find((i) => i.type === "INV")!;
    expect(inv.owner).toBe("ningbo");
    expect(addsFor(st, file(id), imp, inv)).toBe(true);
    COMMANDS.submitDocument(st, imp, id, inv.key, { name: "inv.pdf", size: 1000 }, "member", undefined, { number: "NB-INV-77" });
    const d = st.docs[file(id).checklist.find((i) => i.key === inv.key)!.doc!];
    expect(d).toMatchObject({ submittedBy: "gulf", issuer: "ningbo", addedFor: "ningbo" });
    expect(file(id).events.some((e) => /received outside Sila, added and signed by/.test(e.action.en))).toBe(true);
    const check = file(id).checks.find((c) => c.key === "issuer")!;
    expect(check.state).toBe("warn");
    expect(check.detail.en).toMatch(/received outside Sila and added by Gulf Horizon Trading for .*not signed by its issuer/);
    // the supplier sees on its link that its invoice is in, added for it
    expect(seesDoc(st, file(id), "ningbo", d.id)).toBe(true);
  });

  it("is the importer's or its broker's to add, never another link party's, and never an eBL or the appointment", () => {
    const id = take(COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab", forwarder: "wafra", incoterm: "FOB China" }) as string);
    const s = file(id);
    const inv = s.checklist.find((i) => i.type === "INV")!;
    const fwd = { org: "wafra", person: Object.values(st.people).find((p) => p.org === "wafra")!.id };
    expect(addsFor(st, s, brokerOf(id), inv)).toBe(true);
    expect(addsFor(st, s, fwd, inv)).toBe(false);
    expect(() => COMMANDS.submitDocument(st, fwd, id, inv.key, { name: "inv.pdf", size: 1000 }, "link", undefined, { number: "X" })).toThrow(expect.objectContaining({ code: "not_yours" }));
    expect(addsFor(st, s, imp, { ...inv, type: "EBL" })).toBe(false);
    expect(addsFor(st, s, imp, { ...inv, type: "MANDATE" })).toBe(false);
    // the importer's own item is just its own
    const own = s.checklist.find((i) => i.owner === "gulf");
    if (own) expect(addsFor(st, s, imp, own)).toBe(false);
  });
});

describe("an eBL with no shipping agent on the file", () => {
  it("is surrendered to the line that issued it", () => {
    const FILE = "SF-26-0415";
    const f = st.shipments.find((x) => x.id === FILE)!;
    for (const o of ["kap", "siam", "pearl"]) st.orgs[o].eblTerms = AT;
    const base = st.docs[f.checklist.find((i) => i.type === "BL")!.doc!];
    const doc: Doc = { ...base, id: "d-ebl-x", type: "EBL", number: "PGL-EBL-X" };
    doc.ebl = { carrier: "pearl", form: "to_order", state: "active", holder: "kap", platform: { en: "Sila", ar: "صلة" }, steps: [{ at: AT, kind: "issued", by: "pearl", to: "kap" }] };
    st.docs[doc.id] = doc; f.docs.push(doc.id);
    f.agent = undefined;
    // the real product, where no demo agent stands in
    setEnv({ fabricate: false });
    COMMANDS.surrenderEbl(st, { org: "kap", person: "p-kap" }, FILE, doc.id);
    expect(st.docs[doc.id].ebl).toMatchObject({ state: "surrendering", holder: "kap", ask: { why: "delivery", to: "pearl" } });
    COMMANDS.answerSurrender(st, { org: "pearl", person: "p-pearl" }, FILE, doc.id, true);
    expect(st.docs[doc.id].ebl).toMatchObject({ state: "surrendered", holder: "pearl" });
  });

  it("goes to the file's shipping agent once it is on Sila, and to the line while it isn't", () => {
    const FILE = "SF-26-0415";
    const f = st.shipments.find((x) => x.id === FILE)!;
    for (const o of ["kap", "siam", "pearl"]) st.orgs[o].eblTerms = AT;
    const base = st.docs[f.checklist.find((i) => i.type === "BL")!.doc!];
    const doc: Doc = { ...base, id: "d-ebl-y", type: "EBL", number: "PGL-EBL-Y" };
    doc.ebl = { carrier: "pearl", form: "to_order", state: "active", holder: "kap", platform: { en: "Sila", ar: "صلة" }, steps: [{ at: AT, kind: "issued", by: "pearl", to: "kap" }] };
    st.docs[doc.id] = doc; f.docs.push(doc.id);
    // an agent named by e-mail, working from its link: not on Sila yet
    st.orgs["gga"] = { ...st.orgs.gma, id: "gga", member: false };
    f.agent = "gga";
    setEnv({ fabricate: false });
    COMMANDS.surrenderEbl(st, { org: "kap", person: "p-kap" }, FILE, doc.id);
    expect(st.docs[doc.id].ebl).toMatchObject({ state: "surrendering", ask: { to: "pearl" } });
    COMMANDS.answerSurrender(st, { org: "pearl", person: "p-pearl" }, FILE, doc.id, false, "Freight unpaid");
    expect(st.docs[doc.id].ebl).toMatchObject({ state: "active", holder: "kap" });
    // registered: the importer surrenders it to the agent, which issues the delivery order on it
    st.orgs.gga.member = true;
    COMMANDS.surrenderEbl(st, { org: "kap", person: "p-kap" }, FILE, doc.id);
    expect(st.docs[doc.id].ebl).toMatchObject({ state: "surrendering", ask: { to: "gga" } });
    st.people["p-gga"] = { ...st.people["p-gma"], id: "p-gga", org: "gga" };
    COMMANDS.answerSurrender(st, { org: "gga", person: "p-gga" }, FILE, doc.id, true);
    expect(st.docs[doc.id].ebl).toMatchObject({ state: "surrendered", holder: "gga" });
  });
});
