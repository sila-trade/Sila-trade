import { beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { dueFrom } from "@core/bank";
import { actMatures, actMeta, collectionStepsWords } from "@core/bank-words";
import { resetEnv, setEnv } from "@core/env";
import { guideSteps } from "@core/file-page";
import { planFor } from "@core/plan";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";
import { actMsg, rowsList } from "@core/workflow/act-words";
import { ACTS, actsNow, type ActNow } from "@core/workflow/acts";
import { consigneeOptionWords } from "@core/entry-words";
import { checklistCard } from "@core/checklist-card";
import { orderAwaited } from "@core/stage";
import { msg, renderBi } from "@core/msg";

// The fixes from the third round of by-hand runs on the local copy (1 December): run 24, a collection against
// acceptance, each party in its own window (docs/build/MANUAL-RUNS-LOG.md, round of 1 December).

const AT = "2026-10-01T09:00:00.000Z", FILE = "SF-26-0415";
const seller = { org: "siam", person: "p-somchai" }, bank = { org: "qibla", person: "p-dalal" }, imp = { org: "kap", person: "" };
let st: State, now = Date.parse(AT);
const file = () => st.shipments.find((s) => s.id === FILE)!;
const itemOf = (t: string) => file().checklist.find((i) => i.type === t)!;
const words = { L: (b: { en: string }) => b.en, lang: "en" as const, tx: (en: string) => en };
const planOf = (org: string) => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === FILE)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  return planFor(s, { ws: "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, now, words as never);
};

beforeEach(() => {
  resetEnv(); now = Date.parse(AT); setEnv({ now: () => now } as never); st = seed(AT); setEnv({ fabricate: false });
  imp.person = Object.values(st.people).find((p) => p.org === "kap" && !p.left)!.id;
});

/** A collection against acceptance, the documents presented to the importer with the bank's request for acceptance. */
function presented() {
  Object.assign(file(), { payment: "cad", collection: "da", collecting: undefined, order: { org: "siam", answer: "accepted", at: AT, by: "p-somchai" } });
  for (const r of st.reviews) if (r.shipment === FILE) r.state = "done" as never;
  COMMANDS.answerCollection(st, bank, FILE, true, "QB-COL");
  COMMANDS.setCollectionTerms(st, seller, FILE, { account: "TH12", charges: "drawee", protest: false, onUnpaid: "hold", tenor: { days: 90, from: "sight" } } as never);
  const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
  COMMANDS.presentBankSet(st, seller, FILE, set, "");
  return set;
}

describe("run 24: the bank's courier line, while it waits for the originals (M285)", () => {
  it("names who sent them, the courier, the day and the tracking number; gone once the bank has them", () => {
    const set = presented();
    COMMANDS.sendSetOriginals(st, seller, FILE, set, "DHL Express", "4417902233");
    expect(collectionStepsWords(st, file(), "qibla", now)?.couriered?.en).toMatch(/^Siam Tyre Industry(?: Co\., Ltd\.)? sent the originals by DHL Express on 1 Oct 2026, tracking number 4417902233\.$/);
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    expect(collectionStepsWords(st, file(), "qibla", now)?.couriered).toBeUndefined();
  });
});

describe("run 24: the draft accepted, the bank's step and the lines after it (M286, M287, M288)", () => {
  it("the bank confirms the importer's acceptance of the draft, never its payment; the importer's title says when once", () => {
    const set = presented();
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "ACC-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    COMMANDS.honourCollection(st, imp, FILE, set);
    expect(planOf("qibla")?.title).toMatch(/^Confirm Kuwait Auto Parts' acceptance of the draft and release the documents$/);
    expect(planOf("qibla")?.title).not.toMatch(/payment/);
    COMMANDS.recordBankAct(st, bank, FILE, set, "accepted", "QB-ACC", "", [], { maturity: "2026-12-30T00:00:00.000Z" } as never);
    // (the act's line joins its parts with dots: the maturity is one of them, never a second dot before it)
    const act = x.acts!.find((a) => a.kind === "accepted")!;
    expect(actMeta(act).extra?.en).toBe("matures 30 Dec 2026");
    expect(actMatures(act)?.en).toBe(" · matures 30 Dec 2026");
    expect(planOf("kap")?.title).toBe("Pay the accepted draft at maturity");
  });
});

describe("run 24: the steps a broker reads leave the sale's own out (M284)", () => {
  it("no proforma invoice step for the broker, the line or customs; the importer and the supplier keep it", () => {
    Object.assign(file(), { payment: "cad", collection: "da", collecting: undefined });
    const keys = (org: string) => guideSteps(st, file(), org, now).map((x) => x.key);
    expect(keys("kap")).toContain("proforma");
    expect(keys("siam")).toContain("proforma");
    for (const org of [file().broker, file().agent, "kgac"].filter(Boolean) as string[]) expect(keys(org)).not.toContain("proforma");
  });
});

// run 13 by hand: a letter of credit, sea, paper bill to the bank's order, the importer sending the documents on itself
const imp2 = { org: "gulf", person: "p-fatima" };
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح ليد" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10_000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 };
const openFile = (more: Record<string, unknown>) => {
  const id = COMMANDS.createShipment(st, imp2, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
    codes: ["940542000000"], broker: "mirqab", billKind: "paper", share: false, ...more } as Parameters<typeof COMMANDS.createShipment>[2]) as string;
  const s = st.shipments.find((x) => x.id === id)!;
  if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s.awaitingBroker), id);
  return id;
};
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const send = (id: string, t: string, fields: Record<string, unknown>) => {
  const it = st.shipments.find((x) => x.id === id)!.checklist.find((i) => i.type === t)!;
  FORM.submitDocument(st, actor(it.owner), id, it.key, pdf(`${t}-${id}`), "link", undefined, fields as never);
};
const planIn = (org: string, id: string) => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  return planFor(s, { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as never, now, words as never)!;
};

