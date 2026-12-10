import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { agencyGoods, deskActsFor, forAgency } from "@core/agency";
import { deskWork, testsOwed } from "@core/conformity";
import { deskActs, deskOpen, deskPreview, resetEnv, setEnv } from "@core/env";
import { canSetBackstop } from "@core/policy";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { viewFor } from "@core/view";
import { agencyDesksFrom } from "../src/config";
import { seatOpens } from "../src/http/caller";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { FORM } from "./form";

// Each agency desk by its own setting (audit ROADMAP R8): the server names the desks that act and those in preview
// (AGENCY_DESKS, by the body: pafn, pai), in place of one switch for every agency. A desk set to act sees its files reach
// it and acts; one in preview sees its files, view only; another, not named, stays off. A body still off Sila keeps its
// line of the tests it makes in Kuwait, whatever another desk does.

const AT = "2026-10-01T09:00:00.000Z";
const FILE = "SF-26-0389";
let st: State;
const file = () => st.shipments.find((s) => s.id === FILE)!;
const seat = (org: string) => ({ org, person: Object.values(st.people).find((p) => p.org === org && !p.left)!.id });
const code = (fn: () => unknown) => { try { fn(); return "ok"; } catch (e) { return (e as { code?: string }).code ?? String(e); } };

beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
beforeEach(() => { resetEnv(); st = seed(AT); setEnv({ fabricate: false, now: () => Date.parse(AT), agencyDesks: { pafn: "act", pai: "preview" } }); });

describe("each agency desk by its own setting", () => {
  it("reads the server's setting, and refuses a body with no desk", () => {
    expect(agencyDesksFrom("pafn=act, pai = preview")).toEqual({ pafn: "act", pai: "preview" });
    expect(() => agencyDesksFrom("pafm=act")).toThrow(/AGENCY_DESKS names no agency desk: pafm/);
  });

  it("one desk acts, another previews, a third stays shut", () => {
    expect([deskActs("pafn"), deskOpen("pafn"), deskPreview("pafn")]).toEqual([true, true, false]);
    expect([deskActs("pai"), deskOpen("pai"), deskPreview("pai")]).toEqual([false, true, true]);
    expect(deskOpen("moci")).toBe(false);
    expect(seatOpens(st.orgs.pafn)).toBe(true);
    expect(seatOpens(st.orgs.pai)).toBe(true);
    expect(agencyGoods(st, file(), st.orgs.pafn)).toBe(true);
    expect(forAgency(st, file(), st.orgs.pafn)).toBe(true);
  });

  it("follows the body, whatever id its company was given on Sila", () => {
    const o = { ...st.orgs.pafn, id: "ORG-7Q2" };
    expect(deskActsFor(o)).toBe(true);
    expect(seatOpens(o)).toBe(true);
    expect(seatOpens({ ...st.orgs.pai, id: "ORG-9X1" })).toBe(true);
  });

  it("the acting desk acts; the desk in preview is refused, with where its decision is made", () => {
    expect(code(() => COMMANDS.markAgencyChecked(st, seat("pafn"), FILE))).toBe("ok");
    expect(file().agencies?.pafn?.checked).toBeTruthy();
    // (its step stays on its desk, the owner, 10 December; the government side's once its work is shared: env.ts sideShared)
    expect(file().events.at(-1)?.audience).toBe("desk");
    setEnv({ agencySideShared: true });
    expect(code(() => COMMANDS.markAgencyChecked(st, seat("pafn"), FILE))).toBe("ok");
    expect(file().events.at(-1)?.audience).toBe("gov");
    setEnv({ agencySideShared: false });
    const head = Object.values(st.people).find((p) => p.org === "pafn" && p.admin && !p.left)!;
    expect(canSetBackstop(st, { org: "pafn", person: head.id })).toBe(true);
    expect(code(() => COMMANDS.markAgencyChecked(st, seat("pai"), FILE))).not.toBe("ok");
    expect(canSetBackstop(st, seat("pai"))).toBe(false);
  });

  it("the importer reads no desk's side of the file; the acting desk's only once its work is shared, never a desk's in preview", () => {
    // (a side on a file is left out whatever else is kept from the importer; pafn-desk-run.test.ts catches it on the
    // server's reads, where nothing else on the file is)
    file().agencies = { pafn: { views: [{ by: "p-dana", at: AT }] } };
    expect(viewFor(st, file().importer).shipments.find((s) => s.id === FILE)?.agencies).toBeUndefined();
    COMMANDS.markAgencyChecked(st, seat("pafn"), FILE);
    file().agencies = { ...file().agencies, pai: { views: [] } };
    const theirs = () => viewFor(st, file().importer).shipments.find((s) => s.id === FILE)!;
    expect(theirs().agencies).toBeUndefined();
    expect(theirs().events.some((e) => e.by === "pafn")).toBe(false);
    // (PAFN reads its own)
    expect(viewFor(st, "pafn").shipments.find((s) => s.id === FILE)?.agencies?.pafn?.checked).toBeTruthy();
    setEnv({ agencySideShared: true });
    expect(Object.keys(theirs().agencies ?? {})).toEqual(["pafn"]);
  });

  it("a supplier's refusals are the refusing agency's record: no other party reads them while its work stays on its desk", () => {
    const exp = file().exporter;
    st.orgs[exp] = { ...st.orgs[exp], refused: [{ org: "pafn", at: AT, ref: "PAFN-REF-1", outcome: "refused", goods: { en: "Dates", ar: "تمور" }, file: FILE }] };
    expect(viewFor(st, "pafn").orgs[exp]?.refused?.length).toBe(1);
    expect(viewFor(st, file().importer).orgs[exp]).toBeDefined();
    for (const org of [file().importer, file().broker!, "pai"]) expect(viewFor(st, org).orgs[exp]?.refused, org).toBeUndefined();
  });

  it("the tests owed say what each body's rules ask of which goods, whatever its desk did (the owner, 10 December)", () => {
    const owed = (desks: Record<string, "act" | "preview">) => { setEnv({ agencyDesks: desks }); return testsOwed(st, file()).map((x) => x.en).join(" | "); };
    expect(owed({ pai: "preview" })).toMatch(/PAFN/);
    expect(owed({ pafn: "act" })).toMatch(/PAFN/);
    file().agencies = { ...file().agencies, pafn: { ...(file().agencies?.pafn ?? { views: [] }), plan: { path: "sample", by: "p-dana", at: new Date().toISOString() } } } as never;
    expect(owed({ pafn: "act" })).toMatch(/PAFN/);
    // (each line names the goods it is of)
    for (const l of testsOwed(st, file())) expect(file().lines.some((x) => l.en.startsWith(x.desc.en)), l.en).toBe(true);
  });

  it("an agency's checked mark comes off when a document it was made on is corrected (audit M7-C-07)", () => {
    COMMANDS.markAgencyChecked(st, seat("pafn"), FILE);
    expect(file().agencies?.pafn?.checked).toBeTruthy();
    const inv = file().checklist.find((i) => i.type === "INV" && !i.question)!;
    FORM.submitDocument(st, seat(inv.owner), FILE, inv.key, { name: "INV-again.pdf", size: 1000 }, "member", undefined, {} as never);
    expect(file().agencies?.pafn?.checked).toBeUndefined();
  });
});

