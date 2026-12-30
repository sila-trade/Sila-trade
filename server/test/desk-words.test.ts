import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { brokerFiles, brokerNextStep, clientsOf } from "@core/broker-words";
import { fileList } from "@core/list-page";
import { liveFiles } from "@core/desk-card";
import { seenByOf, sharedWithWords } from "@core/file-words";
import { isOpen } from "@core/engine";
import { resetEnv } from "@core/env";
import { incotermChoices, incotermTitle } from "@core/incoterm-words";
import { questionTag } from "@core/item-words";
import { originalsRoute } from "@core/originals";
import { nthOf } from "@core/catalog";
import { ANY_MODE_RULE, buyerCarries, INCOTERMS, offeredIncoterms } from "@core/incoterms";
import { seatWords } from "@core/org-words";
import { bankCredit, fromBank, openFor } from "@core/policy";
import { seed } from "@core/seed";
import type { Me, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// What the screens decided and said for themselves until 9 November, now in the rules core: the broker's desk card for
// each client file (broker-words.ts), what each Incoterms 2020 rule means on the new-shipment form (incoterm-words.ts),
// and what a seat is under its company's name in the header (org-words.ts).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
const OPEN = { mode: "sea" as const, country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", codes: ["940330100000"], payment: "open" as const };
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const seat = (org: string, ws: Me["ws"], person = Object.values(st.people).find((p) => p.org === org)!) => ({ ws, org: st.orgs[org], person });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); });

