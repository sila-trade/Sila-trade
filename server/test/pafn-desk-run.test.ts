import { createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { deskWork } from "@core/conformity";
import { resetEnv, setEnv } from "@core/env";
import { CUSTOMS, OPERATOR } from "@core/gov";
import { outOfOrder, VALUE_UNKNOWNS } from "@core/procedure";
import type { Shipment, Ws } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { projection, type Viewer } from "../src/core/projection";
import { freshDb } from "./db";
import { deltaHolds, everyone } from "./delta";
import { dbState } from "./state";

// PAFN's desk run end to end as its pilot would run it (audit ROADMAP R8; OD-22): the server names PAFN's desk alone to
// act (AGENCY_DESKS=pafn=act), every other agency stays off, and nothing else is switched on. A food import by land
// from Saudi Arabia reaches PAFN with the documents the importer sends it; PAFN checks them, plans sampling with the
// day, the place and its own booking's reference, draws a sample, records the laboratory's results, and notes the
// release it gave in its own system with its reference. At each step every party's screen is brought up to date from
// what changed (delta.ts). PAFN's work stays on its own desk (the owner, 10 December: env.ts sideShared): the importer,
// its broker and customs read none of it and are told nothing of it, and the agencies still off Sila see nothing.

let pool: Pool, close: () => Promise<void>;
const seat = (ws: Ws, org: string, person: string): Caller =>
  ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws, actor: { org, person } });
const IMP = seat("trade", "dhow", "p-saud");
const CLERK = seat("broker", "mirqab", "p-mona");
const LICENSED = seat("broker", "mirqab", "p-khalid");
const PAFN = seat("agency", "pafn", "p-dana");
let FILE = "", supplier: Caller, viewers: Viewer[] = [], k = 0;
const run = async (c: Caller, name: string, args: unknown[]) => deltaHolds(pool, [...viewers, ...await everyone(pool)], () => execute(pool, c, name as never, args, `pafn-run-${k++}`));
const file = async (): Promise<Shipment> => (await dbState(pool)).shipments.find((s) => s.id === FILE)!;
const item = async (type: string) => (await file()).checklist.find((i) => i.type === type)!;
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 40_000, sha256: createHash("sha256").update(`pafn-run:${n}`).digest("hex") });
/** the files a seat reads (its projection) */
const reads = async (v: Viewer) => ((await projection(pool, v)) as { shipments: { id: string; agencies?: Shipment["agencies"] }[] }).shipments;
const told = async (org: string, re: RegExp) => (await dbState(pool)).notices.filter((n) => n.org === org && n.href.includes(FILE) && re.test(n.title.en));
const MILK = { desc: { en: "UHT milk 1 L, full cream", ar: "حليب طويل الأجل 1 لتر كامل الدسم" }, hs: "040110910000", qty: 24000, unit: "L", unitPrice: 3.2, value: 76800, netKg: 24720, grossKg: 26400, packages: 2000, origin: "SA" };
let PAI: Viewer;

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  setEnv({ agencyDesks: { pafn: "act" } });
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  const one = async (org: string) => (await pool.query<{ id: string }>(`select id from people where org = $1 and not "left" order by id limit 1`, [org])).rows[0].id;
  PAI = { kind: "seat", ws: "agency", org: "pai", person: await one("pai") };
  viewers = [
    { kind: "seat", ws: "trade", org: "dhow", person: "p-saud" }, { kind: "seat", ws: "broker", org: "mirqab", person: "p-khalid" },
    { kind: "seat", ws: "agency", org: "pafn", person: "p-dana" }, { kind: "seat", ws: "customs", org: CUSTOMS, person: await one(CUSTOMS) },
    { kind: "seat", ws: "admin", org: OPERATOR, person: await one(OPERATOR) },
  ];
});
afterAll(async () => { resetEnv(); await close(); });

