import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS, type NewShipment } from "@core/actions";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Coverage gap G8 (PST-013; docs/build/FINDINGS.md): the rules' refusal codes no test provoked (113 on fbaa3707, by a
// scan of every need(...) and blocker(...) in web/src/lib/sila against every test file: /tmp/audit3/PS/codes-status.txt).
// Each is provoked here as the party that must be refused (or, for a bad input, the party that may act giving it), on
// a file in the state that refuses, and the code asserted with its reason in both languages.
// Belongs in: server/test/refusals-who.test.ts (core lane), beside the 18 provoked before.

const AT = "2026-10-01T09:00:00.000Z";
let st: State;
const as = (person: string) => ({ org: st.people[person].org, person });
const imp = () => as("p-fatima"), seller = () => as("p-chen"), broker = () => as("p-khalid");
const sila = () => as("p-mariam"), officer = () => as("p-noura"), line = () => as("p-pearl");
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
/** the refusal's code and whether its reason is in both languages */
const refused = (f: () => unknown) => {
  try { f(); return "none"; } catch (e) { const r = e as { code?: string; reason?: { en?: string; ar?: string } }; return r.code && r.reason?.en && r.reason?.ar ? r.code : `${r.code ?? String(e)} (no reason in both languages)`; }
};
const open = (more: Partial<NewShipment> = {}, by = imp()) => COMMANDS.createShipment(st, by, {
  mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh",
  codes: ["940542000000"], share: true, broker: "mirqab", payment: "open", billKind: "paper", etd: "2026-10-10", eta: "2026-10-30", ...more,
} as NewShipment) as string;
const text = { en: "Please correct", ar: "يرجى التصحيح" };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); setEnv({ fabricate: false, now: () => Date.parse(AT) }); st = seed(AT); });