describe("the days an agency gives (audit CR8, own suspicion 4)", () => {
  it("a sample drawn today or before; its report on or after the sample's day, and never ahead", () => {
    const pafn = seat("pafn");
    COMMANDS.planAgency(st, pafn, FILE, "sample", { on: AT, place: { en: "Yard", ar: "ساحة" } });
    const x = { line: 0, qty: "3 x 1 kg", seal: "S-1", drawnBy: pafn.person, lab: "PAFN laboratory" };
    expect(code(() => COMMANDS.recordSample(st, pafn, FILE, { ...x, on: "2026-10-05T09:00:00.000Z" }))).toBe("sample_ahead");
    expect(code(() => COMMANDS.recordSample(st, pafn, FILE, { ...x, on: "2026-09-29T09:00:00.000Z" }))).toBe("ok");
    const marks = deskWork(st, file(), st.orgs.pafn).samples[0].tests.map((t) => ({ test: t.test.en, pass: true }));
    expect(code(() => COMMANDS.recordResults(st, pafn, FILE, 1, "LAB-1", "2026-09-28T09:00:00.000Z", marks))).toBe("report_before_sample");
    expect(code(() => COMMANDS.recordResults(st, pafn, FILE, 1, "LAB-1", "2026-10-03T09:00:00.000Z", marks))).toBe("report_ahead");
    expect(code(() => COMMANDS.recordResults(st, pafn, FILE, 1, "LAB-1", "2026-09-30T09:00:00.000Z", marks))).toBe("ok");
  });
});
