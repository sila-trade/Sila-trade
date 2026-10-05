import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { gateOf } from "@core/engine";
import { agencyBlockers, agencyDecides, outcomeBlockers, outOfOrder, portBlockers, prepareBlockers, releaseBlockers, submitBlockers } from "@core/procedure";
import { seesDoc, toRelease } from "@core/view";
import type { Shipment, State, Ws } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario, scenarioState } from "../src/core/fixtures";
import { freshDb } from "./db";
import { dbState } from "./state";

// The import's procedure (core procedure.ts), as the real product runs it: a food import by land from Saudi Arabia,
// PAFN sampling it at the border. Every step is tried before its time first and refused with its reason (409, logged
// as refused), then taken in Kuwait's order: the supplier's documents, released by the importer to its broker; the
// declaration prepared, approved by a licensed broker and filed before the truck reaches the border (pre-clearance);
// customs' check; the goods arrive; PAFN samples them, asks for a re-test and releases them; customs releases them.

let pool: Pool, close: () => Promise<void>;
const seat = (ws: Ws, org: string, person: string): Caller =>
  ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws, actor: { org, person } });
const IMP = seat("trade", "dhow", "p-saud");
const CLERK = seat("broker", "mirqab", "p-mona");
const LICENSED = seat("broker", "mirqab", "p-khalid");
const PAFN = seat("agency", "pafn", "p-dana");
let FILE = "", supplier: Caller;
let k = 0;
const run = (c: Caller, name: string, args: unknown[]) => execute(pool, c, name as never, args, `p${k++}`);
/** the step is refused, with this code (and nothing changes) */
async function refused(c: Caller, name: string, args: unknown[], code: string) {
  const before = JSON.stringify(await file());
  await expect(run(c, name, args)).rejects.toMatchObject({ status: 409, code: "refused", refused: code });
  expect(JSON.stringify(await file())).toBe(before);
}
const file = async (): Promise<Shipment> => (await dbState(pool)).shipments.find((s) => s.id === FILE)!;
const item = async (type: string) => (await file()).checklist.find((i) => i.type === type)!;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 40_000, sha256: n.padEnd(64, "0").replace(/[^0-9a-f]/g, "a").slice(0, 64) });

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("a food import by land, step by step", () => {
  it("the importer opens the file: the food release is PAFN's, after the declaration", async () => {
    // arriving before it leaves: refused
    await expect(run(IMP, "createShipment", [{ goods: { en: "UHT milk", ar: "حليب طويل الأجل" }, category: "food", mode: "land", country: "SA", place: { en: "Riyadh", ar: "الرياض" }, post: "nuwaiseeb",
      etd: day(3), eta: day(1), exporter: "najd", broker: "mirqab", currency: "SAR", incoterm: "DAP", share: true }])).rejects.toMatchObject({ status: 409, refused: "dates_order" });
    FILE = (await run(IMP, "createShipment", [{ goods: { en: "UHT milk", ar: "حليب طويل الأجل" }, category: "food", mode: "land", country: "SA", place: { en: "Riyadh", ar: "الرياض" }, post: "nuwaiseeb",
      etd: day(1), eta: day(3), exporter: "najd", broker: "mirqab", currency: "SAR", incoterm: "DAP", share: true,
      lines: [{ desc: { en: "UHT milk 1 L, full cream", ar: "حليب طويل الأجل 1 لتر كامل الدسم" }, hs: "040110910000", qty: 24000, unit: "L", unitPrice: 3.2, value: 76800, netKg: 24720, grossKg: 26400, packages: 2000, origin: "SA" }] }])).result as string;
    const s = await file();
    const food = s.checklist.find((i) => i.type === "FOOD")!;
    expect(food).toMatchObject({ owner: "mirqab", due: "before_release" });
    expect(gateOf(food)).toBe("release");
    const req = (await dbState(pool)).requests.find((r) => r.shipment === FILE && r.to === "najd")!;
    supplier = { kind: "link", requestId: req.id, shipment: FILE, actor: { org: "najd", person: "p-qahtani" } };
  });

  it("nothing is declared, released or decided before its time", async () => {
    await refused(CLERK, "prepareDeclaration", [FILE], "missing");
    await refused(LICENSED, "approveDeclaration", [FILE], "not_prepared");
    await refused(CLERK, "recordFiled", [FILE, "TD-26-5550001", 0], "not_approved");
    await refused(CLERK, "recordReleased", [FILE], "not_checked");
    await refused(PAFN, "recordOutcome", [FILE, "released", "PAFN-REL-1"], "not_declared");
    await refused(CLERK, "submitDocument", [FILE, (await item("FOOD")).key, pdf("food"), null, null, { number: "PAFN-REL-1" }], "not_declared");
    await refused(IMP, "recordPort", [FILE, "collected"], "not_released");
    // and nobody sends what isn't theirs
    await refused(CLERK, "submitDocument", [FILE, (await item("INV")).key, pdf("inv"), null, null, { number: "X" }], "not_yours");
  });

  it("the supplier's documents reach the importer; the broker prepares once the importer releases them", async () => {
    const send = async (type: string, entered: Record<string, unknown>) => run(supplier, "submitDocument", [FILE, (await item(type)).key, pdf(type.toLowerCase()), null, null, entered]);
    await refused(supplier, "submitDocument", [FILE, (await item("INV")).key, pdf("inv"), null, null, {}], "no_number");
    await send("INV", { number: "NFI-INV-26-3301", date: day(0), currency: "SAR", incoterm: "DAP Kuwait", total: 76800,
      lines: [{ desc: { en: "UHT milk 1 L, full cream", ar: "حليب طويل الأجل 1 لتر كامل الدسم" }, hs: "040110910000", qty: 24000, unit: "L", unitPrice: 3.2, value: 76800, netKg: 24720, grossKg: 26400, packages: 2000, origin: "SA" }] });
    await send("PL", { number: "NFI-PL-26-3301", packages: 2000, grossKg: 26400, netKg: 24720 });
    await send("COO", { number: "GCC-SA-26-118830", form: "gcc", issuedIn: "SA", producer: "najd", issuingBody: "Riyadh Chamber" });
    await send("HEALTH", { number: "SFDA-HC-26-77120", issuingBody: "Saudi Food and Drug Authority", date: day(0) });
    if ((await file()).checklist.some((i) => i.type === "CMR" && i.owner === "najd")) await send("CMR", { number: "CMR-SA-26-4410", plate: "RUH 7731", date: day(1), consignee: "dhow", packages: 2000, grossKg: 26400 });
    // the importer's papers, uploaded as files
    for (const [t, n] of [["CR", "CR 377519"], ["IL", "IL-2025-097311"], ["SIG", "KCCI-SA-2026-38810"]] as const)
      await run(IMP, "addPaper", [t, pdf(t.toLowerCase()), { number: n, validUntil: day(300) }]);
    // in, but with the importer: the broker can't prepare from documents it hasn't been given
    const st = await dbState(pool);
    expect(prepareBlockers(st, await file(), CLERK.actor).map((b) => b.code)).toContain("not_released");
    await refused(CLERK, "prepareDeclaration", [FILE], "not_released");
    const docs = (await file()).checklist.filter((i) => i.doc && i.owner === "najd").map((i) => i.doc!);
    await run(IMP, "releaseDocuments", [FILE, ["mirqab", "kgac"], docs]);
    // the land pre-clearance: the broker's own
    const pre = await item("PRE");
    if (pre) await run(CLERK, "submitDocument", [FILE, pre.key, pdf("pre"), null, null, { number: "PRE-NUW-26-0091" }]);
    // what's left before the declaration is nothing: PAFN's release follows it
    const left = prepareBlockers(await dbState(pool), await file(), CLERK.actor);
    expect(left, JSON.stringify(left.map((b) => b.reason.en))).toEqual([]);
    expect((await item("FOOD")).state).toBe("to_submit");
    await run(CLERK, "prepareDeclaration", [FILE]);
    expect((await file()).declaration.state).toBe("draft");
  });

  it("only a licensed broker approves; the declaration is filed before the truck reaches the border", async () => {
    await refused(CLERK, "approveDeclaration", [FILE], "not_licensed");
    await run(LICENSED, "approveDeclaration", [FILE]);
    await refused(CLERK, "recordFiled", [FILE, " ", 0], "no_number");
    await run(CLERK, "recordFiled", [FILE, "TD-26-5550001", 0]);
    await refused(CLERK, "recordFiled", [FILE, "TD-26-5550002", 0], "already_filed");
    // the file is declared: its details stay as declared
    await refused(IMP, "cancelShipment", [FILE, "Changed our mind"], "declared");
    await run(CLERK, "recordAudited", [FILE, "NUW-26-5550001", { en: "Inspection: customs examines the goods", ar: "المعاينة" }]);
    expect((await file()).declaration.state).toBe("audited");
  });

  it("PAFN decides on the goods once they are here; customs releases them once PAFN has", async () => {
    await refused(PAFN, "recordOutcome", [FILE, "released", "PAFN-LAB-26-1"], "not_arrived");
    await refused(CLERK, "recordReleased", [FILE], "not_arrived");
    // the truck reaches the border
    await run(IMP, "updateDates", [FILE, day(-1), day(-0.01)]);
    await refused(CLERK, "recordReleased", [FILE], "agency_release");
    await run(PAFN, "recordOutcome", [FILE, "retest", "PAFN-LAB-26-1", "Aflatoxin M1 near the limit"]);
    await refused(CLERK, "recordReleased", [FILE], "agency_retest");
    await refused(PAFN, "recordOutcome", [FILE, "released", " "], "no_reference");
    await run(PAFN, "recordOutcome", [FILE, "released", "PAFN-LAB-26-2"]);
    // PAFN's own record is the release on the checklist, with its reference
    const food = await item("FOOD");
    expect(food.state).toBe("checked");
    const st = await dbState(pool), f = await file();
    expect(st.docs[food.doc!]).toMatchObject({ type: "FOOD", number: "PAFN-LAB-26-2", issuer: "pafn" });
    // its decision on the broker's declaration: the broker and customs see it without waiting for the importer
    expect(seesDoc(st, f, "mirqab", food.doc!) && seesDoc(st, f, "kgac", food.doc!)).toBe(true);
    expect(toRelease(st, f).some((r) => r.doc === food.doc)).toBe(false);
    await refused(PAFN, "recordOutcome", [FILE, "destroy", "PAFN-LAB-26-3"], "already_decided");
    await run(CLERK, "recordReleased", [FILE]);
    expect((await file()).declaration.state).toBe("released");
  });

  it("the goods leave the border post; there is no container to return by road", async () => {
    await refused(IMP, "recordPort", [FILE, "returned"], "no_container");
    await run(IMP, "recordPort", [FILE, "collected"]);
    expect((await file()).port?.collectedAt).toBeTruthy();
  });

  it("every refusal is in the command log with its reason", async () => {
    const { rows } = await pool.query<{ name: string; result: { code: string; reason: { en: string; ar: string } } }>("select name, result from commands where status = 'refused' order by created_at");
    expect(rows.length).toBeGreaterThan(15);
    expect(rows.find((r) => r.result.code === "agency_retest")).toMatchObject({ name: "recordReleased", result: { reason: { en: expect.stringMatching(/re-test/), ar: expect.any(String) } } });
    // the same command sent again (its key) is refused again, without running
    const again = await pool.query<{ id: string; result: { code: string } }>("select id, result from commands where status = 'refused' and name = 'approveDeclaration' limit 1");
    const key = again.rows[0].id.split(":").slice(1).join(":");
    await expect(execute(pool, CLERK, "approveDeclaration", [FILE], key)).rejects.toMatchObject({ status: 409, refused: again.rows[0].result.code });
  });

  it("what the commands left on record is in the procedure's order, step after step", async () => {
    expect(outOfOrder(await dbState(pool))).toEqual([]);
  });
});

