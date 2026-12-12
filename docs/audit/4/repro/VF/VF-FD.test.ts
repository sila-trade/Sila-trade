// Audit 4, VF: the verifier's own reproduction of FD-01, FD-02, FD-03, FD-04 and FD-06, from the cards' text.
// Run: cd server && npx vitest run test/zz-audit4/VF/VF-FD.test.ts
import fs from "node:fs";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { formRequires } from "@core/agency";
import { invoiceStatesUnderCredit } from "@core/bank";
import { billOfTitle, stageName } from "@core/catalog";
import { filedInCustoms, stage } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { submitBlockers } from "@core/procedure";
import { seed } from "@core/seed";
import type { Shipment, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { FORM } from "../../form";

const AT = "2026-10-01T09:00:00.000Z";
const OUT = "/home/user/audit4/docs/audit/4/repro/VF/VF-FD.out.txt";
const log = (s: string) => fs.appendFileSync(OUT, s + "\n");
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const code = (f: () => unknown) => { try { f(); return "none"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };
beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); fs.writeFileSync(OUT, ""); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("FD-01: the delivery order under a multimodal bill held at the bank", () => {
  const open = (more: Partial<NewShipment>) => COMMANDS.createShipment(st, imp, { country: "CN", exporter: "ningbo", currency: "USD", codes: ["940542000000"], share: true, broker: "mirqab",
    bank: "nbk", multimodal: true, etd: "2026-10-05", eta: "2026-11-02", ...more } as NewShipment) as string;
  for (const pay of [{ payment: "cad", collection: "dp" }, { payment: "cad", collection: "da" }, { payment: "lc" }] as Partial<NewShipment>[])
    it(`${pay.payment}/${pay.collection ?? ""}: by sea held, by air into the airport held as well`, () => {
      const sea = open({ ...pay, mode: "sea", post: "shuwaikh", billKind: "paper", incoterm: "CIF Shuwaikh" });
      const air = open({ ...pay, mode: "air", post: "airport", incoterm: "CIP Kuwait" });
      const codes = (id: string) => { const s = file(id), d = s.checklist.find((i) => i.type === "DO"); return d ? submitBlockers(st, s, imp, d).map((b) => b.code) : ["no DO item"]; };
      log(`FD-01 ${pay.payment}/${pay.collection ?? ""}: sea ${file(sea).id} title ${billOfTitle(file(sea))} ${codes(sea).join(",")} | air ${file(air).id} title ${billOfTitle(file(air))} ${codes(air).join(",")}`);
      expect(codes(sea)).toContain("bill_at_bank");
      expect(codes(air)).toContain("bill_at_bank");
    });
});

describe("FD-02: closing a file whose declaration is approved and not filed", () => {
  const approvedUnfiled = () => {
    const s = st.shipments.find((x) => x.id === "SF-26-0361")!;
    s.declaration = { ...s.declaration, state: "approved" } as Shipment["declaration"];
    for (const k of ["tempNo", "filedAt", "release"]) delete (s.declaration as Record<string, unknown>)[k];
    return s;
  };
  it("the broker is refused before filing; the importer may close", () => {
    const s = approvedUnfiled();
    const broker = { org: s.broker!, person: Object.values(st.people).find((p) => p.org === s.broker)!.id };
    const importer = { org: s.importer, person: Object.values(st.people).find((p) => p.org === s.importer)!.id };
    const byImporter = code(() => COMMANDS.cancelShipment(structuredClone(st), importer, s.id, "the order fell through"));
    const byBroker = code(() => COMMANDS.cancelShipment(st, broker, s.id, "goods refused"));
    log(`FD-02 ${s.id} approved, filed ${filedInCustoms(s)}: importer ${byImporter}; broker ${byBroker}; cancelled ${!!s.cancelled}; reads "${stageName(s, stage(s)).en}"`);
    expect(byImporter).toBe("none");
    expect(byBroker).not.toBe("none");
  });
});

describe("FD-03: a bank's act with no reference of its own", () => {
  const FILE = "SF-26-0415", bank = { org: "qibla", person: "p-dalal" };
  for (const accept of [true, false]) it(`the collecting bank ${accept ? "takes on" : "declines"} the collection with an empty reference`, () => {
    setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) + 86_400_000 });
    Object.assign(file(FILE), { payment: "cad", collection: "dp", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" }, bankHold: { bank: "qibla" } });
    const r = code(() => COMMANDS.answerCollection(st, bank, FILE, accept, "  ", accept ? "" : "Not our customer"));
    log(`FD-03 collection ${accept ? "accept" : "decline"} with ref "  ": ${r}; recorded ${JSON.stringify(file(FILE).collecting ?? null)}`);
    expect(r).toBe("no_bank_ref");
  });
  it("the bank declines the financing asked with an empty reference", () => {
    file(FILE).financing = { kind: "trust_receipt", at: AT, by: "p-kap" } as Shipment["financing"];
    const r = code(() => COMMANDS.answerFinancing(st, bank, FILE, false, "", undefined, "Limit reached"));
    log(`FD-03 financing decline with no ref: ${r}; answer ${JSON.stringify(file(FILE).financing?.answer ?? null)}`);
    expect(r).toBe("no_bank_ref");
  });
});

