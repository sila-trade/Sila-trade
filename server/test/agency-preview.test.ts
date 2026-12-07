import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { FORM } from "./form";
import { agencyFiles } from "@core/agency";
import { agencyStepList } from "@core/agency-page";
import { deskWork } from "@core/conformity";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { agencyOrgsOf } from "../src/core/rows";
import { seatOpens } from "../src/http/caller";

// The agencies' desks in preview (env.ts agencyPreview; research/29_WAVE1_DESKS.md §1): on Test each agency sees the
// files its goods are for, view only, and the trade's workflow doesn't know it is there: every other party's view, and
// their notices and e-mails, are the same with the preview on or off. The desk's own work (its booking, samples, results
// and outcome) is built for when agencies act on Sila, and tested so below.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, broker = { org: "mirqab", person: "p-khalid" }, supplier = { org: "ningbo", person: "p-chen" };
const RICE = { mode: "sea" as const, country: "IN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "FOB", codes: ["100630000000"], payment: "open" as const, billKind: "paper" as const };
const OTHERS = ["gulf", "mirqab", "ningbo", "kgac"];
let st: State;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const pafn = () => ({ org: "pafn", person: Object.values(st.people).find((p) => p.org === "pafn")!.id });

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ agencyPreview: true }); });

/** Rice, its documents in and the goods shipped, sent on as they come: the file reaches PAFN's desk. */
function sentIn(goods: Partial<typeof RICE> = {}) {
  const id = COMMANDS.createShipment(st, imp, { ...RICE, ...goods, share: true, broker: "mirqab" }) as string;
  if (file(id).awaitingBroker) COMMANDS.acceptShipment(st, broker, id);
  for (const t of ["INV", "PL", "HEALTH", "BL"]) {
    const it = file(id).checklist.find((i) => i.type === t);
    if (!it) continue;
    const by = it.owner === supplier.org ? supplier : { org: it.owner, person: Object.values(st.people).find((p) => p.org === it.owner && !p.left)!.id };
    FORM.submitDocument(st, by, id, it.key, { name: `${t}.pdf`, size: 1000 }, by === supplier ? "link" : "member", undefined, { number: `${t}-1` });
  }
  COMMANDS.setDistribution(st, imp, id, true);
  return id;
}
/** The desk's work on the goods: a sample drawn and its laboratory results (the first test failed when `fail`), and the inspection. */
function deskWorkDone(id: string, fail = false) {
  COMMANDS.recordSample(st, pafn(), id, { line: 0, batch: "L-22", qty: "3 x 1 kg", seal: "S-100", drawnBy: "p-ahmad", on: "2026-10-20T09:00:00.000Z", lab: "PAFN laboratory, Shuwaikh" });
  const w = deskWork(st, file(id), st.orgs.pafn);
  COMMANDS.recordResults(st, pafn(), id, 1, "LAB-1", "2026-10-23T09:00:00.000Z", w.samples[0].tests.map((t, i) => ({ test: t.test.en, pass: !(fail && i === 0) })));
  COMMANDS.recordResults(st, pafn(), id, null, "INS-1", "2026-10-20T09:00:00.000Z", w.inspection.map((t) => ({ test: t.test.en, pass: true })));
  return deskWork(st, file(id), st.orgs.pafn);
}
/** What every party but the agencies has: its view of the state, and the notices and e-mails sent to it. */
// (each party's audit log is its own: the server loads a seat's by its company, customs' by its post: core/projection.ts)
const others = () => OTHERS.map((o) => { const v = viewFor(st, o);
  return JSON.stringify({ view: { ...v, audit: v.audit.filter((e) => e.ws !== "agency") }, notices: st.notices.filter((n) => n.org === o), mails: st.mails.filter((m) => m.to === o) }); });