describe("PAFN's desk, the only one acting", () => {
  it("the importer opens a food file; the supplier's documents come in", async () => {
    FILE = (await run(IMP, "createShipment", [{ mode: "land", country: "SA", locode: "SARUH", post: "nuwaiseeb", etd: day(1), eta: day(3), exporter: "najd", broker: "mirqab",
      currency: "SAR", incoterm: "DAP", share: true, lines: [MILK] }])).result as string;
    await run(IMP, "appointBroker", ["mirqab", true, FILE]);
    await run(LICENSED, "acceptShipment", [FILE]);
    const req = (await dbState(pool)).requests.find((r) => r.shipment === FILE && r.to === "najd")!;
    supplier = { kind: "link", requestId: req.id, shipment: FILE, actor: { org: "najd", person: "p-qahtani" } };
    const send = async (type: string, entered: Record<string, unknown>) => run(supplier, "submitDocument", [FILE, (await item(type)).key, pdf(type.toLowerCase()), null, null, entered]);
    await send("INV", { number: "NFI-INV-26-4401", date: day(0), currency: "SAR", incoterm: "DAP Kuwait", total: 76800, lines: [MILK] });
    await send("PL", { date: day(0), number: "NFI-PL-26-4401", packages: 2000, grossKg: 26400, netKg: 24720,
      lines: [{ ...MILK, hs: "", unitPrice: 0, value: 0, origin: "", packSize: "6 x 1 L", batch: "NFI-B-4401", expires: day(180) }] });
    await send("COO", { number: "GCC-SA-26-128830", form: "gcc", issuedIn: "SA", producer: "najd", issuingBody: "Ministry of Industry and Mineral Resources",
      lines: [{ ...MILK, unitPrice: 0, value: 0, netKg: 0, grossKg: 0, packages: 0 }] });
    await send("HEALTH", { number: "SFDA-HC-26-87120", issuingBody: "Saudi Food and Drug Authority", date: day(-2), verifyRef: "SFDA-87120-QK" });
    if ((await file()).checklist.some((i) => i.type === "CMR" && i.owner === "najd")) await send("CMR", { number: "CMR-SA-26-5410", plate: "RUH 7741", date: day(1), pol: "Dammam", polCode: "SADMM", consignee: "dhow", packages: 2000, grossKg: 26400 });
    // (nothing reached PAFN yet: the importer hasn't sent it anything)
    expect((await reads(viewers[2])).map((s) => s.id)).not.toContain(FILE);
  });

  it("sent to PAFN by the importer, the file reaches its desk, and no agency still off Sila", async () => {
    const docs = (await file()).checklist.filter((i) => i.doc && i.owner === "najd").map((i) => i.doc!);
    await run(IMP, "releaseDocuments", [FILE, ["mirqab", "kgac", "pafn"], docs]);
    expect((await file()).customs.agencies).toContain("pafn");
    expect((await reads(viewers[2])).map((s) => s.id)).toContain(FILE);
    expect((await reads(PAI)).map((s) => s.id)).not.toContain(FILE);
  });

  it("PAFN checks the documents and plans sampling, on its own desk alone", async () => {
    const before = (await told("dhow", /PAFN/)).length;
    await run(PAFN, "markAgencyChecked", [FILE]);
    expect((await told("dhow", /PAFN/)).length).toBe(before);
    await run(PAFN, "planAgency", [FILE, "sample", { on: day(3), place: { en: "Nuwaiseeb border inspection yard", ar: "ساحة المعاينة في منفذ النويصيب" }, ref: "PAFN-BK-26-5521", inspector: "p-dana" }]);
    const side = (await file()).agencies?.pafn;
    expect(side?.checked?.by).toBe("p-dana");
    expect(side?.plan?.path).toBe("sample");
    expect(side?.booked).toMatchObject({ kind: "sample", ref: "PAFN-BK-26-5521" });
    // PAFN reads its own side, with the booking; the importer, its broker and customs none of it
    expect((await reads(viewers[2])).find((s) => s.id === FILE)?.agencies?.pafn?.booked?.ref).toBe("PAFN-BK-26-5521");
    for (const v of [viewers[0], viewers[1], viewers[3]]) expect((await reads(v)).find((s) => s.id === FILE)?.agencies?.pafn, JSON.stringify(v)).toBeUndefined();
    // PAFN's steps are kept to its desk
    expect((await file()).events.filter((e) => e.by === "pafn").length).toBeGreaterThan(0);
    expect((await file()).events.filter((e) => e.by === "pafn" || /PAFN/.test(e.actor.en)).every((e) => e.audience === "desk")).toBe(true);
  });

  it("the truck arrives; PAFN draws a sample and records the laboratory's results, never ahead of their day", async () => {
    // (a ship date off the consignment note's says why: audit 228 KRL-09)
    const was = await file();
    await run(IMP, "updateDates", [FILE, day(-1), day(-0.01), { etd: was.etd, eta: was.eta }, "The truck left two days before the date on the consignment note"]);
    const x = { line: 0, batch: "NFI-B-4401", qty: "6 x 1 L", seal: "PAFN-S-77120", drawnBy: "p-dana", lab: "PAFN Central Laboratory, Shuwaikh" };
    await expect(run(PAFN, "recordSample", [FILE, { ...x, on: day(2) }])).rejects.toMatchObject({ status: 409, refused: "sample_ahead" });
    await run(PAFN, "recordSample", [FILE, { ...x, on: day(0) }]);
    const marks = deskWork(await dbState(pool), await file(), (await dbState(pool)).orgs.pafn).samples[0].tests.map((t) => ({ test: t.test.en, pass: true }));
    expect(marks.length).toBeGreaterThan(0);
    await run(PAFN, "recordResults", [FILE, 1, "PAFN-LAB-26-9031", day(0), marks]);
    expect((await file()).agencies?.pafn?.results?.every((r) => r.pass && r.report === "PAFN-LAB-26-9031")).toBe(true);
  });

  it("filed in MicroClear, PAFN notes the release it gave in its own system on its desk alone, and the record is in order", async () => {
    await run(CLERK, "prepareDeclaration", [FILE]);
    await run(LICENSED, "approveDeclaration", [FILE]);
    await run(CLERK, "recordFiled", [FILE, "TD-26-418-91"]);
    await expect(run(PAFN, "recordOutcome", [FILE, "released", " "])).rejects.toMatchObject({ status: 409, refused: "no_reference" });
    const before = (await told("dhow", /PAFN/)).length;
    await run(PAFN, "recordOutcome", [FILE, "released", "PAFN-REL-26-0412"]);
    expect((await file()).agencies?.pafn?.outcome).toMatchObject({ kind: "released", ref: "PAFN-REL-26-0412", by: "p-dana" });
    expect((await told("dhow", /PAFN/)).length).toBe(before);
    // (its release stays on its desk: the importer records the agency's release as it does today)
    const st = await dbState(pool);
    expect(Object.values(st.docs).filter((d) => d.shipment === FILE && d.issuer === "pafn")).toEqual([]);
    for (const v of [viewers[0], viewers[1], viewers[3]]) expect((await reads(v)).find((s) => s.id === FILE)?.agencies, JSON.stringify(v)).toBeUndefined();
    // (the value's unknowns aside, said before signing wherever the server has no exchange rate: procedure.ts valueUnknowns)
    expect(((await file()).wentAhead ?? []).filter((w) => w.open.some((o) => !VALUE_UNKNOWNS.includes(o.code)))).toEqual([]);
    expect(outOfOrder(await dbState(pool)).filter((x) => x.shipment === FILE)).toEqual([]);
  });
});