describe("the broker's desk", () => {
  it("lists the brokerage's client files and says each one's next step: who it waits for, and for how many documents", () => {
    const id = COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab" }) as string;
    const s = file(id);
    if (s.awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    expect(brokerFiles(st, "mirqab").map((x) => x.id)).toContain(id);
    expect(brokerFiles(st, "gulf")).toEqual([]);
    // the importer is the brokerage's client, its file open on the client's card; and the file is live for both
    const client = clientsOf({ st, org: st.orgs.mirqab }, Date.parse(AT)).find((c) => c.id === "gulf")!;
    expect(client.open.map((x) => x.id)).toContain(id);
    expect(openFor(st, file(id), "mirqab")).toBe(true);
    expect(liveFiles({ st, org: st.orgs.gulf }).map((x) => x.id)).toContain(id);
    expect(liveFiles({ st, org: st.orgs.mirqab }).map((x) => x.id)).toContain(id);
    const next = brokerNextStep(file(id), st, "mirqab", Date.parse(AT));
    const others = file(id).checklist.filter((i) => i.owner !== "mirqab" && isOpen(i));
    expect(next.tone).toBe(others.length ? "neutral" : "warn");
    if (others.length) expect(next.text.en).toMatch(/^Waiting for \d+ documents? from \S/);
  });

  // run C15 (N189): every document in on the file, the ones the broker uses kept by the importer, which sends them on by
  // hand: the card read "Waiting for 0 documents from and 1 other"; it waits for the client, as the file's lead says
  it("a file whose documents the client keeps until it sends them on: the card waits for the client", () => {
    const id = COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab" }) as string;
    if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    const s = file(id);
    s.checklist = s.checklist.map((i) => ({ ...i, state: "checked" as const, ...(i.type === "INV" ? { held: true as const } : {}) }));
    const next = brokerNextStep(s, st, "mirqab", Date.parse(AT));
    expect(next.text.en).toBe(`Waiting for ${st.orgs.gulf.short.en} to send you the documents`);
    expect(next.text.en).not.toMatch(/\b0 documents\b/);
  });

  // manual run E1 again: the importer's file list archived a file whose declaration was approved and filed while its home
  // asked it to mark the goods released, and the broker's client card counted the same file past. Every reader of
  // whether a file is still open takes policy.ts openFor: the home lists, the file list, the client cards.
  it("holds a file open on every reader until its goods are released or it is cancelled", () => {
    const ids = ["approved", "filed", "released", "cancelled", "moving"].map((k) => {
      const id = COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab" }) as string;
      const s = file(id);
      if (s.awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
      if (k === "approved" || k === "filed" || k === "released") Object.assign(s.declaration, { state: k === "approved" ? "approved" : "filed", approvedAt: AT, ...(k !== "approved" ? { filedAt: AT, ref: "KWI-26-123" } : {}) });
      if (k === "released") s.declaration.release = { ref: "R-1", on: AT.slice(0, 10), by: "p-fatima", org: "gulf", at: AT };
      if (k === "cancelled") s.cancelled = { at: AT, by: "p-fatima", reason: { en: "Opened by mistake", ar: "فُتح خطأً" } };
      return [k, id] as const;
    });
    const want = (k: string) => k !== "released" && k !== "cancelled";
    const me = { st, org: st.orgs.gulf, person: st.people["p-fatima"], ws: "trade" } as unknown as Me;
    const list = fileList(st, st.shipments.filter((s) => s.importer === "gulf"), me);
    const card = clientsOf({ st, org: st.orgs.mirqab }, Date.parse(AT)).find((c) => c.id === "gulf")!;
    for (const [k, id] of ids) {
      expect([k, openFor(st, file(id), "gulf")]).toEqual([k, want(k)]);
      expect([k, liveFiles({ st, org: st.orgs.gulf }).some((x) => x.id === id)]).toEqual([k, want(k)]);
      expect([k, liveFiles({ st, org: st.orgs.mirqab }).some((x) => x.id === id)]).toEqual([k, want(k)]);
      expect([k, list.data.archived.has(id)]).toEqual([k, !want(k)]);
      expect([k, card.open.some((x) => x.id === id)]).toEqual([k, want(k)]);
    }
  });

  it("says what to fix and from whom, or that a body's ban holds the goods with nothing on the file to fix", () => {
    const id = COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab" }) as string;
    const s = file(id);
    const inv = s.checklist.find((i) => i.type === "INV")!;
    const wrong = { ...s, checklist: s.checklist.map((i) => i.key === inv.key ? { ...i, state: "needs_correction" as const } : i), checks: [] };
    expect(brokerNextStep(wrong, st, "mirqab")).toEqual({ text: { en: `Invoice to fix · ${st.orgs[inv.owner].short.en}`, ar: `الفاتورة للتصحيح · ${st.orgs[inv.owner].short.ar}` }, tone: "bad" });
    const banned = { ...s, checks: [{ key: "measures", state: "fail", label: { en: "", ar: "" }, detail: { en: "", ar: "" } }] } as unknown as typeof s;
    expect(brokerNextStep(banned, st, "mirqab")).toEqual({ text: { en: "Held: a body's ban covers the goods", ar: "موقوفة: يشمل حظرُ جهةٍ البضاعة" }, tone: "bad" });
  });
});

describe("the Incoterms 2020 rules on the new-shipment form", () => {
  // FAS, FOB, CFR and CIF are for sea and inland waterway transport: by air or road they are offered too, the parties'
  // contract, each with the rule Incoterms 2020 give instead (FCA, CPT, CIP; audit 228 KRL-07, the owner)
  it("offers every rule by any carriage, a sea rule by air or road with the rule that stands for it", () => {
    for (const m of ["sea", "air", "land"] as const) expect(incotermChoices(m).map((x) => x.k), m).toEqual([...INCOTERMS]);
    expect(offeredIncoterms()).toEqual([...INCOTERMS]);
    for (const m of ["air", "land"] as const) for (const [k, instead] of Object.entries(ANY_MODE_RULE))
      expect(incotermChoices(m).find((x) => x.k === k)!.hint.en, `${k} by ${m}`).toBe(`A rule for carriage by sea: for this carriage, Incoterms 2020 give ${instead}`);
    const air = Object.fromEntries(incotermChoices("air").map((x) => [x.k, x.hint]));
    expect(air.CIP.en).toBe("The supplier pays the air freight and the insurance to Kuwait");
    const sea = Object.fromEntries(incotermChoices("sea").map((x) => [x.k, x.hint]));
    expect(sea.CFR).toEqual({ en: "The supplier pays the sea freight to Kuwait, and you insure the goods", ar: "يدفع المورد الشحن البحري حتى الكويت، وتؤمّنون أنتم البضاعة" });
    expect(sea.DDP.en).toBe("The supplier delivers to Kuwait, cleared and with the duty paid");
  });

  it("knows who books the main transport from the rule, however the document writes it", () => {
    expect(buyerCarries("FOB Shanghai")).toBe(true);
    expect(buyerCarries("exw")).toBe(true);
    expect(buyerCarries("CIF Shuwaikh")).toBe(false);
    expect(buyerCarries("")).toBe(false);
    expect(buyerCarries("Free on board")).toBe(false);
  });
});

describe("a seat under its company's name", () => {
  it("names an importer and whether it is verified, a brokerage by its licence, an officer by their post", () => {
    expect(seatWords(seat("gulf", "trade"))).toEqual({ en: "Importer · verified", ar: "مستورد · موثّق" });
    st.orgs.gulf.verified = "pending" as never;
    expect(seatWords(seat("gulf", "trade")).en).toBe("Importer");
    expect(seatWords(seat("mirqab", "broker"))).toEqual({ en: "Broker licence CB-2231", ar: "رخصة تخليص CB-2231" });
    const officer = Object.values(st.people).find((p) => p.org === "kgac")!;
    expect(seatWords(seat("kgac", "customs", { ...officer, post: "shuwaikh" })).en).toBe("Shuwaikh Port customs");
    expect(seatWords(seat("kgac", "customs", { ...officer, post: undefined })).en).toBe("Pre-arrival desk · all posts");
    expect(seatWords(seat("ningbo", "trade")).en).toBe("Supplier");
  });
});

describe("a credit its bank issued", () => {
  it("is amended, never corrected: the bank's own credit, not one the importer uploaded, nor another document", () => {
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank")!.id;
    st.docs["D-LC-BANK"] = { id: "D-LC-BANK", submittedBy: bank } as never;
    st.docs["D-LC-IMP"] = { id: "D-LC-IMP", submittedBy: "gulf" } as never;
    expect(fromBank(st, "D-LC-BANK")).toBe(true);
    expect(fromBank(st, undefined)).toBe(false);
    expect(bankCredit(st, { type: "LC", doc: "D-LC-BANK" })).toBe(true);
    expect(bankCredit(st, { type: "LC", doc: "D-LC-IMP" })).toBe(false);
    expect(bankCredit(st, { type: "LC" })).toBe(false);
    expect(bankCredit(st, { type: "INV", doc: "D-LC-BANK" })).toBe(false);
  });
});

describe("who a document goes to as it is signed into the file", () => {
  it("names the parties that use the importer's own document; nothing for another party's", () => {
    const id = COMMANDS.createShipment(st, imp, { ...OPEN, share: false, broker: "mirqab" }) as string;
    if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, { org: "mirqab", person: "p-khalid" }, id);
    const mine = sharedWithWords(st, imp, file(id), "INV");
    expect(mine).toHaveLength(1);
    expect(mine[0].label).toEqual({ en: "Then seen by", ar: "ثم يطّلع عليه" });
    expect(mine[0].value.en).toContain(st.orgs.mirqab.short.en);
    expect(sharedWithWords(st, { org: "mirqab", person: "p-khalid" }, file(id), "INV")).toEqual([]);
    // a document nobody has yet is seen by nobody else
    expect(seenByOf(st, file(id), "NO-SUCH-DOC", imp)).toEqual([]);
  });
});

describe("how a paper bill's originals travel, as the file has it", () => {
  it("through the banks under a credit or a collection, else by courier or surrendered at origin as agreed", () => {
    expect(originalsRoute({ payment: "lc" }).en).toBe("Sent through the banks, under the file's payment terms");
    expect(originalsRoute({ payment: "cad", originals: { how: "telex" } as never }).en).toBe("Sent through the banks, under the file's payment terms");
    expect(originalsRoute({ payment: "open" })).toEqual({ en: "Sent by courier, as agreed on the file", ar: "تُرسل بالبريد السريع، كما اتُّفق في الملف" });
    expect(originalsRoute({ payment: "advance", originals: { how: "telex" } as never }).en).toBe("Surrendered at origin (telex release), as agreed on the file");
  });
});

describe("small names the screens composed", () => {
  it("numbers a further supplier's document, titles a rule's help, and tags what customs or an agency asked for", () => {
    expect(nthOf({ en: "Commercial invoice", ar: "الفاتورة التجارية" }, 2)).toEqual({ en: "Commercial invoice 2", ar: "الفاتورة التجارية 2" });
    expect(incotermTitle("FOB")).toEqual({ en: "FOB (Incoterms 2020)", ar: "FOB (إنكوترمز 2020)" });
    const pafn = Object.values(st.orgs).find((o) => o.kind === "agency")!;
    const s = { customs: { questions: [{ id: "q1", org: pafn.id }, { id: "q2" }] } } as never;
    expect(questionTag(s, st, { question: "q1" })).toEqual({ en: `Requested by ${pafn.short.en}`, ar: `بطلب من ${pafn.short.ar}` });
    expect(questionTag(s, st, { question: "q2" })).toEqual({ en: "Requested by customs", ar: "بطلب من الجمارك" });
  });
});

describe("PAFN's decisions on its desk (audit AGT-007)", () => {
  it("each cites the article of Resolution 6/2023 it rests on; the re-test is the owner's request; a label corrected at the port is one", async () => {
    const { DESK } = await import("@core/desk");
    const o = DESK.pafn.outcomes;
    const arts = Object.fromEntries(Object.entries(o).map(([k, v]) => [k, (v!.cite ?? []).filter((c) => c.law === "pafn-res-6-2023").map((c) => c.art)]));
    expect(arts).toEqual({ released: ["40"], temporary: ["49"], retest: ["47"], relabel: ["14"], reexport: ["41", "42"], destroy: ["41", "48"] });
    expect(o.retest!.name.en).toMatch(/owner's request/);
    expect(o.relabel!.final).toBe(false);
  });
});

describe("practice cited right (audit INT-009, INT-011)", () => {
  it("the act table cites the Hague Rules Kuwait applies and its Maritime Commercial Law, never the Visby Protocol", async () => {
    const { ACTS } = await import("@core/workflow/acts");
    expect(ACTS.filter((a) => /Visby/.test(a.source)).map((a) => a.id)).toEqual([]);
  });
  it("FOB and CFR put no duty to insure on the buyer: insuring from loading is its choice", async () => {
    const { INCOTERM_HELP } = await import("@core/terms");
    for (const t of ["FOB", "CFR"]) {
      expect(INCOTERM_HELP[t].en, t).not.toMatch(/buyer insures|pays the sea freight and insurance/);
      expect(INCOTERM_HELP[t].en, t).toMatch(/buyer's choice/);
    }
  });
});