describe("agency desks in preview: view only", () => {
  it("the file reaches the desk, which sees it; the trade's views, notices and e-mails are as with the preview off", () => {
    const id = sentIn();
    expect(agencyFiles(st, st.orgs.pafn).map((s) => s.id)).toContain(id);
    expect(viewFor(st, "pafn").shipments.map((s) => s.id)).toContain(id);
    const on = others();
    setEnv({ agencyPreview: false });
    expect(others()).toEqual(on);
    // (and none was sent to anyone but the desk for it)
    resetEnv(); st = seed(AT);
    const id2 = sentIn();
    const count = (o: string) => [st.notices.filter((n) => n.org === o).length, st.mails.filter((m) => m.to === o).length];
    const off = OTHERS.map(count);
    resetEnv(); st = seed(AT); setEnv({ agencyPreview: true });
    expect(sentIn()).toBe(id2);
    expect(OTHERS.map(count)).toEqual(off);
  });

  it("every act of the desk is refused: it views, and decides in its own system", () => {
    const id = sentIn();
    const head = Object.values(st.people).find((p) => p.org === "pafn" && p.admin)?.id ?? pafn().person;
    const at = { on: "2026-10-20T09:00:00.000Z", place: { en: "Yard", ar: "ساحة" } };
    const acts: [string, () => unknown][] = [
      ["check", () => COMMANDS.markAgencyChecked(st, pafn(), id)],
      ["plan", () => COMMANDS.planAgency(st, pafn(), id, "sample", at)],
      ["sample", () => COMMANDS.recordSample(st, pafn(), id, { line: 0, qty: "1 kg", seal: "S-1", drawnBy: pafn().person, on: AT, lab: "Lab" })],
      ["results", () => COMMANDS.recordResults(st, pafn(), id, null, "INS-1", AT, [{ test: "x", pass: true }])],
      ["outcome", () => COMMANDS.recordOutcome(st, pafn(), id, "released", "PAFN-R-1")],
      ["ask a question", () => COMMANDS.askQuestion(st, pafn(), id, { en: "Which cold store?", ar: "أي مخزن مبرد؟" })],
      ["ask for documents", () => COMMANDS.askDocuments(st, pafn(), id, [{ type: "PL", text: { en: "A corrected one", ar: "نسخة مصحّحة" } }])],
      ["set when files reach it", () => COMMANDS.setBackstop(st, { org: "pafn", person: head }, 10)],
    ];
    const before = JSON.stringify(file(id));
    for (const [what, act] of acts) expect(act, what).toThrow(expect.objectContaining({ code: "view_only" }));
    expect(JSON.stringify(file(id))).toBe(before);
  });

  it("on the server: the desk's seat opens, and the file is written as reaching the desk, so its desk lists it", () => {
    const id = sentIn();
    expect(seatOpens(st.orgs.pafn)).toBe(true);
    expect(agencyOrgsOf(file(id), { st })).toEqual(["pafn"]);
    setEnv({ agencyPreview: false });
    expect(seatOpens(st.orgs.pafn)).toBe(false);
    expect(agencyOrgsOf(file(id), { st })).toEqual([]);
  });

});

