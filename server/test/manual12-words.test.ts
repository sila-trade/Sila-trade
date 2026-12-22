import { fileSteps } from "@core/workflow/act-plan";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { fragment } from "@core/msg";
import { FORM } from "./form";
import { customsSwitchWords } from "@core/file-words";
import { dutyOnFiling, sheetRows } from "@core/filing";
import { submitBlockers } from "@core/procedure";
import { checklistRowWords } from "@core/checklist-words";
import { customsDesk } from "@core/desk-groups";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { BankSet, State } from "@core/types";
import { planFor } from "@core/plan";
import { releasePlan, viewFor } from "@core/view";
import { callStatus, draweeSaidWords } from "@core/bank-words";
import { callsForWords } from "@core/entry-words";
import { ruleNote } from "@core/engine";
import { sheetAs } from "@core/guide";
import { goodsName, lineOf } from "@core/tariff";
import { namedAgain } from "@core/workflow/text-props";
import { signalsOf } from "@core/signals";
import { setRates } from "@core/tariff";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// The wording fixes from the by-hand runs of 12 and 13 November on Test (M1 to M11), each held here
// (docs/build/RUN-PLAN.md, D565 on).

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" };
let st: State;
/** the day the goods went on board, as the line states it at issue (audit DCT-09) */
const loadedOn = (id: string) => { const s = st.shipments.find((x) => x.id === id)!; return s.bl?.onBoard || s.etd; };
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const actor = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const item = (id: string, t: string) => file(id).checklist.find((i) => i.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.split("").map((c) => c.charCodeAt(0).toString(16)).join("").padEnd(64, "0").slice(0, 64) });
const send = (id: string, t: string, fields: Record<string, unknown>) => {
  const it = item(id, t);
  FORM.submitDocument(st, actor(it.owner), id, it.key, pdf(`${t}-${id}`), "link", undefined, fields as never);
};
const open = (more: Record<string, unknown> = {}) => {
  const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CIF Shuwaikh",
    codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb", ...more }) as string;
  const s = file(id);
  if (s.awaitingBroker && s.brokerAskedAt) COMMANDS.acceptShipment(st, actor(s.awaitingBroker), id);
  return id;
};

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(AT) }); st = seed(AT); });

describe("customs alone sees the file: one body, \"sees\" (D565, M1 F4, M5 F46)", () => {
  it("\"Customs at Shuwaikh Port sees it … with the documents it uses\"; with an agency, they see it", () => {
    const id = open();
    const one = customsSwitchWords(st, file(id), "gulf").state.en;
    expect(one).toMatch(/^Customs at Shuwaikh Port sees it\b/);
    expect(one).toMatch(/the documents it uses\b/);
  });
  it("said where there is no switch beside it (the new-shipment summary, run C3 N34), it never says to turn one off", () => {
    const s = file(open());
    s.customs.shared = true;
    const on = customsSwitchWords(st, s, "gulf"), off = customsSwitchWords(st, s, "gulf", false);
    expect(on.state!.en).toMatch(/Turn off/);
    expect(off.state!.en).not.toMatch(/Turn off/);
    expect(off.state!.ar).not.toBe(on.state!.ar);
  });
});

describe("the duty on filing a file Sila puts none on: Sila's estimate, never customs' assessment (D566, M9 F118)", () => {
  it("Sila's estimate is said as Sila's; the assessment and any request for duty are customs'", () => {
    const id = open({ country: "IN", codes: ["100630000000"], incoterm: "CFR Shuwaikh", currency: "KWD" });
    send(id, "INV", { number: "KAE-1", date: "2026-09-30", currency: "KWD", incoterm: "CFR Shuwaikh",
      lines: [{ desc: { en: "Basmati rice", ar: "أرز بسمتي" }, hs: "100630000000", qty: 40, unit: "TNE", unitPrice: 1000, value: 40_000, netKg: 40_000, grossKg: 40_200, packages: 1600, origin: "IN" }] });
    const d = dutyOnFiling(st, file(id));
    expect(d.en).toBe("Sila's estimate puts no duty on these goods. The customs system assesses it; any request to pay duty comes to you on Customs eServices.");
    expect(d.en).not.toMatch(/confirms/);
  });
});

describe("the containers' check: one sentence, each note after the first in lower case (D567, M1 F23)", () => {
  it("\"…its check digit should be 2; container BCLU4012246…\"", () => {
    const id = open({ billKind: "paper", payment: "advance", etd: "2026-09-28", eta: "2026-10-20" });
    send(id, "BL", { number: "BCLN-1", date: "2026-09-30", vessel: "MARMARA STAR", voyage: "2646E", consignee: "gulf", container: "BCLU4012231, BCLU4012246" });
    const c = file(id).checks.find((x) => x.key === "references");
    expect(c?.state).toBe("warn");
    expect(c!.detail.en).toMatch(/^Container BCLU4012231 on the B\/L: its check digit should be \d; container BCLU4012246 on the B\/L: /);
  });
});

describe("customs' desk names the tab of files with minor signals or none as its \"All\" tab heads them (D568, M1 F34)", () => {
  it("no file with a minor signal: \"No signals\", as the group below it", () => {
    const id = open();
    const desk = customsDesk(st, [file(id)], Date.parse(AT));
    expect(desk.lists.none.map((x) => x.id)).toEqual([id]);
    expect(desk.noneLabel.en).toBe("No signals");
    expect(desk.groups("all").map((g) => g.title?.en)).toEqual(["No signals"]);
  });
});

describe("the eBL held: its holder reads \"you\", its charges are the line's own (D569, M6 F119, F120)", () => {
  it("the importer holding the eBL reads \"you still hold it\"; the delivery order's row says \"its charges\"", () => {
    setEnv({ fabricate: false, sandbox: true, now: () => Date.parse("2026-10-20T09:00:00.000Z") });
    const sup = actor("ningbo"), lines = [{ desc: { en: "Water heaters", ar: "سخانات مياه" }, hs: "851610100002", qty: 1200, unit: "PCE", unitPrice: 260, value: 312000, origin: "CN", packages: 1200, grossKg: 24000, netKg: 22000 }];
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["851610100002"], share: true, broker: "mirqab", payment: "open", billKind: "ebl" } as never) as string;
    COMMANDS.acceptShipment(st, actor("mirqab"), id);
    COMMANDS.answerOrder(st, sup, id, true);
    send(id, "PROFORMA", { number: "PI-1", date: "2026-10-01", currency: "USD", incoterm: "CFR", total: 312000, lines });
    send(id, "INV", { number: "INV-1", date: "2026-10-15", currency: "USD", incoterm: "CFR", total: 312000, lines });
    send(id, "PL", { number: "PL-1", date: "2026-10-15", lines });
    COMMANDS.askLine(st, sup, id, "pearl");
    const line = actor("pearl");
    COMMANDS.startBl(st, line, id, "form");
    COMMANDS.saveBl(st, line, id, { number: "EBL-2", booking: "BK-2", vessel: "GULF PEARL", voyage: "1", pol: "Ningbo", onBoard: "2026-10-18T08:00:00.000Z", eta: "2026-11-05T08:00:00.000Z", toOrder: false,
      goods: [{ desc: "Water heaters", packages: 1200, kind: "cartons", grossKg: 24000, cbm: 60, hs: "851610" }], containers: [{ no: "TCLU1234568", seal: "S1" }] } as never);
    COMMANDS.sendBlForCheck(st, line, id);
    COMMANDS.answerBl(st, sup, id, true);
    COMMANDS.issueBl(st, line, id, "ebl", true, "gma", loadedOn(id));
    const e = st.docs[file(id).bl!.doc!];
    COMMANDS.transferEbl(st, sup, id, e.id, "gulf", "", "", true);
    const held = (org: string) => submitBlockers(st, file(id), actor(org), item(id, "DO")).find((x) => x.code === "ebl_not_surrendered")?.reason.en;
    expect(held("gulf")).toBe("The delivery order is issued against the eBL's surrender for delivery, and you still hold it");
    expect(checklistRowWords(st, file(id), item(id, "DO"), imp, { surrender: e.id }).surrender?.en).toMatch(/once you surrender the eBL and its charges are paid\.$/);
  });
});

// ---- named twice: a heading that names a company, and the line under it naming it again (D570 on)

const words = { L: (x: { en: string }) => x.en, lang: "en" as const, tx: (en: string) => en };
const planOf = (org: string, id: string) => {
  const v = viewFor(st, org), s = v.shipments.find((x) => x.id === id)!, o = v.orgs[org], p = Object.values(v.people).find((x) => x.org === org)!;
  const me = { ws: o.kind === "broker" ? "broker" : "trade", org: o, person: p, actor: { org, person: p.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
  return planFor(s, me, Date.parse(AT), words as never)!;
};
const times = (text: string, name: string) => text.split(name).length - 1;

describe("the walks' page check: a heading naming a company, its line naming it again (D570, M1-M11 F2 and its class)", () => {
  it("\"Waiting for Ningbo Everbright Lighting to accept your order\" over \"… once Ningbo Everbright Lighting accepts it\" fails; \"once it is accepted\" passes", () => {
    const heading = "Waiting for Ningbo Everbright Lighting to accept your order", names = ["Ningbo Everbright Lighting"];
    expect(namedAgain([{ where: "lead", heading, lines: ["Sent today. The file moves on once Ningbo Everbright Lighting accepts it."] }], names)).toMatch(/names Ningbo Everbright Lighting/);
    expect(namedAgain([{ where: "lead", heading, lines: ["Sent today. The file moves on once it is accepted."] }], names)).toBeUndefined();
    // (a row headed by a thing's own name says nothing a heading could)
    expect(namedAgain([{ where: "row", heading, named: true, lines: ["From Ningbo Everbright Lighting"] }], names)).toBeUndefined();
  });
});

describe("the leads name the company their title names once (D571, M1 F2)", () => {
  it("the importer after opening: the supplier in the title alone", () => {
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "swb" }) as string;
    const p = planOf("gulf", id);
    expect(p.title).toMatch(/^Waiting for Ningbo Everbright Lighting to accept your order$/);
    // (what follows the acceptance, in order: no "The file moves on once it is accepted" after it, manual run of 1 December)
    expect(p.body).toMatch(/^Sent today\. Once it accepts, it sends the proforma invoice\.$/);
    expect(p.body).not.toMatch(/Ningbo|moves on/);
  });
});