describe("G8: who may act", () => {
  it("client_names_supplier: a broker opening a file for its client doesn't name the client's supplier", () => {
    // (createShipment's own check is unreachable under O15, client_opens first: nameSupplier reaches it, audit HLD-004)
    const id = open();
    expect(refused(() => COMMANDS.nameSupplier(st, broker(), id, "mumbai"))).toBe("client_names_supplier");
  });
  it("importer_arranges: only the importer leaves the clearance to another party", () => {
    const id = open({ broker: undefined });
    expect(refused(() => COMMANDS.arrangeClearance(st, broker(), id, { as: "forwarder", org: { name: "Fwd Co", country: "KW", email: "fwd@example.com" } as never }))).toBe("importer_arranges");
  });
  it("not_issuer: only the bill's issuer works on the bill", () => {
    const s = st.shipments.find((x) => x.bl && !x.cancelled)!;
    expect(refused(() => COMMANDS.saveBl(st, imp(), s.id, { vessel: "X" } as never))).toBe("not_issuer");
  });
  it("not_shipper: only the shipper checks the draft bill", () => {
    const s = st.shipments.find((x) => x.bl && !x.cancelled)!;
    expect(refused(() => COMMANDS.answerBl(st, broker(), s.id, true))).toBe("not_shipper");
  });
  it("not_your_papers: a bank's, customs' or Sila's people don't keep a trading company's papers", () => {
    expect(refused(() => COMMANDS.addPaper(st, officer(), "CR" as never))).toBe("not_your_papers");
  });
  it("not_broker: only a customs brokerage invites clients", () => {
    expect(refused(() => COMMANDS.inviteClient(st, imp(), "A client", "client@example.com"))).toBe("not_broker");
  });
  it("own_document: a document isn't sent back by its own sender", () => {
    // the importer sending back a document it sent itself (its own item on the checklist), on a file still open
    const s = st.shipments.find((x) => !x.cancelled && x.importer === "gulf" && x.checklist.some((i) => i.doc && i.owner === "gulf"))!;
    const it_ = s.checklist.find((i) => i.doc && i.owner === "gulf")!;
    expect(refused(() => COMMANDS.returnItem(st, imp(), s.id, it_.key, text))).toBe("own_document");
  });
  it("not_monitored: only a verified foreign supplier keeps its accounts on Sila", () => {
    expect(refused(() => COMMANDS.addAccount(st, imp(), "KW81CBKU0000000000001234560101", "CBK", { sha256: "a".repeat(64), name: "l.pdf", size: 10, mime: "application/pdf" } as never))).toBe("not_monitored");
  });
  it("importer_draws: only the importer draws its shipment under its own credit", () => {
    // the broker that opened the file for its client (as before O15: a file of that time) corrects it, and may (amends),
    // but doesn't draw the shipment under the importer's credit
    const id = open();
    COMMANDS.acceptShipment(st, broker(), id);
    file(id).createdBy = "mirqab";
    expect(refused(() => COMMANDS.correctDetails(st, broker(), id, { credit: "X" } as never))).toBe("importer_draws");
  });
  it("not_your_file: an appointment is signed on one's own open shipment", () => {
    const other = st.shipments.find((s) => s.importer !== "gulf" && !s.cancelled)!;
    expect(refused(() => COMMANDS.appointBroker(st, imp(), "mirqab", true, other.id))).toBe("not_your_file");
  });
  it("not_for_bank: a bank isn't sent the broker's appointment or the company's papers", () => {
    const s = st.shipments.find((x) => x.importer === "gulf" && !x.cancelled && x.checklist.some((i) => i.type === "MANDATE" && i.doc))!;
    const mandate = s.checklist.find((i) => i.type === "MANDATE" && i.doc)!.doc!;
    expect(refused(() => COMMANDS.shareWithBank(st, imp(), s.id, "qibla", [mandate], []))).toBe("not_for_bank");
  });
  it("title_on_file: a file carrying an eBL's title isn't deleted", () => {
    // (the seed's eBL files are all declared, and deleteShipment says "declared" first: an eBL put on a fresh file, nothing
    // on it gone to anyone, is the state the check is for; it is the last of four, after not_importer, declared, documents_out)
    const id = open();
    const ebl = Object.values(st.docs).find((d) => d.ebl)!;
    st.docs["DOC-G8-EBL"] = { ...ebl, id: "DOC-G8-EBL" } as never;
    file(id).docs.push("DOC-G8-EBL");
    expect(refused(() => COMMANDS.deleteShipment(st, imp(), id))).toBe("title_on_file");
  });
});

