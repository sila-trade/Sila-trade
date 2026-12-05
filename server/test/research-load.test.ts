import fs from "node:fs";
import path from "node:path";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv } from "@core/env";
import { researchIds, type ResearchRecord } from "@core/regulation/research";
import { seed } from "@core/seed";
import type { RegChange, State } from "@core/types";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";

// Research records into decisions for Sila's reviewer (the audit's R0, and 2.2: MOCI's poultry decisions 138, 141, 142
// and 143 of 12 February 2026 on PAFN's list): each decision waits as a change with its measure read, the reviewer
// records it, and only then does it reach a file. A file loaded twice adds nothing; a record not in force, of an
// issuer Sila doesn't know, or lifting a ban Sila hasn't got, makes none.

const AT = "2026-10-01T09:00:00.000Z";
const reviewer = { org: "sila", person: "p-mariam" }, importer = { org: "gulf", person: "p-fatima" };
const T2: ResearchRecord[] = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../research/kuwait/T2-moci-poultry-2026.json"), "utf8"));
let st: State;
const open = (codes: string[], country: string) => COMMANDS.createShipment(st, importer, { mode: "sea", country, post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes }) as string;
const file = (id: string) => st.shipments.find((s) => s.id === id)!;
const change = (id: string) => st.regChanges!.find((c) => c.id === id)!;
/** The reviewer approves a change as read (circulars.tsx approveReading). */
const approve = (c: RegChange) => {
  const r = c.proposal!;
  COMMANDS.publishBan(st, reviewer, { body: r.body!, ref: r.ref!, issued: `${r.issued}T09:00:00+03:00`, product: r.product!, hazard: r.hazard!, hs: r.hs, countries: r.countries, action: r.action as "ban", change: c.id,
    ...(r.issuer ? { issuer: r.issuer } : {}), ...(r.instrument ? { instrument: r.instrument } : {}), ...(r.regions?.length ? { regions: r.regions } : {}),
    ...(r.except ? { except: r.except, exceptOn: r.exceptOn ?? [] } : {}), ...(r.conditions ? { conditions: r.conditions } : {}) });
};

describe("research records loaded for review", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); installServerEnv(); st = seed(AT); });

  it("MOCI's four poultry decisions wait as four changes, each read in full: issuer, PAFN applying it, codes, exception, regions", () => {
    const raw = open(["020714000015"], "PT");
    const out = COMMANDS.loadResearch(st, reviewer, { records: T2 });
    expect(out.skipped).toEqual([]);
    expect(out.loaded).toHaveLength(4);
    expect(out.loaded).toEqual(researchIds(T2));
    const pt = change(out.loaded[0]);
    expect(pt).toMatchObject({ source: "research", state: "open", title: { en: "MOCI Administrative Decision 138/2026", ar: "قرار إداري وزارة التجارة والصناعة رقم 138/2026" } });
    expect(pt.proposal).toMatchObject({ action: "ban", body: "pafn", issuer: "moci", ref: "138/2026", issued: "2026-02-12", countries: ["PT"], exceptOn: ["1602"], missing: [] });
    expect(pt.proposal!.hs).toEqual(["0207", "160231", "160232", "160239", "040721"]);
    expect(pt.added[0]).toContain("فيما عدا المعالجة حراريا");
    const us = change(out.loaded[3]);
    expect(us.proposal!.regions).toHaveLength(17);
    expect(us.proposal!.regions![5]).toEqual({ en: "Kandiyohi County, Minnesota", ar: "مقاطعة كانديوهاي، مينيسوتا" });
    // nothing reaches a file until the reviewer records it
    expect(runChecks(st, file(raw)).find((x) => x.key === "measures")).toBeUndefined();
    approve(pt);
    expect(change(pt.id).state).toBe("measure");
    const held = runChecks(st, file(raw)).find((x) => x.key === "measures")!;
    expect(held).toMatchObject({ state: "fail", ban: true });
    expect(held.detail.en).toContain("MOCI 138/2026");
    // the audit says what was loaded
    expect(st.audit.some((x) => x.what.en === "Loaded 4 decisions from 4 research records for review")).toBe(true);
  });

  it("a file loaded twice adds nothing; a decision recorded is not offered again", () => {
    const first = COMMANDS.loadResearch(st, reviewer, { records: T2 });
    approve(change(first.loaded[0]));
    const again = COMMANDS.loadResearch(st, reviewer, { records: T2 });
    expect(again.loaded).toEqual([]);
    expect(again.skipped.map((x) => x.why)).toEqual(["already_on_sila", "already_waiting", "already_waiting", "already_waiting"]);
  });

  it("leaves out a record not in force, not found, of an unknown issuer, or lifting a ban Sila hasn't got; lifts one it has", () => {
    const base = T2[2];
    const out = COMMANDS.loadResearch(st, reviewer, { records: [
      { ...base, id: "X-1", status: "expired" }, { ...base, id: "X-2", grade: "Not found" }, { ...base, id: "X-3", issuer: "Ministry of Nowhere" },
      { ...base, id: "X-4", status: "lifted", lifted_or_amended_by: "900/2026" }] });
    expect(out.skipped).toEqual([{ id: "X-1", why: "not_in_force" }, { id: "X-2", why: "not_found" }, { id: "X-3", why: "no_issuer" }, { id: "X-4", why: "nothing_to_lift" }]);
    // once Austria's ban is on Sila, a record that it was lifted makes a lift for the reviewer
    approve(change(COMMANDS.loadResearch(st, reviewer, { records: [base] }).loaded[0]));
    const lift = COMMANDS.loadResearch(st, reviewer, { records: [{ ...base, id: "X-5", status: "lifted", lifted_or_amended_by: "900/2026" }] });
    expect(change(lift.loaded[0]).proposal).toMatchObject({ action: "lift", body: "pafn", ref: "900/2026", lifts: ["142/2026"], missing: ["issued"] });
  });

  it("a record without the Arabic of what it bans or why waits with those for the reviewer to give", () => {
    const { goods_ar: _g, ...scope } = T2[1].scope!;
    const out = COMMANDS.loadResearch(st, reviewer, { records: [{ ...T2[1], scope, hazard_ar: undefined }] });
    expect(change(out.loaded[0]).proposal!.missing).toEqual(["product", "hazard"]);
  });

  it("is Sila's reviewer's to load", () => {
    expect(() => COMMANDS.loadResearch(st, importer, { records: T2 })).toThrow();
    expect(st.regChanges ?? []).toEqual([]);
  });
});