describe("FD-04: the invoice under an issued credit", () => {
  it("a credit issued with its calls only: the invoice's packages and weights are required, said to be the credit's", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh", codes: ["100630000000"], share: true, broker: "mirqab", payment: "lc", billKind: "swb" } as never) as string;
    const lc = file(id).checklist.find((i) => i.type === "LC")!;
    COMMANDS.shareWithBank(st, imp, id, "qibla", [], [lc.key]);
    const bank = file(id).bank!;
    const desk = { org: bank, person: Object.values(st.people).find((p) => p.org === bank)!.id };
    FORM.submitDocument(st, desk, id, lc.key, { name: "lc.pdf", size: 1000 }, "link", undefined, { number: "ILC-VF-1", currency: "USD", total: 30000, validUntil: "2027-04-30", calls: ["INV", "SWB", "COO", "INSCERT"] } as never);
    const lines = [{ hs: "100630000000", desc: { en: "Rice", ar: "أرز" }, qty: 10, unit: "t", unitPrice: 1000, value: 10000, origin: "IN", packages: 0, grossKg: 0, netKg: 0 }];
    const req = formRequires(st, file(id), "INV", { lines } as never);
    log(`FD-04 issued credit calls INV,SWB,COO,INSCERT (no PL, no weight): states ${JSON.stringify(invoiceStatesUnderCredit(st, file(id)))}; required ${req.map((r) => `${r.key} (${r.why.en.slice(0, 60)})`).join("; ")}`);
    expect(req.some((r) => /packages|grossKg|netKg/.test(r.key))).toBe(true);
  });
});

describe("FD-06: the free-time warning by days left on the round's day", () => {
  for (const left of [4, 3, 2, 1, 0]) it(`${left} days left`, () => {
    const T = "2026-12-07T05:00:00.000Z"; setEnv({ fabricate: false, now: () => Date.parse(T) }); st = seed(T);
    const s = st.shipments.find((x) => x.id === "SF-26-0412")!;
    delete (s as { releasedAt?: string }).releasedAt;
    s.freeUntil = new Date(Date.parse(T) + left * 86_400_000).toISOString();
    const n0 = st.notices.length, m0 = st.mails.length;
    COMMANDS.remindDue(st, { org: "sila", person: "system" });
    const warned = !!s.freeWarned; void n0; void m0;
    log(`FD-06 ${left} days left: warned ${warned}`);
    if (left <= 3) expect(warned).toBe(true); else expect(warned).toBe(false);
  });
});

describe("FD-10: a client's team after a person leaves the brokerage", () => {
  it("the left person stays on the team, and the admin's next save (the picker starts from the team) is refused", () => {
    const admin = { org: "mirqab", person: "p-khalid" };
    const m = st.mandates.find((x) => x.importer === "gulf" && x.broker === "mirqab")!;
    COMMANDS.assignClient(st, admin, m.id, ["p-mona"]);
    const notices = st.notices.filter((n) => JSON.stringify(n).includes("p-mona")).length;
    COMMANDS.removeMember(st, admin, "p-mona");
    const after = [...(m.team ?? [])];
    // the picker: picking = m.team (the left person's box is not drawn, so it can't be unticked); the admin ticks another
    const others = Object.values(st.people).filter((p) => p.org === "mirqab" && !p.left && p.id !== "p-khalid").map((p) => p.id);
    const save = code(() => COMMANDS.assignClient(structuredClone(st), admin, m.id, [...after, others[0]]));
    const saveSame = code(() => COMMANDS.assignClient(structuredClone(st), admin, m.id, after));
    log(`FD-10 ${m.id}: notices naming p-mona after assignment ${notices}; team after p-mona left ${JSON.stringify(after)} (left ${st.people["p-mona"].left}); save with another ticked: ${save}; save as it stands: ${saveSame}`);
    expect(after).not.toContain("p-mona");
  });
});