describe("the broker's delivery order on a paper bill the importer's bank released: the importer named once (D579, M3 F24)", () => {
  it("\"… endorsed by Gulf Horizon Trading, and the delivery order is issued. The importer's bank has released the originals to it.\"", () => {
    const day = (d: string) => setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(`${d}T09:00:00.000Z`) });
    const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح ليد" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10_000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 };
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30" } as never) as string;
    COMMANDS.acceptShipment(st, actor("mirqab"), id); COMMANDS.appointBroker(st, imp, "mirqab", true, id);
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps] });
    send(id, "INV", { number: "INV-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, marks: "GULF / KUWAIT / 1-100", lines: [lamps] });
    day("2026-10-11");
    send(id, "BL", { number: "BL-1", date: "2026-10-10", consignee: "gulf" });
    const first = releasePlan(st, file(id))!;
    COMMANDS.releaseDocuments(st, imp, id, first.to, first.docs);
    day("2026-10-31");
    COMMANDS.askForOrder(st, actor("mirqab"), id, "gma");
    // (the originals came through the importer's bank, which the broker's view doesn't name)
    file(id).originals = { ...(file(id).originals ?? {}), how: "bank", receivedAt: "2026-10-29T09:00:00.000Z" } as never;
    const v = viewFor(st, "mirqab"), seen = v.shipments.find((x) => x.id === id)!, o = v.orgs.mirqab, pp = Object.values(v.people).find((x) => x.org === "mirqab")!;
    const p = planFor(seen, { ws: "broker", org: o, person: pp, actor: { org: "mirqab", person: pp.id }, admin: true, licensed: true, st: v } as never, Date.parse("2026-10-31T09:00:00.000Z"), words as never)!;
    expect(p.title).toBe("Collect the delivery order from Gulf Maritime Agencies");
    expect(times(p.body, "Gulf Horizon Trading")).toBe(1);
    expect(p.body).toMatch(/The importer's bank has released the originals to it\./);
  });
});

describe("the importer collecting the delivery order itself signs the bill as you (pack 54 on Test, 21 December)", () => {
  it("\"… hand in an original bill of lading signed by you, the consignee it names, on taking delivery\", never by its own name", () => {
    const day = (d: string) => setEnv({ fabricate: false, sandbox: true, now: () => Date.parse(`${d}T09:00:00.000Z`) });
    const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح ليد" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10_000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 };
    const id = COMMANDS.createShipment(st, imp, { mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
      codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30" } as never) as string;
    // (the broker asked and not yet accepting, as on the file: the importer collects)
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, lines: [lamps] });
    send(id, "INV", { number: "INV-1", currency: "USD", incoterm: "CFR Shuwaikh", total: 10_000, marks: "GULF / KUWAIT / 1-100", lines: [lamps] });
    day("2026-10-11");
    send(id, "BL", { number: "BL-1", date: "2026-10-10", consignee: "gulf", madeOut: "straight" });
    expect(file(id).broker).toBeUndefined();
    day("2026-10-31");
    file(id).originals = { ...(file(id).originals ?? {}), receivedAt: "2026-10-29T09:00:00.000Z" } as never;
    COMMANDS.askForOrder(st, imp, id, "gma");
    const p = planOf("gulf", id);
    expect(p.title).toBe("Collect the delivery order from Gulf Maritime Agencies");
    expect(p.body).toMatch(/signed by you, the consignee it names, on taking delivery/);
    expect(p.body).not.toMatch(/Gulf Horizon Trading/);
  });
});

describe("the credit's documents and their rows name the beneficiary once (D572, M1 F7, F8)", () => {
  it("\"What Marmara Boru Sanayi presents to you after shipment. Sila asks for them once the credit is in.\"", () => {
    expect(times(callsForWords({ en: "Marmara Boru Sanayi", ar: "مرمرة" }).en, "Marmara Boru Sanayi")).toBe(1);
  });
  it("a row from the company its block names already reads \"Not in yet\"; from another, \"From\" it", () => {
    const it0 = { owner: "ningbo", state: "to_submit" } as never;
    expect(callStatus(st, { item: it0, in: false }, "qibla", "ningbo").en).toBe("Not in yet");
    expect(callStatus(st, { item: it0, in: false }, "qibla").en).toMatch(/^From /);
  });
});

describe("the proforma's line under a collection says whose terms (D573, M2 F28)", () => {
  it("\"… the documents are then collected through the banks under these terms\"", () => {
    const r = st.rules.find((x) => x.id === "P-PROFORMA")!;
    expect(ruleNote(r, { payment: "cad", lines: [], mode: "sea", origin: "CN" } as never).en).toMatch(/collected through the banks under these terms\.$/);
  });
});

describe("the importer's refusal, a done row, in the past (D574, M3 F38)", () => {
  it("\"You refused to accept the draft\"; by name to others, \"… refused the documents\"", () => {
    const id = open({ payment: "cad", collection: "da", bank: "qibla" });
    const set = { id: "SET-1", shipment: id, org: "ningbo", to: "qibla", docs: [], at: AT, drawee: { pay: false, at: AT, by: "p-fatima", reason: "Cash flow" } } as unknown as BankSet;
    expect(draweeSaidWords(st, file(id), set, false, "gulf")!.en).toBe("You refused to accept the draft");
    file(id).collection = "dp";
    expect(draweeSaidWords(st, file(id), set, false, "qibla")!.en).toBe("Gulf Horizon Trading refused the documents");
  });
});

describe("a charter party bill's issuer, as its row says (D575, M10 F105)", () => {
  it("the vessel's owners, or their agent for the master; a liner's bill, the line", () => {
    expect(sheetAs({ mode: "sea", billKind: "paper", bulk: true } as never, "BL")!.who.en).toBe("The vessel's owners issue it, or their agent for the master.");
    expect(sheetAs({ mode: "sea", billKind: "paper" } as never, "BL")!.who.en).toBe("The shipping line issues it.");
  });
});

describe("a goods name: a short list of goods whole, the published Arabic without a doubled comma (D576, M1 F1)", () => {
  it("7306.30.00.00.02: \"Tubes, pipes and hollow profiles\", never \"Tubes\"; \"أُخر،\" once", () => {
    const n = goodsName([lineOf("730630000002")!]);
    expect(n.en).toBe("Tubes, pipes and hollow profiles");
    expect(n.ar).not.toMatch(/،\s*،/);
    // (a longer list keeps its first item: dates of "Dates, figs, pineapples, …")
    expect(goodsName([lineOf("080410100000")!]).en).not.toMatch(/figs/);
  });
});