describe("the record held to the procedure", () => {
  it("the demo's seed and the base every deployment starts from hold nothing out of order", () => {
    expect(outOfOrder(scenarioState("demo"))).toEqual([]);
    expect(outOfOrder(scenarioState("base"))).toEqual([]);
  });

  it("a step on record before its time is found, by what the record holds and when", () => {
    const st = scenarioState("demo");
    const s = st.shipments.find((x) => x.id === "SF-26-0353")!;
    const coc = s.checklist.find((i) => i.type === "COC")!;
    const before = (iso: string, days: number) => new Date(Date.parse(iso) - days * 86_400_000).toISOString();
    // PAI's certificate dated before the declaration it is given on
    st.docs[coc.doc!].at = before(s.declaration.filedAt!, 2);
    // the goods collected before customs released them, the declaration filed without its approval
    s.port = { ...s.port, collectedAt: before(s.declaration.releasedAt!, 1) };
    delete s.declaration.approvedBy;
    expect(outOfOrder(st).filter((x) => x.shipment === s.id).map((x) => x.code).sort()).toEqual(["agency_before_declaration", "collected_unreleased", "filed_unapproved"]);
  });
});

describe("the rest of the procedure, from the rules", () => {
  let st: State;
  beforeAll(async () => { st = await dbState(pool); });
  const sea = () => structuredClone(st.shipments.find((s) => s.mode === "sea" && s.checklist.some((i) => i.type === "DO" && i.state !== "checked") && s.checklist.some((i) => i.type === "ARRIVAL"))!);

  it("by sea, the delivery order follows the agent's charges and the bill of lading", () => {
    const s = sea();
    s.port = {};
    const order = s.checklist.find((i) => i.type === "DO")!;
    expect(submitBlockers(st, s, { org: order.owner, person: "" }, order).map((b) => b.code)).toContain("charges_unpaid");
    s.port = { paidAt: new Date().toISOString() };
    const bl = s.checklist.find((i) => (i.type === "BL" || i.type === "EBL") && i.doc);
    const paper = bl && st.docs[bl.doc!]?.type === "BL" && !st.docs[bl.doc!]?.ebl;
    if (paper) {
      s.originals = { how: "courier" };
      expect(submitBlockers(st, s, { org: order.owner, person: "" }, order).map((b) => b.code)).toContain("bill_not_handed_in");
      s.port.originalAt = new Date().toISOString();
    }
    expect(submitBlockers(st, s, { org: order.owner, person: "" }, order).map((b) => b.code)).not.toContain("charges_unpaid");
  });

  it("the charges are paid once the arrival notice states them; an original is handed in once it has arrived", () => {
    const s = sea();
    const arrival = s.checklist.find((i) => i.type === "ARRIVAL")!;
    arrival.state = "to_submit"; arrival.doc = undefined;
    expect(portBlockers(st, s, { org: s.importer, person: "" }, "paid").map((b) => b.code)).toEqual(["no_arrival_notice"]);
    s.originals = { how: "courier" };
    expect(portBlockers(st, s, { org: s.importer, person: "" }, "original").map((b) => b.code)).toEqual(["originals_not_received"]);
    s.originals = { how: "telex" };
    expect(portBlockers(st, s, { org: s.importer, person: "" }, "original").map((b) => b.code)).toEqual(["no_paper_bill"]);
    expect(portBlockers(st, s, { org: s.exporter, person: "" }, "paid").map((b) => b.code)).toEqual(["not_importer_side"]);
  });

  it("an agency's refusal stops customs' release; its agreement to the importer's warehouse lets it go ahead", () => {
    const s = structuredClone(st.shipments.find((x) => x.id === FILE)!);
    s.declaration = { ...s.declaration, state: "audited" };
    s.eta = new Date(Date.now() - 86_400_000).toISOString();
    s.agencies = { pafn: { views: [], outcome: { kind: "reexport", ref: "PAFN-RX-1", by: "p-dana", at: new Date().toISOString() } } };
    expect(releaseBlockers(st, s, CLERK.actor).map((b) => b.code)).toEqual(["agency_refused"]);
    const food = s.checklist.find((i) => i.type === "FOOD")!;
    food.state = "to_submit"; food.doc = undefined;
    s.agencies = { pafn: { views: [], release: { asked: { by: "p-saud", at: "", warehouse: "Sulaibiya 4", licence: "WH-1" }, answer: { by: "p-dana", at: "", agreed: true, ref: "PAFN-TR-1" } } } };
    expect(agencyBlockers(st, s)).toEqual([]);
    // released into the warehouse, the goods wait there for PAFN's decision, which it still records on the file
    s.declaration = { ...s.declaration, state: "released", releasedAt: new Date().toISOString() };
    expect(agencyDecides(s, "pafn")).toBe(true);
    expect(outcomeBlockers(st, s, "pafn", "PAFN-LAB-26-9")).toEqual([]);
    // without the agreement, customs' release came after PAFN's: nothing is left for it to decide
    delete s.agencies.pafn.release;
    s.agencies.pafn.outcome = { kind: "released", ref: "PAFN-LAB-26-8", by: "p-dana", at: new Date().toISOString() };
    expect(agencyDecides(s, "pafn")).toBe(false);
  });

  it("every refusal has its reason in English and Arabic", () => {
    const s = structuredClone(st.shipments.find((x) => x.id === FILE)!);
    s.declaration = { state: "not_ready" };
    for (const it of s.checklist) { it.state = "to_submit"; it.doc = undefined; }
    for (const b of [...prepareBlockers(st, s, CLERK.actor), ...releaseBlockers(st, s, CLERK.actor), ...portBlockers(st, s, IMP.actor, "collected")]) {
      expect(b.reason.en.trim().length, b.code).toBeGreaterThan(5);
      expect(b.reason.ar, b.code).toMatch(/[؀-ۿ]/);
    }
  });
});