describe("G8: nothing to act on, or a bad input from the party that may act", () => {
  it("no_link", () => { expect(refused(() => COMMANDS.openedLink(st, seller(), "no-such-token"))).toBe("no_link"); });
  it("no_such_invoice", () => { const id = open(); expect(refused(() => COMMANDS.dropInvoice(st, imp(), id, 7))).toBe("no_such_invoice"); });
  it("has_supplier", () => { const id = open(); expect(refused(() => COMMANDS.nameSupplier(st, imp(), id, "mumbai"))).toBe("has_supplier"); });
  it("no_item", () => { const id = open(); expect(refused(() => COMMANDS.submitDocument(st, seller(), id, "NO-SUCH-KEY"))).toBe("no_item"); });
  it("no_ebl", () => { const id = open(); expect(refused(() => COMMANDS.surrenderEbl(st, imp(), id, "DOC-NONE"))).toBe("no_ebl"); });
  it("nothing_asked", () => { const id = open(); expect(refused(() => COMMANDS.requestItems(st, imp(), id, "ningbo", []))).toBe("nothing_asked"); });
  it("not_theirs", () => { const id = open(); const k = file(id).checklist.find((i) => i.owner === "ningbo")!.key; expect(refused(() => COMMANDS.requestItems(st, imp(), id, "mumbai", [k]))).toBe("not_theirs"); });
  it("no_dates", () => { const id = open({ etd: undefined, eta: undefined }); expect(refused(() => COMMANDS.updateDates(st, imp(), id))).toBe("no_dates"); });
  it("not_a_country", () => { const id = open(); expect(refused(() => COMMANDS.correctDetails(st, imp(), id, { origin: "ZZ" } as never))).toBe("not_a_country"); });
  it("nothing_to_release", () => { const id = open(); expect(refused(() => COMMANDS.releaseDocuments(st, imp(), id, [], []))).toBe("nothing_to_release"); });
  it("no_text", () => { const s = st.shipments.find((x) => x.bl && !x.cancelled)!; expect(refused(() => COMMANDS.askAmendment(st, as(st.people[Object.keys(st.people).find((p) => st.people[p].org === s.exporter)!].id), s.id, "  "))).toBe("no_text"); });
  it("no_appointment", () => { expect(refused(() => COMMANDS.setMandateSharing(st, imp(), "M-NONE", true))).toBe("no_appointment"); });
  it("no_paper", () => { expect(refused(() => COMMANDS.renewPaper(st, imp(), "BANKLIC" as never))).toBe("no_paper"); });
  it("not_a_paper", () => { expect(refused(() => COMMANDS.addPaper(st, imp(), "INV" as never))).toBe("not_a_paper"); });
  it("no_question", () => { const id = open(); expect(refused(() => COMMANDS.answerQuestion(st, imp(), id, "Q-NONE", text))).toBe("no_question"); });
  it("not_optional", () => { const id = open(); expect(refused(() => COMMANDS.askOptional(st, imp(), id, "NO-RULE"))).toBe("not_optional"); });
  it("no_alert", () => { expect(refused(() => COMMANDS.decideAlert(st, sila(), "gulf", "A-NONE", true, "x"))).toBe("no_alert"); });
  it("no_finding", () => { expect(refused(() => COMMANDS.reviewFinding(st, sila(), "gulf", "media" as never, true, "x"))).toBe("no_finding"); });
  it("no_verification", () => { expect(refused(() => COMMANDS.decideVerification(st, sila(), "V-NONE", true))).toBe("no_verification"); });
  it("no_rule", () => { expect(refused(() => COMMANDS.toggleRule(st, sila(), "R-NONE"))).toBe("no_rule"); });
  it("no_records", () => { expect(refused(() => COMMANDS.loadResearch(st, sila(), { records: [] }))).toBe("no_records"); });
  it("no_body", () => { expect(refused(() => COMMANDS.publishBan(st, sila(), { body: "gulf", ref: "1/2026", issued: AT, product: text, hazard: text, hs: ["0207"], countries: ["PT"] } as never))).toBe("no_body"); });
  it("regions_one_country", () => { expect(refused(() => COMMANDS.publishBan(st, sila(), { body: "pafn", ref: "2/2026", issued: AT, product: text, hazard: text, hs: ["0207"], countries: ["PT", "ES"], regions: [text] } as never))).toBe("regions_one_country"); });
  it("except_not_covered", () => { expect(refused(() => COMMANDS.publishBan(st, sila(), { body: "pafn", ref: "3/2026", issued: AT, product: text, hazard: text, hs: ["0207"], countries: ["PT"], except: text, exceptOn: ["8471"] } as never))).toBe("except_not_covered"); });
  it("no_measure", () => { expect(refused(() => COMMANDS.liftBan(st, sila(), { body: "pafn", lifts: ["NONE/2026"], ref: "4/2026", issued: AT }))).toBe("no_measure"); });
  it("no_rules_named", () => { st.regChanges = [{ id: "RC-G8", state: "open" } as never]; const c = st.regChanges[0]; expect(refused(() => COMMANDS.decideRegChange(st, sila(), c.id, "rules_changed", "x", []))).toBe("no_rules_named"); });
  it("no_post", () => { expect(refused(() => COMMANDS.addPersonAt(st, sila(), "kgac", { name: "Officer X", email: "officer.x@example.com", post: "nowhere" }))).toBe("no_post"); });
  it("no_role", () => { expect(refused(() => COMMANDS.addPersonAt(st, sila(), "kgac", { name: "Officer X", email: "officer.x@example.com", post: "shuaiba" }))).toBe("no_role"); });
  it("bad_basis", () => { const id = open(); COMMANDS.acceptShipment(st, broker(), id); expect(refused(() => COMMANDS.recordDutyExempt(st, broker(), id, "nonsense" as never, "R1"))).toBe("bad_basis"); });
  it("no_forwarder", () => { const id = open(); expect(refused(() => COMMANDS.nameForwarder(st, seller(), id, "gulf"))).toBe("no_forwarder"); });
  it("no_broker", () => {
    const id = open({ broker: undefined });
    COMMANDS.arrangeClearance(st, imp(), id, { as: "forwarder", org: { name: "Fwd Co", country: "KW", email: "fwd@example.com" } as never });
    const by = file(id).clearance!.by;
    expect(refused(() => COMMANDS.nameBroker(st, { org: by, person: "p-fwd" }, id, { email: "not-an-email" }))).toBe("no_broker");
  });
  it("no_arranger", () => { const id = open({ broker: undefined }); expect(refused(() => COMMANDS.arrangeClearance(st, imp(), id, { as: "forwarder" }))).toBe("no_arranger"); });
  it("not_through_banks", () => { const id = open(); expect(refused(() => COMMANDS.makeBankSet(st, seller(), id, []))).toBe("not_through_banks"); });
  it("too_many_rules", () => {
    for (let i = 0; i < 500; i++) st.rules.push({ id: `R-${i}`, layer: "goods", type: "INSPECTION", owner: "exporter", due: "before_shipping", when: {}, active: false } as never);
    expect(refused(() => COMMANDS.addRule(st, sila(), { layer: "goods", type: "INSPECTION", owner: "exporter", due: "before_shipping", when: { hs: ["9405"] } } as never))).toBe("too_many_rules");
  });
});

