import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { dueFrom } from "@core/bank";
import { docOn } from "@core/catalog";
import { resetEnv } from "@core/env";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";

// The bank financing the goods (docs/build/READY-PLAN.md step 4), one choice beside the payment through the banks: an
// import loan against a trust receipt, or Murabaha. The importer asks; the bank decides under its own reference (or the
// importer records the bank's decision from its letter); under Murabaha the bank sells the goods it bought to the
// importer before it releases the documents (AAOIFI Shari'ah Standard No. 8).

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0415";
const imp = { org: "kap", person: "p-kap" }, seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" };
let st: State;
const file = (id = FILE) => st.shipments.find((s) => s.id === id)!;
const itemOf = (type: string) => file().checklist.find((i) => i.type === type)!;
const code = (f: () => unknown) => { try { f(); return "none"; } catch (e) { return (e as { code?: string }).code; } };
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
function planOf(org: string, id = FILE) {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, Date.parse(AT), words as never);
}
// the seller presents, the bank takes the documents up and sends its advice
const takenUp = () => {
  const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
  COMMANDS.presentBankSet(st, seller, FILE, set, "");
  COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
  COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1");
  const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
  COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "ADV-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
  COMMANDS.honourCollection(st, imp, FILE, set, undefined, "TR-SIGNED");
  return set;
};

beforeEach(() => { resetEnv(); st = seed(AT); });