describe("the desk's own work, once agencies act on Sila", () => {
  beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ agencies: true, agenciesAct: true }); });

  it("the booking, the samples and what the laboratory and the inspector found, step by step", () => {
    const id = sentIn();
    COMMANDS.markAgencyChecked(st, pafn(), id);
    // (a booking with no place is refused: audit CR7-008)
    expect(() => COMMANDS.planAgency(st, pafn(), id, "sample", { on: "2026-10-20T09:00:00.000Z", place: undefined as never })).toThrow(expect.objectContaining({ code: "no_place" }));
    COMMANDS.planAgency(st, pafn(), id, "sample", { on: "2026-10-20T09:00:00.000Z", place: { en: "Yard", ar: "ساحة" }, ref: "PAFN-B-77", inspector: "p-ahmad", cold: true });
    expect(file(id).agencies!.pafn.booked).toMatchObject({ ref: "PAFN-B-77", inspector: "p-ahmad", cold: true });
    const keys = () => Object.fromEntries(agencyStepList(st, file(id), st.orgs.pafn, Date.parse(AT)).map((x) => [x.key, x.state]));
    expect(keys()).toMatchObject({ inspection: "current", samples: "current", results: "later", outcome: expect.any(String) });
    const w = deskWorkDone(id, true);
    expect(w.failed.map((t) => t.test.en)).toEqual([w.samples[0].tests[0].test.en]);
    expect(w.pending).toBe(0);
    const steps = agencyStepList(st, file(id), st.orgs.pafn, Date.parse(AT));
    expect(Object.fromEntries(steps.map((x) => [x.key, x.state]))).toMatchObject({ inspection: "done", samples: "done", results: "done" });
    expect(steps.find((x) => x.key === "results")!.meta!.status!.en).toMatch(/^Fails on /);
    expect(steps.find((x) => x.key === "inspection")!.meta!.status!.en).toBe("Conforms");
    // a test the laboratory repeated reads by its latest result
    COMMANDS.recordResults(st, pafn(), id, 1, "LAB-2", "2026-10-24T09:00:00.000Z", [{ test: w.samples[0].tests[0].test.en, pass: true }]);
    expect(deskWork(st, file(id), st.orgs.pafn).failed).toEqual([]);
  });

  it("samples only under a plan for samples, by the agency's own people, and tests the goods are checked for", () => {
    const id = sentIn();
    COMMANDS.planAgency(st, pafn(), id, "documents", { on: "2026-10-20T09:00:00.000Z", place: { en: "Yard", ar: "ساحة" } });
    const x = { line: 0, qty: "3 x 1 kg", seal: "S-1", drawnBy: "p-ahmad", on: "2026-10-20T09:00:00.000Z", lab: "PAFN laboratory" };
    expect(() => COMMANDS.recordSample(st, pafn(), id, x)).toThrow(expect.objectContaining({ code: "no_samples" }));
    COMMANDS.planAgency(st, pafn(), id, "sample", { on: "2026-10-20T09:00:00.000Z", place: { en: "Yard", ar: "ساحة" } });
    expect(() => COMMANDS.recordSample(st, pafn(), id, { ...x, drawnBy: "p-khalid" })).toThrow(expect.objectContaining({ code: "not_member" }));
    expect(() => COMMANDS.planAgency(st, pafn(), id, "sample", { on: "2026-10-20T09:00:00.000Z", place: { en: "Yard", ar: "ساحة" }, inspector: "p-khalid" })).toThrow(expect.objectContaining({ code: "not_member" }));
    COMMANDS.recordSample(st, pafn(), id, x);
    expect(() => COMMANDS.recordResults(st, pafn(), id, 1, "LAB-1", AT, [{ test: "Something else", pass: true }])).toThrow(expect.objectContaining({ code: "not_a_test" }));
    expect(() => COMMANDS.recordResults(st, pafn(), id, 2, "LAB-1", AT, [{ test: "x", pass: true }])).toThrow(expect.objectContaining({ code: "no_tests" }));
  });

  it("a quarantine's last day, on or after the day it starts, on PAAF's plan", () => {
    // (PAAF added as Sila's admin adds an agency, with one inspector)
    const org = COMMANDS.addOrg(st, { org: "sila", person: "p-mariam" }, { kind: "agency", body: "paaf", email: "quarantine@paaf.example" }) as string;
    st.people["p-vet"] = { id: "p-vet", org, name: { en: "Vet inspector", ar: "مفتش بيطري" }, role: { en: "Inspector", ar: "مفتش" }, email: "vet@paaf.example" } as State["people"][string];
    const paaf = { org, person: "p-vet" };
    const id = sentIn({ country: "AU", codes: ["010410100001"] });
    const at = { on: "2026-10-20T09:00:00.000Z", place: { en: "Veterinary quarantine", ar: "المحجر البيطري" } };
    expect(() => COMMANDS.planAgency(st, paaf, id, "quarantine", { ...at, until: "2026-10-19T09:00:00.000Z" })).toThrow(expect.objectContaining({ code: "until_before" }));
    COMMANDS.planAgency(st, paaf, id, "quarantine", { ...at, until: "2026-11-10T09:00:00.000Z" });
    expect(file(id).agencies![org].booked?.until).toBe("2026-11-10T09:00:00.000Z");
    const plan = agencyStepList(st, file(id), st.orgs[org], Date.parse(AT)).find((x) => x.key === "plan")!;
    expect(plan.meta!.extra!.en).toMatch(/In quarantine until/);
  });

});