describe("run 13: \"Next for you\" in the second person (M292)", () => {
  it("the supplier waiting for the credit reads \"Next for you: send your commercial invoice\", never \"send its\"", () => {
    installServerEnv(); loadTariffFile(tariffPath());
    const id = openFile({ payment: "lc", share: true });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps] });
    const p = planIn("ningbo", id);
    expect(p.title).toMatch(/^Waiting for Gulf Horizon Trading to apply for the letter of credit$/);
    expect(p.body).toBe("Next for you: send your commercial invoice");
  });
});

describe("run 13: the broker waiting for the documents the importer sends on (M295)", () => {
  it("the importer's act, read in the broker's view, names no document the broker can't see; its line starts with a capital", () => {
    installServerEnv(); loadTariffFile(tariffPath());
    const id = openFile({ payment: "open", share: false });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps] });
    send(id, "INV", { number: "INV-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps], marks: "GHT/1-100" });
    Object.assign(st.shipments.find((x) => x.id === id)!, { etd: "2026-10-01T00:00:00.000Z", eta: "2026-10-20T00:00:00.000Z" });
    send(id, "BL", { number: "BL-1" });
    const v = viewFor(st, "mirqab"), s = v.shipments.find((x) => x.id === id)!;
    expect(s.checklist.some((i) => i.held)).toBe(true);
    const a = { act: ACTS.find((x) => x.id === "documents.sendOn")!, org: s.importer, state: "waiting", on: [] } as ActNow;
    expect(renderBi(actMsg(s, a, "other", v), { st: v }).en).toBe("Send the documents on");
    const held = s.checklist.filter((i) => i.type === "INV" || i.type === "BL");
    expect(renderBi(msg("lead.planOf.883", { held: rowsList(s, held) }), { st: v }).en).toBe("The commercial invoice and bill of lading are in. Once it sends them to you, you prepare the declaration.");
  });
});

describe("the owner's \"common sense\" round (1 December): what practice decides", () => {
  it("M277: under a credit, the importer isn't told the bank is examining before it has the documents", () => {
    // (the seller may present outside Sila, on paper through its own bank: the importer's settlement stays open, and says
    // when the bank examines)
    expect(file().payment).toBe("lc");
    const p = planOf("kap");
    if (p?.title?.startsWith("Settle")) expect(p.body).toMatch(/^The bank examines the documents presented under your letter of credit once it has them, within five banking days, and asks you to settle\./);
    expect(p?.body ?? "").not.toMatch(/is examining/);
  });

  it("M294: the line's form offers a credit's bank as \"To the order of\" it, the shipper as its own order", () => {
    expect(consigneeOptionWords(st, file(), "BL", file().bank!).en).toMatch(/^To the order of Qibla Bank/);
    expect(consigneeOptionWords(st, file(), "BL", file().exporter).en).toMatch(/^To order of the shipper/);
    expect(consigneeOptionWords(st, file(), "BL", file().importer).en).toMatch(/^Kuwait Auto Parts/);
  });

  it("M289: an accepted draft's payment, the documents released, follows the declaration", () => {
    const set = presented();
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN");
    const x = (st.bankSets ?? []).find((y) => y.id === set)!, d = dueFrom(st, x);
    COMMANDS.sendAdvice(st, bank, FILE, set, undefined, { number: "ACC-1", currency: (d?.currency ?? "USD").toUpperCase(), total: d?.total ?? 1000 });
    COMMANDS.honourCollection(st, imp, FILE, set);
    COMMANDS.recordBankAct(st, bank, FILE, set, "accepted", "QB-ACC", "", [], { maturity: "2026-12-30T00:00:00.000Z" } as never);
    const keys = guideSteps(st, file(), "kap", now).map((s) => s.key);
    expect(keys.at(-1)).toBe("payment");
    expect(keys.indexOf("declaration")).toBeLessThan(keys.indexOf("payment"));
  });

  it("M290: the bill of exchange is asked once the transport document is in", () => {
    installServerEnv(); loadTariffFile(tariffPath());
    const id = openFile({ payment: "cad", collection: "da", share: true });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps] });
    const s = st.shipments.find((y) => y.id === id)!, boe = s.checklist.find((i) => i.type === "BOE");
    expect(boe).toBeDefined();
    const a = actsNow(st, s, now).find((y) => y.row === boe!.key)!;
    expect(a.state).toBe("waiting");
    expect(a.on).toContain("in:transport");
  });
});

