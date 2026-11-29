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

// The agencies' desks in preview (env.ts agencyPreview; research/29_WAVE1_DESKS.md §1): on Test the agencies see their
// files and act on their own desks, and nothing they do reaches the trade, the broker or customs. Proved here on every
// other party's view of the file, and on their notices and e-mails, before and after the desk's acts.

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

describe("agency desks in preview", () => {
  it("the desk checks, plans with its booking, and records its outcome; no other party sees, hears or waits on any of it", () => {
    const id = sentIn();
    expect(agencyFiles(st, st.orgs.pafn).map((s) => s.id)).toContain(id);
    const before = others(), approval = JSON.stringify(file(id).checklist);
    COMMANDS.markAgencyChecked(st, pafn(), id);
    COMMANDS.planAgency(st, pafn(), id, "sample", { on: "2026-10-20T09:00:00.000Z", place: { en: "Shuwaikh inspection yard", ar: "ساحة التفتيش في الشويخ" }, ref: "PAFN-B-77", inspector: "p-ahmad", cold: true });
    deskWorkDone(id);
    COMMANDS.recordOutcome(st, pafn(), id, "released", "PAFN-R-1");
    expect(others()).toEqual(before);
    // the food release stays on PAFN's desk: the trade's approval row is as it was
    expect(JSON.stringify(file(id).checklist)).toBe(approval);
    // the desk has all of it, and its own history lines
    const mine = viewFor(st, "pafn").shipments.find((s) => s.id === id)!;
    expect(mine.agencies?.pafn?.checked && mine.agencies.pafn.plan?.path && mine.agencies.pafn.booked?.place.en && mine.agencies.pafn.outcome?.ref).toBe("PAFN-R-1");
    expect(mine.events.filter((e) => e.audience === "desk").length).toBe(6);
  });

  it("the booking, the samples and what the laboratory and the inspector found, step by step", () => {
    const id = sentIn();
    COMMANDS.markAgencyChecked(st, pafn(), id);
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

  it("a refusal on the desk leaves the supplier's record as it was", () => {
    const id = sentIn();
    const record = JSON.stringify(st.orgs.ningbo.refused ?? []);
    COMMANDS.recordOutcome(st, pafn(), id, "reexport", "PAFN-X-1");
    expect(JSON.stringify(st.orgs.ningbo.refused ?? [])).toBe(record);
  });

  it("what would reach the trade is refused, with where to do it", () => {
    const id = sentIn();
    const head = Object.values(st.people).find((p) => p.org === "pafn" && p.admin)?.id ?? pafn().person;
    const acts: [string, () => unknown][] = [
      ["ask a question", () => COMMANDS.askQuestion(st, pafn(), id, { en: "Which cold store?", ar: "أي مخزن مبرد؟" })],
      ["ask for documents", () => COMMANDS.askDocuments(st, pafn(), id, [{ type: "PL", text: { en: "A corrected one", ar: "نسخة مصحّحة" } }])],
      ["set when files reach it", () => COMMANDS.setBackstop(st, { org: "pafn", person: head }, 10)],
    ];
    for (const [what, act] of acts) expect(act, what).toThrow(expect.objectContaining({ code: "desk_only" }));
  });

  it("on the server: the desk's seat opens, and the file is written as reaching the desk, so its desk lists it", () => {
    const id = sentIn();
    expect(seatOpens(st.orgs.pafn)).toBe(true);
    expect(agencyOrgsOf(file(id), { st })).toEqual(["pafn"]);
    setEnv({ agencyPreview: false });
    expect(seatOpens(st.orgs.pafn)).toBe(false);
    expect(agencyOrgsOf(file(id), { st })).toEqual([]);
  });

  it("with the preview off, the desk only views, as before", () => {
    setEnv({ agencyPreview: false });
    const id = sentIn();
    expect(() => COMMANDS.markAgencyChecked(st, pafn(), id)).toThrow(expect.objectContaining({ code: "view_only" }));
  });
});