describe("customs' note on a supplier's page: on the document's row, never quoted again in the lead (D577, M5 F57)", () => {
  it("the supplier's lead says customs asks for it; the note is the row's", () => {
    const id = open({ billKind: "paper", payment: "open" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    for (const t of ["PROFORMA", "INV", "PL"]) send(id, t, { number: `${t}-1` });
    COMMANDS.setDistribution(st, imp, id, true);
    const officer = { org: "kgac", person: Object.values(st.people).find((p) => p.org === "kgac")!.id };
    const why = { en: "The declared value is low for these goods", ar: "القيمة المصرّح بها منخفضة لهذه البضاعة" };
    COMMANDS.askDocuments(st, officer, id, [{ type: "INV" as never, text: why }]);
    const asked = file(id).checklist.find((i) => i.question && i.type === "INV")!;
    expect(asked.from).toBe("ningbo");
    COMMANDS.passOn(st, imp, id, [asked.key]);
    const p = planOf("ningbo", id);
    // (the title names who asks, once: never the line under it again, nor customs' note)
    expect(`${p.title} ${p.body ?? ""}`).not.toContain(why.en);
    expect(p.title).toMatch(/asks for the amended commercial invoice/);
    expect(p.body ?? "").not.toMatch(/asks for it/);
  });
});

describe("samples of no commercial value: no over-invoicing signal, nothing being paid (D580, M7 F74)", () => {
  it("far above Kuwait's import price is a signal on a sale, never on samples sent free", () => {
    setRates({ USD: 0.307 }, { date: "2026-10-01", source: "Central Bank of Kuwait" });
    st.benchmarks = { "940542-CN": { usdKg: 1, years: "2024–2025" } };
    const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح ليد" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10_000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 };
    const over = (id: string) => signalsOf(st, file(id)).some((x) => x.key.startsWith("overvalue-"));
    const sale = open({ incoterm: "CIF Shuwaikh" });
    send(sale, "INV", { number: "INV-1", currency: "USD", incoterm: "CIF Shuwaikh", total: 10_000, lines: [lamps] });
    expect(over(sale)).toBe(true);
    const free = open({ incoterm: "CIF Shuwaikh", payment: "ncv" });
    send(free, "INV", { number: "PI-1", currency: "USD", incoterm: "CIF Shuwaikh", total: 10_000, lines: [lamps] });
    expect(over(free)).toBe(false);
  });
});

describe("the history names the documents sent inside its sentence, each in lower case (D671, manual run 5 M73)", () => {
  it("\"Sent 3 documents to …: commercial invoice, proforma invoice, sea waybill\", never \"…: Commercial invoice, …\"", () => {
    const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح ليد" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10_000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 };
    const id = open();
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CIF Shuwaikh", total: 10_000, lines: [lamps] });
    send(id, "INV", { number: "INV-1", currency: "USD", incoterm: "CIF Shuwaikh", total: 10_000, marks: "GULF / KUWAIT / 1-100", lines: [lamps] });
    const plan = releasePlan(st, file(id))!;
    COMMANDS.releaseDocuments(st, imp, id, plan.to, plan.docs);
    const sent = file(id).events.map((e) => e.action.en).filter((x) => /^Sent \d+ documents? to /.test(x) || /^Sent (a|one) /.test(x) || /^Sent the /.test(x));
    expect(sent.length).toBeGreaterThan(0);
    for (const line of sent) {
      const docs = line.slice(line.indexOf(": ") + 2);
      // each document after the colon in lower case (the Arabic has no case)
      for (const name of docs.split(/[,;] /)) expect(name, line).toMatch(/^[a-z]/);
    }
  });
  it("a company's papers still to add: \"…: commercial registration certificate, …\"", async () => {
    const { renderBi, msg } = await import("@core/msg");
    const said = renderBi(msg("register.papersMissing", { org: { org: "gulf" }, docs: { list: [{ docType: "CR" }, { docType: "IL" }], join: "bare" } }), { st });
    expect(said.en).toMatch(/^Gulf Horizon Trading hasn't finished registering: [a-z]/);
    expect(said.en).not.toMatch(/: [A-Z]/);
  });
});

describe("the importer's own papers for the goods are its permits' step, never the supplier's documents (D673, manual run 5 M75)", () => {
  it("a cosmetics file: the release request letter to the Ministry of Health is in \"Permits and approvals\"", async () => {
    const id = open({ country: "FR", codes: ["330410000000"], currency: "EUR", incoterm: "CIF Shuwaikh", exporter: "ningbo" });
    const s = file(id);
    expect(s.checklist.some((i) => i.type === "RELREQ"), "the file asks for the release request letter").toBe(true);
    const steps = fileSteps(st, s, Date.parse(AT));
    const stepOf = (t: string) => steps.find((x) => x.items.some((i) => i.type === t))?.key;
    expect(stepOf("RELREQ")).toBe("approvals");
    // (the supplier's step holds only what the supplier owes)
    expect(steps.find((x) => x.key === "supplier")!.items.every((i) => i.owner !== s.importer)).toBe(true);
  });
  it("the release request letter waits for the commercial invoice it lists the products from, never the importer's first act (run C13)", async () => {
    const { isActionable, waitsFor } = await import("@core/engine");
    const id = open({ country: "IN", codes: ["300450000001"], currency: "USD", incoterm: "CIF Shuwaikh", exporter: "ningbo" });
    const rel = () => item(id, "RELREQ");
    expect(waitsFor(rel(), file(id))?.type).toBe("INV");
    expect(isActionable(rel(), file(id), Date.parse(AT))).toBe(false);
    send(id, "INV", { lines: [{ hs: "300450000001", desc: "Vitamin C 1000 mg effervescent tablets", qty: 6000, unit: "pcs", unitPrice: 1.5, amount: 9000, origin: "IN", batch: "VC-2705", produced: "2027-03-01", expires: "2029-02-28" }], agentName: "Gulf Horizon Trading Co. W.L.L.", producerName: "Konkan Pharma" });
    expect(waitsFor(rel(), file(id))).toBeUndefined();
    expect(isActionable(rel(), file(id), Date.parse(AT))).toBe(true);
  });
});

describe("a document's version reads in each language's words, never Latin \"v2\" inside Arabic (D674, manual run 5 M76)", () => {
  // (the declaration sheet names its source by the library's name alone: a version is Sila's own record, never the
  // customs' or the bank's, demo run 3, R3-4)
  it("the declaration sheet names its source \"Invoice\" and \"الفاتورة\", whatever its version", async () => {
    const { sheetSource } = await import("@core/filing");
    const { versionWords } = await import("@core/doc-words");
    const s = { checklist: [] } as never, from = { type: "INV", version: 2 } as never;
    expect(sheetSource(s, { k: "Exporter", from }, (x) => x.en)).toBe("Invoice");
    expect(sheetSource(s, { k: "المصدّر", from }, (x) => x.ar)).toBe("الفاتورة");
    expect(versionWords(3).ar).not.toMatch(/[A-Za-z]/);
  });
});

describe("the history in Arabic names the supplier as \"المورد\" and agrees with it, never \"منها\" for a company (D676, manual run 5 M78)", () => {
  it("the order sent and the proforma in: \"المورد … منه\" both times", () => {
    const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح ليد" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10_000, origin: "CN", packages: 100, grossKg: 2000, netKg: 1800 };
    const id = open();
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PI-1", currency: "USD", incoterm: "CIF Shuwaikh", total: 10_000, lines: [lamps] });
    const ar = file(id).events.map((e) => e.action.ar);
    const sent = ar.find((x) => x.startsWith("أُرسل الطلب إلى") || x.startsWith("طُلبت من"))!, proforma = ar.find((x) => x.startsWith("وردت الفاتورة المبدئية"))!;
    expect(sent).toMatch(/المورد/);
    expect(proforma).toMatch(/^وردت الفاتورة المبدئية من المورد .*: تُطلب منه /);
  });
});

describe("the new-file form names each transport document as the library does, never a copy of its own (D677, manual run 6 M79)", () => {
  it("by road the \"road consignment note (CMR)\", as the list beside it, never \"CMR consignment note\"", async () => {
    const { transportDoc } = await import("@core/wizard-page");
    const { docOn } = await import("@core/catalog");
    expect(transportDoc("land").en).toBe("road consignment note (CMR)");
    for (const [m, t] of [["sea", "BL"], ["air", "AWB"], ["land", "CMR"]] as const) {
      const n = docOn({ mode: m, billKind: undefined }, t);
      expect(transportDoc(m).en.toLowerCase()).toBe(n.en.toLowerCase());
      expect(transportDoc(m).ar).toBe(n.ar);
    }
    // a sea waybill, a charter party bill, a multimodal bill: as the file will ask them
    expect(transportDoc("sea", "swb").ar).toBe(docOn({ mode: "sea", billKind: "swb" }, "BL").ar);
  });
});

describe("documents' names listed: each after the first in lower case, and lists joined by the list builder only (D678, manual run 6 M80, M81)", () => {
  it("the supplier's order lists \"Proforma invoice, commercial invoice, packing list, …\"", async () => {
    const { orderAnswerCard } = await import("@core/party-cards");
    const id = open();
    const docs = orderAnswerCard(st, file(id)).docs!.value.en;
    expect(docs).toMatch(/^Proforma invoice, commercial invoice/);
    expect(docs.split(", ").slice(1).every((x) => /^[a-z]/.test(x) || /^[A-Z]{2,}/.test(x))).toBe(true);
  });
});

describe("the packing list's note on a file that keeps it says why, never \"not needed where…\" (D680, manual run 6 M83)", () => {
  it("food: \"Needed: for food it gives each item's batch and expiry date\"; goods the invoice can stand in for: the rule", () => {
    const rule = st.rules.find((r) => r.id === "B-PL")!;
    const meat = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai" });
    const note = ruleNote(rule, file(meat), st);
    expect(note.en).toBe("Packages and weights per line, stamped. Needed: for food it gives each item's batch and expiry date.");
    expect(note.ar).toBe("الطرود والأوزان لكل بند، مختومة. تلزم: تذكر للأغذية تشغيلة كل صنف وتاريخ انتهائه.");
    const lamps = open();
    expect(ruleNote(rule, file(lamps), st).en).toMatch(/^Packages and weights per line, stamped\. Not needed where the invoice gives/);
    // (fresh onions carry no expiry date, their packing or harvest date instead: GSO 150-2 §4.5; run C3)
    const onions = open({ country: "IN", codes: ["070310110002"], incoterm: "CIF Doha" });
    expect(ruleNote(rule, file(onions), st).en).toBe("Packages and weights per line, stamped. Needed: for food it gives each item's batch and packing or harvest date.");
  });
});

describe("a supplier's list takes its documents in the order its next step does (D681, manual run 6 M84)", () => {
  it("the road consignment note, due before arrival, after the certificates due before shipping, as the step's \"Then …\"", async () => {
    const { askedList } = await import("@core/file-page");
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai" });
    send(id, "PROFORMA", {});
    const s = file(id);
    const types = askedList(st, s, s.exporter, Date.parse(AT)).items.map((i) => i.type);
    expect(types.slice(0, 2)).toEqual(["PROFORMA", "INV"]);
    expect(types.indexOf("CMR")).toBeGreaterThan(Math.max(types.indexOf("HEALTH"), types.indexOf("HALAL"), types.indexOf("COO")));
  });
});

describe("a GCC certificate of origin a chamber issued stays to be shown: the agreement asks the State's government agency (D682, manual run 6 M85)", () => {
  it("\"Qassim Chamber of Commerce\" leaves the form open, with its reason; the ministry's passes", async () => {
    const { originClaim } = await import("@core/engine");
    const form = (issuer: string) => {
      const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai" });
      send(id, "PROFORMA", {});
      send(id, "INV", {});
      send(id, "COO", { number: "GCC-26-1", form: "gcc", issuedIn: "SA", issuingBody: issuer, producerName: "Qassim Valley Meat Processing Co." });
      return originClaim(st, file(id))!.proofs.find((p) => p.key === "form")!;
    };
    const chamber = form("Qassim Chamber of Commerce");
    expect(chamber.state).toBe("open");
    expect(chamber.detail!.en).toBe("GCC-26-1, issued by Qassim Chamber of Commerce: a chamber of commerce, not a government agency");
    expect(form("Ministry of Industry and Mineral Resources").state).toBe("ok");
  });
});

describe("a sentence's article before an abbreviation is lower case inside a sentence (D683, manual run 6 M86)", () => {
  it("\"Not shown: a GCC certificate of origin…\", never \"A GCC\"; names and abbreviations keep theirs", async () => {
    const { lowerFirst } = await import("../../web/src/lib/i18n");
    expect(lowerFirst("A GCC certificate of origin, authenticated by the producing State's competent government agency")).toMatch(/^a GCC certificate/);
    expect(lowerFirst("GCC certificate of origin")).toBe("GCC certificate of origin");
    expect(lowerFirst("A.P. Moller-Maersk")).toBe("A.P. Moller-Maersk");
    expect(lowerFirst("Saudi Arabia")).toBe("Saudi Arabia");
  });
});

describe("the originals sent: said as what went and how, and a heading never left over nothing (D684, manual run 6 M92)", () => {
  it("\"The original health certificate and the original halal certificate went with the truck (…) on …\"", async () => {
    const { originalsCardWords } = await import("@core/link-words");
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai" });
    send(id, "PROFORMA", {}); send(id, "INV", {});
    for (const t of ["HEALTH", "HALAL"]) if (file(id).checklist.some((i) => i.type === t)) send(id, t, {});
    const cmr = item(id, "CMR");
    FORM.submitDocument(st, actor(cmr.owner), id, cmr.key, pdf(`CMR-${id}`), "link", { dates: { etd: "2026-11-16", eta: "2026-11-17" } }, { number: "NCF-CMR-26-07714" });
    const s = file(id);
    s.originalsSent = { at: AT, by: actor(s.exporter).person, ref: "NCF-CMR-26-07714" } as never;
    const w = originalsCardWords(st, s, s.exporter);
    expect(w?.sent?.en).toMatch(/^The original health certificate and the original halal certificate went with the truck \(NCF-CMR-26-07714\) on /);
    expect(w?.sent?.ar).toMatch(/أُرسلت مع الشاحنة \(NCF-CMR-26-07714\)/);
  });
  it("a block whose line the page already said, with nothing else of its own, is not shown", async () => {
    const { onePage } = await import("@core/page");
    const said = { en: "Sent 16 Nov 2026 · NCF-CMR-26-07714", ar: "أُرسلت في 16 نوفمبر 2026 · NCF-CMR-26-07714" };
    const out = onePage([
      { id: "what it is asked for", shown: true, title: { en: "Asked of you", ar: "المطلوب منكم" }, rows: [{ heading: { en: "Road consignment note (CMR)", ar: "إشعار الشحن البري" }, line: said }] },
      { id: "the originals it sends", shown: true, title: { en: "The originals for Bayan Foods Trading", ar: "الأصول إلى بيان" }, line: { en: "Sent (NCF-CMR-26-07714) on 16 Nov 2026.", ar: "أُرسلت (NCF-CMR-26-07714) في 16 نوفمبر 2026." } },
    ] as never, [], []);
    expect(out[1].shown).toBe(false);
  });
});

describe("the customs card says what turning the switch on sends only while it is off (D688, manual run 6 M93)", () => {
  it("on once the broker accepts: no \"They see Commercial invoice, …\" beside \"Once the broker accepts\"; off: the documents named in the sentence", async () => {
    const { customsCardWords } = await import("@core/file-words");
    const { govShare } = await import("@core/view");
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai", share: false });
    send(id, "PROFORMA", {}); send(id, "INV", {});
    send(id, "COO", { number: "GCC-26-1", form: "gcc", issuedIn: "SA", issuingBody: "Ministry of Industry and Mineral Resources", producerName: "Qassim Valley Meat Processing Co." });
    for (const t of ["PL", "HEALTH", "HALAL"]) if (file(id).checklist.some((i) => i.type === t && !i.doc)) send(id, t, {});
    const s = file(id);
    const card = () => customsCardWords(st, s, { canShare: true, share: govShare(st, s, s.importer), now: Date.parse(AT) });
    s.customs.shareOnAccept = true;
    expect(card().theySee).toBeUndefined();
    delete s.customs.shareOnAccept;
    const w = card().theySee!;
    expect(w.en).toMatch(/^Turning it on sends the broker appointment, commercial invoice, GCC certificate of origin\b/);
    expect(w.en).toMatch(/Documents that come in later follow as you send them\.$/);
    expect(w.ar).toMatch(/^بتشغيله تُرسل تفويض المخلّص الجمركي والفاتورة التجارية/);
  });
});

describe("a shipment asked of a broker: its documents listed as one line, and when they reach it said as the importer works (D689, manual run 6 M94)", () => {
  it("\"Commercial invoice, packing list, …\"; \"You get them as Gulf … sends them on to you\" while the importer sends them on itself", async () => {
    const { askedBrief } = await import("@core/view");
    const { briefCard } = await import("@core/requests-card");
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai", share: false });
    const s = file(id);
    delete s.autoRelease;
    const card = () => briefCard(st, askedBrief(st, s), Date.parse(AT));
    const items = card().docs.map((d) => d.items.en).join(" | ");
    expect(items).toMatch(/Commercial invoice, (packing list|GCC certificate of origin)/);
    expect(items).not.toMatch(/, [A-Z][a-z]+ (list|certificate|invoice|note)\b/);
    expect(card().docsReach.en).toBe(`You get them as ${st.orgs[s.importer].short!.en} sends them on to you.`);
    s.autoRelease = { by: "p-fatima", at: AT };
    expect(card().docsReach.en).toBe("You get them once you accept.");
  });
});

describe("customs has one name on a page: the lead's parties and the switch below it (D690, manual run 6 M95)", () => {
  it("\"Customs at Nuwaiseeb border\" in both, never \"Customs (Nuwaiseeb border)\"", async () => {
    const { partyLabel, partiesUsingWords } = await import("@core/plan");
    const { CUSTOMS } = await import("@core/gov");
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai", share: false });
    const s = file(id);
    expect(partyLabel(st, s, CUSTOMS)).toEqual({ en: "Customs at Nuwaiseeb border", ar: "جمارك منفذ النويصيب" });
    expect(partiesUsingWords(st, s, [CUSTOMS]).en).toContain("Customs at Nuwaiseeb border");
    s.customs.shared = true;
    expect(customsSwitchWords(st, s, s.importer).state!.en).toMatch(/^Customs at Nuwaiseeb border sees it\b/);
  });
});

describe("no duty is said with its reason, as the declaration sheet says it, on every screen (D691, manual run 6 M96)", () => {
  it("the file's key facts: \"None, as the goods are of GCC origin under certificate …\", never \"None, as the goods are duty-free\"", async () => {
    const { factsCard } = await import("@core/facts-card");
    const { dutySaid } = await import("@core/filing");
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai", share: false });
    send(id, "PROFORMA", {});
    send(id, "INV", { lines: [{ hs: "020230900000", desc: "Frozen boneless beef", qty: 1000, unit: "kg", unitPrice: 30, amount: 30000, origin: "SA" }] });
    send(id, "COO", { number: "MIM-GCC-26-30518", form: "gcc", issuedIn: "SA", issuingBody: "Ministry of Industry and Mineral Resources", producerName: "Qassim Valley Meat Processing Co." });
    const s = file(id);
    const { seesGovSide } = await import("@core/view");
    s.customs.shared = true;
    expect(seesGovSide(st, s, s.importer)).toBe(true);
    const duty = factsCard(st, s, s.importer, imp).duty;
    const sheet = dutySaid(st, s, { L: (x) => x.en, tx: (en) => en, lang: "en" });
    expect(sheet).toMatch(/^None, as the goods are of GCC origin under certificate MIM-GCC-26-30518/);
    expect(duty?.en).toBe(sheet);
  });
});

describe("no duty on Arab goods said once, with its certificate (run C12)", () => {
  it("\"of Arab origin (GAFTA) under certificate …\", never \"under GAFTA under certificate\"", async () => {
    const { msg, render } = await import("@core/msg");
    const en = render(msg("filing.gccNone", { arab: { key: "yes" }, n: { n: 1 }, nums: { list: [{ code: "BCC-GAFTA-27-11842" }] } }), "en");
    expect(en).toBe("None, as the goods are of Arab origin (GAFTA) under certificate BCC-GAFTA-27-11842");
    expect(en.match(/\bunder\b/g)).toHaveLength(1);
  });
});

describe("the sheet's save buttons name the document in its place in the sentence (D692, manual run 6 M97)", () => {
  it("\"Save the commercial invoice\", never \"Save Commercial invoice\"", async () => {
    const { filingPackageWords } = await import("@core/broker-words");
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai", share: false });
    send(id, "PROFORMA", {}); send(id, "INV", {});
    const s = file(id), inv = s.checklist.find((i) => i.type === "INV")!.doc!;
    expect(filingPackageWords(st, s, { attached: 1, passed: 1, toNote: 0 }).save({ id: inv }).en).toBe("Save the commercial invoice");
  });
});

describe("the documents that make a file ready reach the broker in one notice, the one that says it is ready (D694, manual run 6 M99)", () => {
  it("sending the last documents on: \"Ready to declare\", naming who sent what, and no \"sent you\" notice beside it", async () => {
    const id = open({ country: "SA", mode: "land", post: "nuwaiseeb", codes: ["020230900000"], billKind: undefined, incoterm: "DAP Al-Rai", share: false });
    const s = file(id);
    delete s.autoRelease;
    send(id, "PROFORMA", {}); send(id, "INV", {});
    send(id, "COO", { number: "MIM-GCC-26-30518", form: "gcc", issuedIn: "SA", issuingBody: "Ministry of Industry and Mineral Resources", producerName: "Qassim Valley Meat Processing Co." });
    for (const i of file(id).checklist.filter((x) => !x.doc && x.owner === s.exporter && x.type !== "CMR")) send(id, i.type, {});
    const cmr = item(id, "CMR");
    FORM.submitDocument(st, actor(cmr.owner), id, cmr.key, pdf(`CMR-${id}`), "link", { dates: { etd: "2026-10-01", eta: "2026-10-02" } }, { number: "NCF-CMR-26-07714" });
    const before = new Set(st.notices);
    const plan = releasePlan(st, file(id))!;
    COMMANDS.releaseDocuments(st, imp, id, plan.to, plan.docs);
    const toBroker = st.notices.filter((n) => !before.has(n) && n.org === s.broker);
    expect(toBroker.map((n) => n.title.en)).toEqual([`Ready to declare · ${id}`]);
    expect(toBroker[0].body.en).toMatch(/ sent you \d+ documents: commercial invoice, .*\. Every document is in and checked\.$/);
    expect(toBroker[0].body.ar).toMatch(/جميع المستندات مقدّمة ومفحوصة\.$/);
  });
});

describe("the new-file form says who adds the sailing dates when no forwarder is named (D695, manual run 7 M101)", () => {
  it("\"you add them\" with none, \"your forwarder adds them\" with one, the supplier's side when it books", async () => {
    const { openingWords } = await import("@core/goods-words");
    const doc = { en: "charter party bill of lading", ar: "سند الشحن بموجب مشارطة الإيجار" };
    expect(openingWords.bookingDates(doc, true, undefined, false).en).toBe("Dates and where the goods leave from come with the booking: you add them to the file, and the charter party bill of lading confirms them.");
    expect(openingWords.bookingDates(doc, true, undefined, true).en).toMatch(/: your forwarder adds them to the file/);
    expect(openingWords.bookingDates(doc, false, { en: "Punjab Basmati Exports Pvt. Ltd.", ar: "Punjab Basmati Exports Pvt. Ltd." }).en).toMatch(/: Punjab Basmati Exports Pvt\. Ltd\. or its forwarder adds them/);
    expect(openingWords.bookingDates(doc, true, undefined, false).ar).toMatch(/تضيفونها إلى الملف/);
  });
});

describe("a duty exemption is offered only where the goods carry duty (D696, manual run 7 M102)", () => {
  it("rice, free of duty: no \"Record the exemption\"; lamps, dutiable: offered", async () => {
    const { canRecordDutyExempt, exemptLines } = await import("@core/policy");
    const rice = file(open({ country: "IN", codes: ["100630000000"], incoterm: "FOB", share: false }));
    expect(exemptLines(st, rice)).toEqual([]);
    expect(canRecordDutyExempt(st, rice, imp)).toBe(false);
    const lamps = file(open({ share: false }));
    expect(canRecordDutyExempt(st, lamps, imp)).toBe(true);
  });
});

describe("a document's help is titled as its row names it (D697, manual run 7 M103)", () => {
  it("a charter party bill's \"?\" reads \"Charter party bill of lading\", never \"Bill of lading\"", async () => {
    const { docHelp } = await import("@core/terms");
    expect(docHelp("BL", { mode: "sea", billKind: "paper", bulk: true } as never)!.title.en).toBe("Charter party bill of lading");
    expect(docHelp("BL")!.title.en).toBe("Bill of lading");
  });
});

describe("the importer's own overdue document leads before recording the original bills (D699, manual run 7, M105)", () => {
  it("a permit overdue while the bills are on their way: the permit leads; sent, the bills do", () => {
    const id = open({ country: "IN", post: "shuaiba", exporter: "ningbo", incoterm: "FOB Kandla", codes: ["100630000000"], billKind: "paper" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PBE/PI/26-27/0412", date: "2026-09-20" });
    const bl = item(id, "BL");
    Object.assign(file(id), { etd: "2026-09-29", eta: "2026-10-06" });
    send(id, "BL", { number: "CBS-SH2611-01", date: "2026-09-29", vessel: "MV SEA HARMONY", voyage: "SH-2611", pod: "shuaiba", packages: 10000, grossKg: 502000, etd: "2026-09-29", eta: "2026-10-06", originals: 3 });
    COMMANDS.sendOriginals(st, actor(bl.owner), id, "DHL Express", "7731 4420 9918");
    const s = file(id), permit = s.checklist.find((i) => i.type === "PAAF" && i.owner === s.importer)!;
    expect(permit).toBeTruthy();
    permit.dueAt = "2026-09-28T00:00:00.000Z";
    expect(s.originalsSent).toBeTruthy();
    const held = releasePlan(st, s);
    if (held) COMMANDS.releaseDocuments(st, imp, id, held.to, held.docs);
    expect(planOf("gulf", id).title).toMatch(/import permit/i);
    send(id, "PAAF", { number: "PAAF-IMP-26-44718", date: "2026-09-27" });
    const plan = releasePlan(st, file(id));
    if (plan) COMMANDS.releaseDocuments(st, imp, id, plan.to, plan.docs);
    expect(planOf("gulf", id).title).toMatch(/Record the original bills of lading received/);
  });
});

describe("a document's note shown alone is closed with its stop (D700, manual run 7, M106)", () => {
  it("the bill's note on the upload form ends with a stop in both languages; a composed lead doesn't double it", () => {
    const id = open({ billKind: "paper" });
    const rule = st.rules.find((r) => r.id === "M-BL")!;
    const note = ruleNote(rule, file(id), st);
    expect(note.en).toMatch(/to order and endorsed\.$/);
    expect(note.ar).toMatch(/\.$/);
    for (const r of st.rules.filter((x) => x.note)) { const n = ruleNote(r, file(id), st); expect(n.en).toMatch(/[.!?]$/); expect(n.en).not.toMatch(/\.\.$/); expect(n.ar).not.toMatch(/\.\.$/); }
  });
});


describe("a document's sheet says a passed deadline as passed (D701, manual run 7, M107)", () => {
  it("the importer's overdue permit: \"It was due on …\", never \"submit it by\" a day gone", async () => {
    const { sheetWords } = await import("@core/sheet-words");
    const id = open({ country: "IN", post: "shuaiba", incoterm: "FOB Kandla", codes: ["100630000000"], billKind: "paper" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PBE/PI/26-27/0412", date: "2026-09-20" });
    const s = file(id), permit = s.checklist.find((i) => i.type === "PAAF" && i.owner === s.importer)!;
    permit.dueAt = "2026-09-28T00:00:00.000Z";
    const w = sheetWords(st, s, permit, imp, Date.parse(AT));
    expect(w.now!.en).toMatch(/^Your step: .+\. It was due on 28 Sept 2026\.$/);
    expect(w.now!.en).not.toMatch(/ by 28 Sept/);
    expect(w.steps[0].when!.en).toBe("was due on 28 Sept 2026");
    expect(w.now!.ar).toMatch(/وكان موعده/);
    permit.dueAt = "2026-10-08T00:00:00.000Z";
    expect(sheetWords(st, s, permit, imp, Date.parse(AT)).now!.en).toMatch(/ by 8 Oct 2026\.$/);
  });
});

describe("the originals' sending names what it carried, never a certificate signed since (D703, manual run 7, M109)", () => {
  it("bills and health certificate couriered, the phytosanitary certificate signed after: the card and the receipt name the two", async () => {
    const { originalsCardWords } = await import("@core/link-words");
    const id = open({ country: "IN", post: "shuaiba", incoterm: "FOB Kandla", codes: ["100630000000"], billKind: "paper" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PBE/PI/26-27/0412", date: "2026-09-20" });
    Object.assign(file(id), { etd: "2026-09-29", eta: "2026-10-06" });
    send(id, "HEALTH", { number: "EIC/MUM/HC/26/50211", date: "2026-09-27" });
    const bl = item(id, "BL");
    send(id, "BL", { number: "CBS-SH2611-01", date: "2026-09-29", vessel: "MV SEA HARMONY", voyage: "SH-2611", pod: "shuaiba", packages: 10000, grossKg: 502000, originals: 3 });
    const from = bl.owner === file(id).importer ? "ningbo" : bl.owner;
    expect(originalsCardWords(st, file(id), from)?.how.en).not.toMatch(/phytosanitary/);
    COMMANDS.sendOriginals(st, actor(from), id, "DHL Express", "7731 4420 9918");
    send(id, "PAAF", { number: "PAAF-IMP-26-44718", date: "2026-09-27" });
    send(id, "PHYTO", { number: "PPQS/KDL/2026/118842", date: "2026-09-30" });
    const card = originalsCardWords(st, file(id), from)!;
    expect(card.sent!.en).toMatch(/original health certificate sent by DHL Express/);
    expect(card.sent!.en).not.toMatch(/phytosanitary/);
    expect(card.sent!.ar).not.toMatch(/الصحة النباتية/);
  });
});

describe("a sheet says who the bill and the freight invoice come from, as the help does (D705, manual run 7, M112)", () => {
  it("bulk on a chartered vessel: the vessel's owners; in containers: the shipping line", async () => {
    const { sheetWords } = await import("@core/sheet-words");
    const id = open({ country: "IN", post: "shuaiba", incoterm: "FOB Kandla", codes: ["100630000000"], billKind: "paper" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    const s = file(id);
    const words = (t: string) => { const it = s.checklist.find((i) => i.type === t)!; return sheetWords(st, s, it, actor(it.owner === s.importer ? "gulf" : it.owner), Date.parse(AT)).now?.en ?? ""; };
    expect(words("FREIGHT")).toMatch(/get it from the shipping line/);
    s.bulk = true;
    expect(words("FREIGHT")).toMatch(/get it from the vessel's owners/);
    expect(words("BL")).toMatch(/vessel's owners or their agent/);
    expect(words("BL")).not.toMatch(/shipping line/);
  });
});

describe("a view made again of a view keeps the whole file's step order (D706, manual run 7, M113)", () => {
  it("shipped before the order was accepted on Sila: the broker reads the order's acceptance first, as the importer does", async () => {
    const { guideSteps } = await import("@core/file-page");
    const id = open({ country: "IN", post: "shuaiba", incoterm: "FOB Kandla", codes: ["100630000000"], billKind: "paper" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    Object.assign(file(id), { etd: "2026-09-25", eta: "2026-10-06" });
    send(id, "PROFORMA", { number: "PBE/PI/26-27/0412", date: "2026-09-20" });
    send(id, "BL", { number: "CBS-SH2611-01", date: "2026-09-25", vessel: "MV SEA HARMONY", voyage: "SH-2611", pod: "shuaiba", packages: 10000, grossKg: 502000, originals: 3 });
    const broker = file(id).broker!;
    const once = viewFor(st, broker), twice = viewFor(once, broker);
    const keys = (v: typeof st) => guideSteps(v, v.shipments.find((x) => x.id === id)!, broker, Date.parse(AT)).map((x) => x.key);
    expect(twice.shipments.find((x) => x.id === id)!.stepOrder).toEqual(once.shipments.find((x) => x.id === id)!.stepOrder);
    expect(keys(twice)).toEqual(keys(once));
    expect(keys(twice).indexOf("order")).toBeLessThan(keys(twice).indexOf("shipping"));
  });
});

describe("a view made again of a view is the same view, for every party (D707, manual run 7, M113)", () => {
  it("the browser makes its party's view of what the server sent: nothing in it may change", () => {
    const diffs: string[] = [];
    for (const org of Object.keys(st.orgs)) {
      const once = viewFor(st, org), twice = viewFor(once, org);
      for (const s of once.shipments) {
        const t = twice.shipments.find((x) => x.id === s.id);
        if (!t) { diffs.push(`${org} ${s.id} dropped`); continue; }
        for (const f of Object.keys(s) as (keyof typeof s)[]) if (JSON.stringify(s[f]) !== JSON.stringify(t[f])) diffs.push(`${org} ${s.id}.${String(f)}`);
      }
      for (const k of Object.keys(once) as (keyof typeof once)[]) if (k !== "shipments" && JSON.stringify(once[k]) !== JSON.stringify(twice[k])) diffs.push(`${org} .${String(k)}`);
    }
    expect(diffs).toEqual([]);
  });
});

describe("the customs pack names the documents still to come (D708, manual run 7, M115; M275, 1 December)", () => {
  it("\"the delivery order is still to come\", never a bare count customs has to look up", async () => {
    const { packWords } = await import("@core/customs-words");
    const s = file(open());
    const key = (t: string) => s.checklist.find((i) => i.type === t)!.key;
    expect(packWords(st, s, { arrived: false, reviewed: false, open: [key("DO")] }).preparing.en).toMatch(/from the documents: the delivery order is still to come\.$/);
    expect(packWords(st, s, { arrived: false, reviewed: false, open: [key("INV"), key("BL")] }).preparing.en).toMatch(/: the commercial invoice and sea waybill are still to come\.$/);
    expect(packWords(st, s, { arrived: false, reviewed: false, open: [key("DO")] }).preparing.ar).toMatch(/وبقي منها: إذن التسليم\.$/);
  });
});

describe("the importer waits for its broker to collect the delivery order from the shipping agent (D709, manual run 7, M116)", () => {
  it("no agent on the file: \"Waiting for … to collect the delivery order from the shipping agent\", never \"to send\" it", () => {
    const id = open({ billKind: "paper" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    const s = file(id);
    Object.assign(s, { etd: "2026-09-20T00:00:00.000Z", eta: "2026-09-30T00:00:00.000Z", arrivedAt: "2026-09-30T00:00:00.000Z" });
    // every other document in: the delivery order alone is open, held by the broker while no agent is named
    for (const i of s.checklist) if (i.type !== "DO" && i.state === "to_submit") i.state = "checked";
    const dO = item(id, "DO");
    expect(s.agent).toBeFalsy();
    expect(dO.owner).toBe("mirqab");
    const p = planOf("gulf", id);
    expect(p.title).toMatch(/^Waiting for .+ to collect the delivery order from the shipping agent$|^Mark the goods released once customs releases them$/);
    expect(p.title).not.toMatch(/to send/);
    const v = viewFor(st, "gulf"), vs = v.shipments.find((x) => x.id === id)!, o = v.orgs.gulf, pp = Object.values(v.people).find((x) => x.org === "gulf")!;
    const me = { ws: "trade", org: o, person: pp, actor: { org: "gulf", person: pp.id }, admin: true, licensed: true, st: v } as unknown as Parameters<typeof planFor>[1];
    const ar = planFor(vs, me, Date.parse(AT), { L: (x: { ar: string }) => x.ar, lang: "ar", tx: (_en: string, a: string) => a } as never)!;
    // (the rows set checked by hand here carry no document, so the engine's lead finds nothing in to wait on: its own act,
    // as the English above)
    expect(ar.title).toMatch(/^بانتظار أن يستلم .+ إذن التسليم من الوكيل الملاحي$|^سجّلوا الإفراج حين تفرج الجمارك عن البضاعة$/);
  });
});

describe("the declaration's marks are the goods' marks a checked document states, bulk included (D710, manual run 7, M117)", () => {
  it("bagged rice on a chartered vessel: the invoice's marks, where the sheet read \"—\"", async () => {
    const id = open({ country: "IN", post: "shuaiba", incoterm: "FOB Kandla", codes: ["100630000000"], billKind: "paper", bulk: true });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "INV", { number: "PBE/EX/26-27/0412", date: "2026-09-30", currency: "USD", incoterm: "FOB Kandla", marks: "BAYAN / KUWAIT / PBE-0412", packages: 10000, grossKg: 502000,
      lines: [{ desc: { en: "Basmati rice", ar: "أرز بسمتي" }, hs: "100630000000", qty: 500000, unit: "KGM", unitPrice: 1.15, value: 575000, netKg: 500000, grossKg: 502000, packages: 10000, origin: "IN" }] });
    expect(file(id).bulk).toBe(true);
    const rows = sheetRows(st, file(id), st.orgs.mirqab, words as never);
    const marks = rows.find((r) => r.k === "Marks and numbers")!;
    expect(marks.v).toBe("BAYAN / KUWAIT / PBE-0412");
    expect(marks.from?.type).toBe("INV");
    // the WCO data carries the same marks on each item's packaging
    const { wcoDataset } = await import("@core/wco");
    const goods = (wcoDataset(st, file(id)) as { Declaration: { GoodsShipment: { GovernmentAgencyGoodsItem: { Packaging: { MarksNumbersID?: string }[] }[] } } }).Declaration.GoodsShipment.GovernmentAgencyGoodsItem;
    expect(goods[0].Packaging[0].MarksNumbersID).toBe("BAYAN / KUWAIT / PBE-0412");
  });
});

describe("Kuwait's border posts are places a delivery term can name (D711, manual run 8, M118)", () => {
  it("\"Salmi\" finds the Salmi border, not only Salmiya; Nuwaiseeb is there; Abdali, which UNECE lists, once", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const { placesIn, searchPlaces } = await import("@core/places");
    const file = JSON.parse(fs.readFileSync(path.join(__dirname, "../../web/public/data/locode/KW.json"), "utf8"));
    const kw = placesIn("KW", file);
    expect(searchPlaces(kw, "Salmi", "land")[0]).toMatchObject({ name: "Salmi border", code: "" });
    expect(searchPlaces(kw, "Nuwaiseeb", "land")[0]?.name).toBe("Nuwaiseeb border");
    expect(kw.filter((p) => [p.name, ...(p.aliases ?? [])].some((n) => /abdali/i.test(n)))).toHaveLength(1);
    // (another country's list gains nothing)
    expect(placesIn("SA", []).length).toBe(0);
  });
});

describe("a route by sea and on by truck under one multimodal bill says both (D712, manual run 8, M119)", () => {
  it("the supplier's order and the broker's brief: \"Sea and land from China to Salmi border\"; a plain truck stays \"Land\"", async () => {
    const { orderAnswerWords } = await import("@core/link-words");
    const { askedBriefWords } = await import("@core/requests-words");
    const { travelsBy } = await import("@core/mode-words");
    expect(travelsBy({ mode: "land", multimodal: true }).ar).toBe("بحري وبري");
    const id = open({ mode: "land", post: "salmi", incoterm: "CPT Salmi border", country: "CN", billKind: undefined });
    expect(orderAnswerWords(st, file(id)).route.en).toBe("Land from China to Salmi border");
    file(id).multimodal = true;
    expect(orderAnswerWords(st, file(id)).route.en).toBe("Sea and land from China to Salmi border");
    expect(orderAnswerWords(st, file(id)).route.ar).toMatch(/^بحري وبري من الصين إلى منفذ السالمي/);
    const s = file(id);
    const x = { id, importer: s.importer, exporter: s.exporter, goods: { en: "Chairs", ar: "كراسي" }, mode: s.mode, multimodal: true as const, post: s.post, origin: s.origin };
    expect(askedBriefWords(st, x).route.en).toBe("Sea and land from China to Salmi border");
    // a place that names its country already: the country once, and the Arabic comma in Arabic (audit SCR-006)
    delete file(id).multimodal;
    file(id).origin.place = { en: "Ningbo-Zhoushan, China", ar: "نينغبو-تشوشان، الصين" };
    expect(orderAnswerWords(st, file(id)).route.en).toBe("Land from Ningbo-Zhoushan, China to Salmi border");
    expect(orderAnswerWords(st, file(id)).route.ar).not.toMatch(/الصين[,،] الصين|,/);
  });
});

describe("the seller waits on the forwarder it named for what that forwarder sends for it (D713, manual run 8, M120)", () => {
  it("CPT, its own documents in, its multimodal bill asked of its forwarder: a wait on the forwarder, \"2 of 4 not submitted yet\"", async () => {
    const { askedList } = await import("@core/file-page");
    const { partDone, sentForSeller } = await import("@core/policy");
    const id = open({ mode: "land", post: "salmi", incoterm: "CPT Salmi border", country: "CN", billKind: undefined, multimodal: true });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    for (const t of ["PROFORMA", "INV"]) send(id, t, { number: `${t}-1`, date: "2026-09-30" });
    for (const i of file(id).checklist) if (i.type === "PL") i.state = "checked";
    COMMANDS.nameForwarder(st, actor("ningbo"), id, { name: "Harbourline Multimodal Logistics Co., Ltd.", email: "ops@harbourline.example", country: "CN" });
    const s = file(id);
    expect(s.checklist.filter((i) => sentForSeller(s, "ningbo", i)).map((i) => i.type).sort()).toEqual(["ENTRYDECL", "FBL"]);
    expect(partDone(s, "ningbo")).toBe(false);
    const p = planOf("ningbo", id);
    expect(p.title).toMatch(/^Waiting for Harbourline Multimodal Logistics Co\., Ltd\. to (send|issue) the multimodal bill of lading/);
    expect(p.title).not.toMatch(/Nothing needed/);
    expect(askedList(st, s, "ningbo", Date.parse(AT)).words.sub!.en).toMatch(/^2 of \d+ not submitted yet/);
  });
});

describe("a transport document naming another port of entry than the file's goes back to its sender (D715, manual run 8, M122)", () => {
  it("a multimodal bill delivering at Nuwaiseeb on a file entering at Salmi fails, and passes once it names Salmi", () => {
    const id = open({ mode: "land", post: "salmi", incoterm: "CPT Salmi border", country: "CN", billKind: undefined, multimodal: true, etd: "2026-09-28", eta: "2026-10-20" });
    send(id, "FBL", { number: "HMLSZX2611038", date: "2026-09-30", pod: "Nuwaiseeb border" });
    const place = () => file(id).checks.find((c) => c.key === "place");
    expect(place()?.state).toBe("fail");
    expect(place()?.detail.en).toBe("Multimodal bill of lading: Nuwaiseeb border, not Salmi border, the file's port of entry");
    expect(place()?.detail.ar).toBe("سند الشحن متعدد الوسائط: منفذ النويصيب، وليس منفذ السالمي منفذ الدخول في الملف");
    expect(item(id, "FBL").state).toBe("needs_correction");
    send(id, "FBL", { number: "HMLSZX2611038", date: "2026-09-30", pod: "Salmi border" });
    expect(place()?.state).toBe("pass");
    expect(place()?.detail.en).toBe("Multimodal bill of lading: Salmi border");
    expect(item(id, "FBL").state).toBe("checked");
  });
  it("the seller whose forwarder's bill went back reads it as being corrected, not as sent (M123)", async () => {
    const { forwarderSendsLine } = await import("@core/link-words");
    const id = open({ mode: "land", post: "salmi", incoterm: "CPT Salmi border", country: "CN", billKind: undefined, multimodal: true, etd: "2026-10-05", eta: "2026-10-20" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    COMMANDS.nameForwarder(st, actor("ningbo"), id, { name: "Harbourline Multimodal Logistics Co., Ltd.", email: "ops@harbourline.example", country: "CN" });
    const fwd = file(id).forwarder!;
    FORM.submitDocument(st, actor(fwd), id, item(id, "FBL").key, pdf(`FBL-${id}`), "link", undefined, { number: "HMLSZX2611038", date: "2026-09-30", pod: "Nuwaiseeb border" } as never);
    expect(item(id, "FBL").state).toBe("needs_correction");
    expect(forwarderSendsLine(st, file(id), item(id, "FBL"))).toEqual({ en: "Being corrected by Harbourline Multimodal Logistics Co., Ltd.", ar: "قيد التصحيح لدى Harbourline Multimodal Logistics Co., Ltd." });
  });
  it("the seller reads its forwarder's declaration at the first point of entry as sent, though it may not open it (M125)", async () => {
    const { forwarderSendsLine } = await import("@core/link-words");
    const { viewFor } = await import("@core/view");
    const id = open({ mode: "land", post: "salmi", incoterm: "CPT Salmi border", country: "CN", billKind: undefined, multimodal: true, etd: "2026-10-05", eta: "2026-10-20" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    COMMANDS.nameForwarder(st, actor("ningbo"), id, { name: "Harbourline Multimodal Logistics Co., Ltd.", email: "ops@harbourline.example", country: "CN" });
    const fwd = file(id).forwarder!;
    FORM.submitDocument(st, actor(fwd), id, item(id, "FBL").key, pdf(`FBL-${id}`), "link", undefined, { number: "HMLSZX2611038", date: "2026-09-30", pod: "Salmi border" } as never);
    FORM.submitDocument(st, actor(fwd), id, item(id, "ENTRYDECL").key, pdf(`ED-${id}`), "link", undefined, { number: "DMM-TR-2026-0918844", date: "2026-09-30", issuedIn: "SA", issuingBody: "Customs, King Abdulaziz Port, Dammam", dutyPaid: false } as never);
    const v = viewFor(st, "ningbo"), s = v.shipments.find((x) => x.id === id)!, it = s.checklist.find((i) => i.type === "ENTRYDECL")!;
    expect([it.state, it.doc]).toEqual(["checked", undefined]);
    expect(forwarderSendsLine(v, s, it).en).toBe("Sent by Harbourline Multimodal Logistics Co., Ltd.");
  });
  it("a sea bill discharging at the file's port by its code passes; a place none of the posts is said (audit DCT-04)", () => {
    const id = open({ etd: "2026-09-28", eta: "2026-10-20" });
    send(id, "BL", { number: "SWB-1", date: "2026-09-30", pod: "Shuwaikh Port", podCode: "KWSWK" });
    expect(file(id).checks.find((c) => c.key === "place")?.state).toBe("pass");
    const other = open({ etd: "2026-09-28", eta: "2026-10-20" });
    send(other, "BL", { number: "SWB-2", date: "2026-09-30", pod: "Dammam" });
    // (a sea bill on a file arriving by sea: a place none of Kuwait's posts is said, for its sender to check; only the sea
    // leg of a multimodal bill ends at such a port, audit DCT-04)
    expect(file(other).checks.find((c) => c.key === "place")?.state).toBe("warn");
  });
});

describe("a seller that still sends the originals keeps its link past the declaration (D719, manual run 8, M126)", () => {
  it("open account, its forwarder's multimodal bill in: the link stays live until it records the originals sent", async () => {
    const { owesOriginals } = await import("@core/originals");
    const { linkLive } = await import("@core/view");
    const id = open({ mode: "land", post: "salmi", incoterm: "CPT Salmi border", country: "CN", billKind: undefined, multimodal: true, etd: "2026-10-05", eta: "2026-10-20" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    COMMANDS.nameForwarder(st, actor("ningbo"), id, { name: "Harbourline Multimodal Logistics Co., Ltd.", email: "ops@harbourline.example", country: "CN" });
    FORM.submitDocument(st, actor(file(id).forwarder!), id, item(id, "FBL").key, pdf(`FBL-${id}`), "link", undefined, { number: "HMLSZX2611038", date: "2026-09-30", pod: "Salmi border" } as never);
    // (everything else asked of the seller in: only the originals keep its link)
    for (const i of file(id).checklist) if (i.owner === "ningbo") i.state = "checked";
    file(id).declaration.state = "approved";
    const req = { to: "ningbo", state: "open" as const, until: undefined, withdrawn: undefined, declined: undefined };
    expect(owesOriginals(st, file(id), "ningbo")).toBe(true);
    expect(planOf("ningbo", id).title).toMatch(/^Send the original/);
    // (why they travel, said as who acts on one of them: manual run 9, M134)
    expect(planOf("ningbo", id).body).toMatch(/ by courier: the goods are delivered against one of them\. Record the courier and tracking number\.$/);
    expect(linkLive(file(id), req, undefined, false, owesOriginals(st, file(id), "ningbo"))).toBe("live");
    COMMANDS.sendOriginals(st, actor("ningbo"), id, "DHL Express", "4471229031");
    expect(owesOriginals(st, file(id), "ningbo")).toBe(false);
    expect(linkLive(file(id), req, undefined, false, owesOriginals(st, file(id), "ningbo"))).toBe("done");
    // the importer records them in hand, as a sea bill's: the goods are delivered at the border against one (M128)
    const { canReceiveBills } = await import("@core/policy");
    expect(canReceiveBills(st, file(id), imp)).toBe(true);
    // (its step while the goods are on their way, beside the release once they are here)
    // (on the engine's lead it is the importer's own step, whose title names the originals: its button says "them")
    expect(planOf("gulf", id).primary).toMatchObject({ kind: "billsIn", label: expect.stringMatching(/^Record (the originals|them) received$/) });
    const { originalsAt } = await import("@core/bills");
    expect(originalsAt(st, file(id))).toBe("toImporter");
    COMMANDS.receiveBills(st, imp, id);
    expect(file(id).originals?.receivedAt).toBeTruthy();
    // (and where they are, as every screen reads it: with the importer, M130)
    expect(originalsAt(st, file(id))).toBe("importer");
  });
});

describe("a corrected transport document says the place it now brings the goods in at (D722, manual run 8, M129)", () => {
  it("Nuwaiseeb to Salmi on a multimodal bill: the place of delivery, not \"the same details\"", async () => {
    const { versionChanges } = await import("@core/doc-words");
    const was = { type: "FBL", number: "HMLSZX2611038", pod: { en: "Nuwaiseeb border", ar: "منفذ النويصيب" } } as never;
    const now = { type: "FBL", number: "HMLSZX2611038", pod: { en: "Salmi border", ar: "منفذ السالمي" } } as never;
    expect(fragment(versionChanges(was, now, "land")!)).toEqual({ en: "place of delivery Nuwaiseeb border → Salmi border", ar: "مكان التسليم من منفذ النويصيب إلى منفذ السالمي" });
  });
});

describe("a transfer to another account than the proforma's (manual run 9, M132, M133)", () => {
  it("with no broker yet, the recall leads the importer's file, not the broker's appointment (audit t3-01)", () => {
    const id = open({ billKind: "paper", payment: "advance", incoterm: "CFR Shuwaikh", etd: "2026-10-10", eta: "2026-10-30", broker: undefined });
    expect(file(id).broker).toBeUndefined();
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    send(id, "PROFORMA", { number: "PI-9", date: "2026-09-26", currency: "USD", incoterm: "CFR", total: 14700, payAccount: "TR83 0007 1000 0029 3817 4600 12" });
    send(id, "SETTLE", { number: "KHB-1", date: "2026-09-29", currency: "USD", total: 14700, payAccount: "TR21 0021 8000 0067 1104 5299 38" });
    const p = planOf("gulf", id);
    expect([p.tone, p.title]).toEqual(["fix", "Your transfer isn't as the proforma invoice asks"]);
    expect(p.primary).toMatchObject({ kind: "submit", key: item(id, "SETTLE").key });
    // (the seller confirms the money reached its account all the same: nothing left to recall)
    COMMANDS.confirmPayment(st, actor("ningbo"), id);
    expect(planOf("gulf", id).tone).not.toBe("fix");
  });
  it("the importer reads what it can do and sends the new transfer's confirmation; the seller's notice names no account", () => {
    const id = open({ billKind: "paper", payment: "advance", incoterm: "CFR Shuwaikh", etd: "2026-10-10", eta: "2026-10-30" });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    const lines = [{ desc: { en: "Cookware sets", ar: "أطقم أواني طبخ" }, hs: "940542000000", qty: 600, unit: "SET", unitPrice: 24.5, value: 14700 }];
    send(id, "PROFORMA", { number: "PI-9", date: "2026-09-26", currency: "USD", incoterm: "CFR", total: 14700, lines, payBank: "Anatolia Trade Bank", payBic: "ANTBTRIS", payAccount: "TR83 0007 1000 0029 3817 4600 12" });
    const before = new Set(st.notices);
    send(id, "SETTLE", { number: "KHB-1", date: "2026-09-29", currency: "USD", total: 14700, payAccount: "TR21 0021 8000 0067 1104 5299 38" });
    expect(file(id).checks.find((c) => c.key === "transfer")?.state).toBe("warn");
    // the seller hears that it differs, and reads how in the file: no account number in an e-mail
    const toSeller = st.notices.filter((n) => !before.has(n) && n.org === "ningbo");
    expect(toSeller.map((n) => n.body.en).join(" ")).toMatch(/it differs from your proforma invoice: see how in Sila\./);
    expect(toSeller.map((n) => `${n.body.en} ${n.body.ar}`).join(" ")).not.toMatch(/TR\d\d/);
    // the importer: the recall leads its file as a fix, whatever else is open (audit t3-01), and the new transfer's
    // confirmation is one click away
    const p = planOf("gulf", id);
    expect(p.tone).toBe("fix");
    expect(p.title).toBe("Your transfer isn't as the proforma invoice asks");
    expect(p.body).toMatch(/It went to account TR21 .*, not the proforma's TR83 .*\. If the money didn't reach your supplier, ask your bank to recall the transfer, pay as the proforma invoice asks, and send that transfer's confirmation\./);
    expect(p.primary).toMatchObject({ kind: "submit", key: item(id, "SETTLE").key, label: "Send the new transfer's confirmation" });
    // (the seller's word that the money arrived stays its own: no hold on it)
    expect(planOf("ningbo", id).title).toMatch(/payment/i);
    // put right: the new transfer to the proforma's account; nothing more to do but wait for the seller
    const before2 = new Set(st.notices);
    send(id, "SETTLE", { number: "KHB-2", date: "2026-09-30", currency: "USD", total: 14700, payAccount: "TR83 0007 1000 0029 3817 4600 12" });
    expect(file(id).checks.find((c) => c.key === "transfer")?.state).toBe("pass");
    // the seller hears of the new transfer as of the first: it traces the payment by its reference
    const again = st.notices.filter((n) => !before2.has(n) && n.org === "ningbo");
    expect(again.map((n) => n.body.en).join(" ")).toMatch(/Its bank's transfer confirmation KHB-2 is on the file\. Confirm in Sila once the money reaches your account/);
    const q = planOf("gulf", id);
    expect(q.tone).not.toBe("fix");
    expect(q.body).not.toMatch(/recall/);
    expect(q.secondary).toBeUndefined();
    // the money in, the seller ships: its originals go by courier, the agent issuing the delivery order against one (M134)
    COMMANDS.confirmPayment(st, actor("ningbo"), id);
    send(id, "INV", { number: "INV-9", date: "2026-09-30", currency: "USD", incoterm: "CFR", total: 14700, lines: lines.map((l) => ({ ...l, origin: "CN", packages: 150, netKg: 3600, grossKg: 4050 })) });
    for (const i of file(id).checklist.filter((x) => !x.doc && x.owner === "ningbo" && x.type !== "BL")) send(id, i.type, {});
    send(id, "BL", { number: "LCCL-9", date: "2026-09-30", vessel: "LEVANT STAR", voyage: "1", consignee: "gulf", originals: 3 });
    expect(planOf("ningbo", id).body).toMatch(/^Send the original bills of lading by courier: .+ issues the delivery order against one of them\. Record the courier and tracking number\.$/);
  });
});

describe("the value the importer gives, spread over its goods, adds up to it (run C13)", () => {
  it("USD 45,400 over three lines is 45,400, never 45,399.99", async () => {
    const { spread } = await import("@core/engine");
    const parts = [0, 1, 2].map((i) => spread(45400, 3, i));
    expect(parts).toEqual([15133.33, 15133.33, 15133.34]);
    expect(Math.round(parts.reduce((a, x) => a + x, 0) * 100)).toBe(4540000);
    expect(spread(undefined, 3, 0)).toBe(0);
    const id = open({ codes: ["100630000000", "300450000001", "851679909999"], value: 45400 });
    expect(Math.round(file(id).lines.reduce((a, l) => a + l.value, 0) * 100)).toBe(4540000);
  });
});

describe("a certificate of analysis is matched to the batches of the goods it is asked for (run C13)", () => {
  it("rice and vitamin tablets: the tablets' batch has its analysis, the rice's needs none", async () => {
    const { runChecks } = await import("@core/engine");
    const id = open({ country: "IN", codes: ["100630000000", "300450000001"], currency: "USD", incoterm: "CIF Shuwaikh", exporter: "ningbo" });
    send(id, "INV", { lines: [
      { hs: "100630000000", desc: "Basmati rice, wholly milled", qty: 20000, unit: "kg", unitPrice: 1.25, amount: 25000, origin: "IN" },
      { hs: "300450000001", desc: "Vitamin C 1000 mg effervescent tablets", qty: 6000, unit: "pcs", unitPrice: 1.5, amount: 9000, origin: "IN", batch: "VC-2705", produced: "2027-03-01", expires: "2029-02-28" }],
      agentName: "Gulf Horizon Trading Co. W.L.L.", producerName: "Konkan Pharma" });
    send(id, "PL", { lines: [
      { hs: "100630", desc: "Basmati rice, in 20 kg bags", packages: 1000, netKg: 20000, grossKg: 20200, batch: "KX-BR-2704", produced: "2027-04-01", expires: "2029-03-31" },
      { hs: "300450", desc: "Vitamin C 1000 mg effervescent tablets", packages: 60, netKg: 900, grossKg: 1020, batch: "VC-2705", produced: "2027-03-01", expires: "2029-02-28" }] });
    send(id, "COA", { covers: { batches: ["VC-2705"] } });
    const c = runChecks(st, file(id)).find((x) => x.key === "analysis-batches");
    expect(c?.state, c?.detail?.en).toBe("pass");
  });
});

describe("a certificate of origin covers the goods of its own country (run C13)", () => {
  it("an Indian chamber's certificate for the Indian goods, the Chinese kettles' origin on the invoice: nothing to correct", async () => {
    const { runChecks } = await import("@core/engine");
    const id = open({ country: "IN", codes: ["100630000000", "851679909999"], currency: "USD", incoterm: "CIF Shuwaikh", exporter: "ningbo" });
    send(id, "INV", { lines: [
      { hs: "100630000000", desc: "Basmati rice, wholly milled", qty: 20000, unit: "kg", unitPrice: 1.25, amount: 25000, origin: "IN" },
      { hs: "851679909999", desc: "Electric kettle, 1.7 L, model KX-K17", qty: 1200, unit: "pcs", unitPrice: 9.5, amount: 11400, origin: "CN" }] });
    send(id, "COO", { number: "IMC-CO-27-118402", issuedIn: "IN", issuingBody: "Indian Merchants' Chamber", lines: [{ hs: "100630", desc: "Basmati rice, wholly milled", qty: 20000, unit: "kg", origin: "IN" }] });
    const checks = runChecks(st, file(id));
    const declared = checks.find((x) => x.key === "declared");
    expect(declared?.detail?.en ?? "").not.toMatch(/certificate of origin has 1/);
    expect(item(id, "COO").state, "the certificate isn't sent back").not.toBe("needs_correction");
    // (one that leaves out goods of its own country still differs)
    const id2 = open({ country: "IN", codes: ["100630000000", "300450000001"], currency: "USD", incoterm: "CIF Shuwaikh", exporter: "ningbo" });
    send(id2, "INV", { lines: [
      { hs: "100630000000", desc: "Basmati rice, wholly milled", qty: 20000, unit: "kg", unitPrice: 1.25, amount: 25000, origin: "IN" },
      { hs: "300450000001", desc: "Vitamin C tablets", qty: 6000, unit: "pcs", unitPrice: 1.5, amount: 9000, origin: "IN", batch: "VC-2705", produced: "2027-03-01", expires: "2029-02-28" }],
      agentName: "Gulf Horizon Trading Co. W.L.L.", producerName: "Konkan Pharma" });
    send(id2, "COO", { number: "IMC-CO-27-118403", issuedIn: "IN", issuingBody: "Indian Merchants' Chamber", lines: [{ hs: "100630", desc: "Basmati rice, wholly milled", qty: 20000, unit: "kg", origin: "IN" }] });
    expect(runChecks(st, file(id2)).find((x) => x.key === "declared")?.detail?.en ?? "").toMatch(/certificate of origin has 1/);
  });
});

describe("the maker an invoice names for the Ministry of Health's goods stands for them alone (run C13)", () => {
  it("rice and vitamin tablets: the tablets' producer is their maker, the rice's isn't", async () => {
    const { producerOf } = await import("@core/filing");
    const id = open({ country: "IN", codes: ["100630000000", "300450000001"], currency: "USD", incoterm: "CIF Shuwaikh", exporter: "ningbo" });
    send(id, "INV", { lines: [
      { hs: "100630000000", desc: "Basmati rice, wholly milled", qty: 20000, unit: "kg", unitPrice: 1.25, amount: 25000, origin: "IN" },
      { hs: "300450000001", desc: "Vitamin C tablets", qty: 6000, unit: "pcs", unitPrice: 1.5, amount: 9000, origin: "IN", batch: "VC-2705", produced: "2027-03-01", expires: "2029-02-28" }],
      agentName: "Gulf Horizon Trading Co. W.L.L.", producerName: "Konkan Pharma Pvt. Ltd." });
    const s = file(id), of = producerOf(st, s);
    expect(of(s.lines[1], 1)).toBe("Konkan Pharma Pvt. Ltd.");
    expect(of(s.lines[0], 0)).not.toBe("Konkan Pharma Pvt. Ltd.");
  });
});

describe("under F terms the importer books, and the seller's own bill comes from the carrier: once booked, it gives the seller the booking (run C14)", () => {
  it("FOB under a credit, a paper bill the seller presents: \"Give … the booking\", never the dates it has given asked again", () => {
    const id = open({ incoterm: "FOB", payment: "lc", billKind: "paper", share: false });
    COMMANDS.answerOrder(st, actor("ningbo"), id, true);
    const lamps = { hs: "940542000000", desc: { en: "LED lamps", ar: "مصابيح ليد" }, qty: 1000, unit: "PCE", unitPrice: 10, value: 10_000, origin: "CN" };
    send(id, "PROFORMA", { number: "PI-1", date: "2026-10-01", currency: "USD", incoterm: "FOB", total: 10_000, lines: [lamps] });
    const lc = item(id, "LC");
    const bank = Object.values(st.orgs).find((o) => o.kind === "bank" && !o.removed)!;
    COMMANDS.shareWithBank(st, imp, id, bank.id, [], [lc.key]);
    FORM.submitDocument(st, { org: bank.id, person: `p-${bank.id}` }, id, lc.key, pdf(`LC-${id}`), "link");
    expect(item(id, "BL").owner).toBe(file(id).exporter);
    Object.assign(file(id), { etd: "2026-10-14", eta: "2026-10-24" });
    const p = planOf("gulf", id);
    expect(p.title).toBe("Give Ningbo Everbright Lighting the booking");
    expect(p.body).toMatch(/The carrier issues it the bill of lading once it has the goods, and it sends the bill of lading into the file\.$/);
    expect(p.primary?.kind).not.toBe("dates");
  });
});

describe("the bank's record of a set says each act once (run C14)", () => {
  it("a row headed \"Documents released to the importer\" or \"Discrepant, refused\" carries no badge saying it again", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../../web/src/components/sila/bank-acts.tsx", import.meta.url), "utf8");
    const row = src.slice(src.indexOf("{say(r.heading)}"), src.indexOf("{say(r.heading)}") + 300);
    expect(row).not.toMatch(/<Badge/);
    // (nor the goods consigned to the bank, whose line reads "Released to … · its reference · its day": run C15, N187)
    expect(src).not.toMatch(/<Badge[^>]*>\{say\(BANK_ACTS_UI\.(released|refused)\)\}/);
  });
});

describe("the importer hands its broker the bill the bank released, in one plain sentence (run C14)", () => {
  it("\"Give it an original …, the one Qibla Bank released to you, endorsed by … to you and signed by you on taking delivery. It settles …\"", async () => {
    const { msg, renderBi } = await import("@core/msg");
    const said = renderBi(msg("lead.planOf.554", { endorsed: { msg: msg("bills.endorsed", { kind: { key: "bank" }, by: { org: "qibla" }, buyer: { org: "gulf" }, you: { key: "yes" } }) },
      named: { key: "yes" }, name: { org: "mirqab" }, anOriginal: { msg: msg("plan.anOriginal", { bill: { docType: "BL" } }) }, gave: { key: "yes" }, via: { key: "bank" }, releasedBy: { org: "qibla" } }), { st });
    expect(said.en).toMatch(/^Give it an original bill of lading, the one Qibla Bank\S* [^,]*released to you, endorsed by Qibla Bank\S* [^,]*to you and signed by you on taking delivery\. It settles the charges and hands the bill in\.$/);
    expect(said.en).not.toMatch(/, which /);
  });
});