describe("G8: more of the unprovoked codes (second pass)", () => {
  const pdf = { sha256: "b".repeat(64), name: "p.pdf", size: 10, mime: "application/pdf" } as never;
  it("nothing_sent: nothing sent yet to send back", () => { const id = open(); const k = file(id).checklist.find((i) => i.type === "INV")!.key; expect(refused(() => COMMANDS.returnItem(st, imp(), id, k, text))).toBe("nothing_sent"); });
  it("already_returned: a document already back with its sender isn't sent back twice", () => {
    const k = file("SF-26-0418").checklist.find((i) => i.type === "INV")!.key;
    COMMANDS.returnItem(st, imp(), "SF-26-0418", k, text);
    expect(refused(() => COMMANDS.returnItem(st, imp(), "SF-26-0418", k, text))).toBe("already_returned");
  });
  it("not_with_you: the shipper checks the draft bill only when it is with it", () => { expect(refused(() => COMMANDS.answerBl(st, as("p-rashid"), "SF-26-0377", true))).toBe("not_with_you"); });
  it("no_amendment: no amendment to end", () => { expect(refused(() => COMMANDS.endBlAmendment(st, line(), "SF-26-0377", "x"))).toBe("no_amendment"); });
  it("bill_locked: an issued bill changes only on an amendment asked", () => { expect(refused(() => COMMANDS.saveBl(st, line(), "SF-26-0377", { vessel: "X" } as never))).toBe("bill_locked"); });
  it("bad_lei: a paper's LEI is checked", () => { expect(refused(() => COMMANDS.addPaper(st, imp(), "CR" as never, pdf, { number: "12345" } as never, { lei: "NOT-A-LEI" } as never))).toBe("bad_lei"); });
  it("bad_bic: a paper's BIC is checked", () => { expect(refused(() => COMMANDS.addPaper(st, imp(), "CR" as never, pdf, { number: "12345" } as never, { bic: "X1" } as never))).toBe("bad_bic"); });
  it("bad_code: a paper's carrier code is checked", () => { expect(refused(() => COMMANDS.addPaper(st, imp(), "CR" as never, pdf, { number: "12345" } as never, { code: "TOOLONG9" } as never))).toBe("bad_code"); });
  it("bad_signatories: each signatory a full name", () => { expect(refused(() => COMMANDS.addPaper(st, imp(), "SIG" as never, pdf, { number: "12345" } as never, { signatories: ["X"] } as never))).toBe("bad_signatories"); });
  it("no_extract: a foreign supplier's verification starts from its registry extract", () => { delete (st.orgs.izmir.kyb as { given?: unknown }).given; expect(refused(() => COMMANDS.giveKyb(st, as("p-emre"), { registryNo: "1", authority: "x", signatory: "y" } as never))).toBe("no_extract"); });
  it("no_registry: and its registration number", () => { expect(refused(() => COMMANDS.giveKyb(st, as("p-emre"), { signatory: "y" } as never, pdf))).toBe("no_registry"); });
  it("no_signatory: and who signs for it", () => { expect(refused(() => COMMANDS.giveKyb(st, as("p-emre"), { registryNo: "1", authority: "x" } as never, pdf))).toBe("no_signatory"); });
  it("no_detail: an account needs its number", () => { expect(refused(() => COMMANDS.addAccount(st, seller(), "  ", "BKCHCNBJ", pdf))).toBe("no_detail"); });
  it("not_a_forwarder: the forwarder is a forwarder", () => { expect(refused(() => open({ forwarder: "gulf" }))).toBe("not_a_forwarder"); });
  it("broker_not_appointed: a file goes only to a broker appointed", () => { expect(refused(() => open({ broker: "bahar" }))).toBe("broker_not_appointed"); });
  it("dates_filed: once filed, the importer doesn't move the dates", () => { expect(refused(() => COMMANDS.updateDates(st, imp(), "SF-26-0377", "2026-10-02"))).toBe("dates_filed"); });
  it("dates_shipped: once shipped, the supplier doesn't move the dates", () => { expect(refused(() => COMMANDS.updateDates(st, as("p-priya"), "SF-26-0398", "2026-10-02"))).toBe("dates_shipped"); });
  it("agencies_set_aside: no agency desk opens in the MVP", () => { expect(refused(() => COMMANDS.addOrg(st, sila(), { kind: "agency", body: "pafn", name: "X", email: "x@example.com" } as never))).toBe("agencies_set_aside"); });
  it("not_approved: the filing is recorded only once the broker approved the declaration", () => { expect(refused(() => COMMANDS.recordFiled(st, broker(), "SF-26-0398", "12345"))).toBe("not_approved"); });
  it("already_prepared: a declaration is prepared once", () => { expect(refused(() => COMMANDS.prepareDeclaration(st, broker(), "SF-26-0398"))).toBe("already_prepared"); });
  it("already_filed: a filing is recorded once", () => { expect(refused(() => COMMANDS.recordFiled(st, broker(), "SF-26-0377", "12345"))).toBe("already_filed"); });
  it("no_result: what customs found is said", () => { setEnv({ afterFiling: true } as never); expect(refused(() => COMMANDS.recordAfterFiling(st, broker(), "SF-26-0377", "examination", {}))).toBe("no_result"); });
  it("no_note: and what differed", () => { setEnv({ afterFiling: true } as never); expect(refused(() => COMMANDS.recordAfterFiling(st, broker(), "SF-26-0377", "examination", { result: "differs" }))).toBe("no_note"); });
  it("no_file: a paper comes with its file and number", () => { expect(refused(() => COMMANDS.addPaper(st, imp(), "CR" as never))).toBe("no_file"); });
  it("no_code: a carrier's paper gives its carrier code", () => { expect(refused(() => COMMANDS.addPaper(st, line(), "CARRIAGE" as never, pdf, { number: "12345" } as never, {} as never))).toBe("no_code"); });
  it("no_bill: a file without a bill of lading has none to issue", () => { expect(refused(() => COMMANDS.askLine(st, imp(), "SF-26-0398", "pearl"))).toBe("no_bill"); });
});