describe("financing by the importer's bank", () => {
  it("an import loan against a trust receipt: asked, granted under the bank's reference, the documents released against it", () => {
    COMMANDS.askFinancing(st, imp, FILE, "trust_receipt");
    expect(file().financing).toMatchObject({ kind: "trust_receipt", by: "p-kap" });
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Decide Kuwait Auto Parts' financing" });
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-TR-2610", "2027-01-29");
    expect(file().financing?.answer).toMatchObject({ granted: true, ref: "QB-TR-2610", recordedBy: "qibla" });
    expect(st.notices.some((n) => n.org === "kap" && /grants the financing/.test(n.title.en))).toBe(true);
    // granted, it stays: the importer can't change it any more
    expect(code(() => COMMANDS.askFinancing(st, imp, FILE, "murabaha"))).toBe("not_now");
    const set = takenUp();
    COMMANDS.recordBankAct(st, bank, FILE, set, "released", "QB-REL-1");
    expect(file().bankSettled).toBeTruthy();
  });

  it("Murabaha: the bank sells the goods it bought to the importer before it releases the documents", () => {
    COMMANDS.askFinancing(st, imp, FILE, "murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-77", "2027-03-31");
    const set = takenUp();
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Sell the goods to Kuwait Auto Parts under Murabaha" });
    expect(code(() => COMMANDS.recordBankAct(st, bank, FILE, set, "released", "QB-REL-1"))).toBe("sale_first");
    COMMANDS.recordMurabahaSale(st, bank, FILE, "QB-MRB-77-S");
    expect(file().financing?.sold).toMatchObject({ ref: "QB-MRB-77-S", recordedBy: "qibla" });
    COMMANDS.recordBankAct(st, bank, FILE, set, "released", "QB-REL-1");
    expect(file().bankSettled).toBeTruthy();
  });

  it("Murabaha: the bank sells only once it holds the bill, and nothing goes to the importer before (AAOIFI SS 8 3/1/1, 3/2/4)", () => {
    COMMANDS.askFinancing(st, imp, FILE, "murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-80", "2027-03-31");
    // granted: its day is the Murabaha price's, payable (a deferred sale), not a loan's repaid
    expect(file().events.at(-1)?.action.en).toMatch(/granted Murabaha \(QB-MRB-80\), its price payable by 31 Mar 2027/);
    // the bill is on the file, nothing presented yet: no sale, by the bank or by the importer
    expect(code(() => COMMANDS.recordMurabahaSale(st, bank, FILE, "QB-MRB-80-S"))).toBe("not_now");
    expect(code(() => COMMANDS.recordMurabahaSale(st, imp, FILE, "QB-MRB-80-S"))).toBe("not_now");
    // presented as scans, the originals not in: still none
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    expect(code(() => COMMANDS.recordMurabahaSale(st, bank, FILE, "QB-MRB-80-S"))).toBe("not_now");
    // the goods consigned to the bank aren't released before the sale either
    file().bankHold = { bank: "qibla" };
    expect(code(() => COMMANDS.releaseGoods(st, bank, FILE, "QB-REL-0"))).toBe("sale_first");
    // the originals received: the bank holds the bill, and sells
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-80");
    COMMANDS.recordMurabahaSale(st, bank, FILE, "QB-MRB-80-S");
    expect(file().financing?.sold?.ref).toBe("QB-MRB-80-S");
    COMMANDS.releaseGoods(st, bank, FILE, "QB-REL-80");
    expect(file().bankHold?.released).toBeTruthy();
  });

  it("the financing is the importer's and its bank's; the guarantee, theirs and the agent's and broker's", () => {
    COMMANDS.askFinancing(st, imp, FILE, "murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-81", "2027-03-31");
    file().guarantee = { bank: "qibla", ref: "QB-SG-81", on: AT, at: AT, by: "p-kap" };
    const fin = (org: string) => viewFor(st, org).shipments.find((x) => x.id === FILE);
    expect(fin("kap")?.financing?.answer?.ref).toBe("QB-MRB-81");
    expect(fin("qibla")?.financing?.answer?.ref).toBe("QB-MRB-81");
    for (const org of [file().exporter, file().broker, file().forwarder].filter((x): x is string => !!x)) {
      expect(fin(org)?.financing, org).toBeUndefined();
    }
    expect(fin(file().exporter)?.guarantee).toBeUndefined();
    if (file().broker) expect(fin(file().broker!)?.guarantee).toMatchObject({ ref: "QB-SG-81", bank: undefined });
  });

  it("financed under a credit, the bank's document is its Murabaha contract (or its trust receipt), not a request for payment", () => {
    COMMANDS.askFinancing(st, imp, FILE, "murabaha");
    COMMANDS.answerFinancing(st, bank, FILE, true, "QB-MRB-82", "2027-03-31");
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-82");
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-82");
    expect(planOf("qibla")).toMatchObject({ tone: "do", title: "Send Kuwait Auto Parts your Murabaha contract" });
    expect(planOf("qibla")?.body).toMatch(/agrees it with you and marks it here; then you record your sale and release the documents/);
    // and the document is named so wherever it shows (the file's documents, the public verification)
    expect(docOn(file(), "BANKADV")).toEqual({ en: "Murabaha contract", ar: "عقد المرابحة" });
    expect(docOn({ ...file(), financing: { ...file().financing!, kind: "trust_receipt" } }, "BANKADV").en).toBe("Trust receipt");
    expect(docOn({ ...file(), financing: undefined }, "BANKADV").en).toBe("Bank's request for payment");
  });

  it("a bank not working on Sila: the importer records its decision and its sale from its letters", () => {
    // (the bank never opened its link, nor sent or did anything on the file)
    st.orgs.qibla.member = false;
    for (const r of st.requests) if (r.to === "qibla") delete r.opened;
    for (const id of file().docs) if (st.docs[id]?.submittedBy === "qibla") st.docs[id].submittedBy = "kap";
    COMMANDS.askFinancing(st, imp, FILE, "murabaha");
    expect(code(() => COMMANDS.answerFinancing(st, imp, FILE, true, ""))).toBe("no_ref");
    COMMANDS.answerFinancing(st, imp, FILE, true, "QB-MRB-9");
    expect(file().financing?.answer?.recordedBy).toBe("kap");
    COMMANDS.recordMurabahaSale(st, imp, FILE, "QB-MRB-9-S");
    expect(file().financing?.sold?.recordedBy).toBe("kap");
    // once, under the bank's reference: no second decision
    expect(code(() => COMMANDS.answerFinancing(st, bank, FILE, false, "", undefined, "No"))).toBe("not_now");
  });

  it("declined: the importer settles itself, or asks again", () => {
    COMMANDS.askFinancing(st, imp, FILE, "trust_receipt");
    expect(code(() => COMMANDS.answerFinancing(st, bank, FILE, false, ""))).toBe("no_reason");
    COMMANDS.answerFinancing(st, bank, FILE, false, "", undefined, "The facility limit is used");
    expect(file().financing?.answer).toMatchObject({ granted: false, reason: "The facility limit is used" });
    COMMANDS.askFinancing(st, imp, FILE, "murabaha");
    expect(file().financing).toMatchObject({ kind: "murabaha" });
    expect(file().financing?.answer).toBeUndefined();
    COMMANDS.askFinancing(st, imp, FILE, null);
    expect(file().financing).toBeUndefined();
  });

  it("only through the banks against payment, and only the importer asks", () => {
    const open = (more: Partial<NewShipment>) => COMMANDS.createShipment(st, imp, { mode: "sea", country: "TH", post: "shuwaikh", exporter: "siam", currency: "USD", incoterm: "FOB Bangkok",
      codes: ["940542000000"], share: false, billKind: "paper", ...more } as NewShipment) as string;
    const da = open({ payment: "cad", collection: "da" });
    expect(code(() => COMMANDS.askFinancing(st, imp, da, "trust_receipt"))).toBe("not_now");
    const oa = open({ payment: "open", financing: "murabaha" });
    expect(file(oa).financing).toBeUndefined();
    // asked at opening; the payment moved to open account takes it off
    const lc = open({ payment: "lc", financing: "trust_receipt" });
    expect(file(lc).financing?.kind).toBe("trust_receipt");
    COMMANDS.correctDetails(st, imp, lc, { payment: "open" });
    expect(file(lc).financing).toBeUndefined();
    expect(code(() => COMMANDS.askFinancing(st, seller, FILE, "trust_receipt"))).toBe("not_now");
  });
});