describe("M296: a wait on an act that waits only for the goods to arrive says so", () => {
  it("the importer, the documents released under the credit 19 days before arrival, waits for its broker to collect the delivery order once the goods arrive", () => {
    for (const r of st.reviews) if (r.shipment === FILE) r.state = "done" as never;
    const set = COMMANDS.makeBankSet(st, seller, FILE, [itemOf("INV").doc!, itemOf("BL").doc!], { bank: "Siam Commercial Bank", ref: "" })!;
    COMMANDS.presentBankSet(st, seller, FILE, set, "");
    COMMANDS.receiveOriginals(st, bank, FILE, set, "QB-IN-1");
    COMMANDS.recordBankAct(st, bank, FILE, set, "complying", "QB-EX-1");
    COMMANDS.recordBankAct(st, bank, FILE, set, "released", "QB-REL-2");
    file().eta = new Date(now + 19 * 864e5).toISOString();
    expect(planOf("kap")?.title).toBe("Waiting for Al-Bahar Clearing to collect the delivery order from the shipping agent once the goods arrive");
  });
});

describe("M281: the order's wait says the day the request went once", () => {
  it("\"Sila e-mailed the request on …\" is not followed by \"Sent on …\"", () => {
    const s = st.shipments.find((x) => x.id === "SF-26-0405")!;
    const p = planIn(s.broker ?? s.importer, s.id);
    expect(p.title).toMatch(/to accept the order$/);
    if (/e-mailed the request on/.test(p.body ?? "")) expect(p.body).not.toMatch(/Sent on/);
    expect((p.body ?? "").match(/\d{1,2} [A-Z][a-z]{2} \d{4}/g)?.length ?? 0).toBeLessThanOrEqual(1);
  });
});

describe("M276: before the supplier accepts the order, its documents aren't due", () => {
  it("the importer's Documents tab lists them as later, never waited on with a reminder", () => {
    // (SF-26-0412, paid in advance with no proforma on the file: nothing else held the supplier's documents back)
    const id = "SF-26-0412", s = st.shipments.find((x) => x.id === id)!;
    expect(orderAwaited(s)).toBe(true);
    const card = checklistCard(st, s, s.importer, now, true);
    const theirs = s.checklist.filter((i) => i.owner === s.exporter);
    expect(theirs.length).toBeGreaterThan(0);
    for (const i of theirs) { expect(card.data.othersNow).not.toContain(i); expect(card.data.later).toContain(i); }
    COMMANDS.answerOrder(st, actor(s.exporter), id, true);
    const after = checklistCard(st, s, s.importer, now, true);
    expect(after.data.later.filter((i) => i.owner === s.exporter).length).toBeLessThan(theirs.length);
  });
});

describe("M282: a document sent back is corrected, as its sender reads it too", () => {
  it("the supplier's own lead reads \"Correct the commercial invoice\", never \"Send\" it again as if never sent", () => {
    installServerEnv(); loadTariffFile(tariffPath());
    const id = openFile({ payment: "open", share: true });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps] });
    send(id, "INV", { number: "INV-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps], marks: "GHT/1-100" });
    const s = st.shipments.find((x) => x.id === id)!, inv = s.checklist.find((i) => i.type === "INV")!;
    COMMANDS.returnItem(st, imp2, id, inv.key, { en: "The total doesn't match the proforma", ar: "المجموع لا يطابق الفاتورة المبدئية" });
    expect(planIn("ningbo", id).title).toMatch(/^Correct the commercial invoice/);
  });
});
