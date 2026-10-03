import { createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { COMMANDS, type CommandName } from "@core/actions";
import { setEnv } from "@core/env";
import type { Actor } from "@core/policy";
import type { State, Ws } from "@core/types";
import { execute, parseArgs, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";
import { byId, dbState } from "./state";

// Every command, run two ways from the same state: on the slice the server loads from the database, and on the whole
// state in memory as the browser runs it. With the same clock and identifiers, both must end in exactly the same
// state (docs/adr/0003): a slice that misses something a rule reads shows up here.

const AT = "2026-10-01T09:00:00.000Z";
let pool: Pool, close: () => Promise<void>;
let world: State;
let n = 0, run = 0;
let nextRef: string | undefined;
const fixed = Date.parse(AT) + 3 * 3_600_000;

function deterministic() {
  setEnv({
    now: () => fixed,
    id: (p) => `${p}-T${run}X${(n++).toString(36).toUpperCase()}`,
    token: () => `tok-${run}x${(n++).toString(36)}`,
    digest: (s) => createHash("sha256").update(s).digest("hex"),
    fileRef: () => { const r = nextRef; nextRef = undefined; return r; },
    begin: () => { n = 0; },
  });
}

beforeAll(async () => {
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  world = await loadScenario(pool, "demo", { at: AT });
  deterministic();
});
afterAll(async () => { await close(); });

const seat = (ws: Ws, org: string, person: string): Caller => ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws, actor: { org, person } });
const link = (shipment: string, org: string, person: string): Caller => ({ kind: "link", requestId: `REQ-${org}`, shipment, actor: { org, person } });

let key = 0;
async function both(caller: Caller, name: string, args: unknown[]) {
  const parsed = parseArgs(name, args, caller);
  // the next file number, so the in-memory run numbers a new file as the database will
  if (name === "createShipment") {
    const { rows } = await pool.query<{ last_value: number; is_called: boolean }>("select last_value, is_called from file_seq");
    const yy = Number(new Intl.DateTimeFormat("en-GB", { year: "2-digit", timeZone: "Asia/Kuwait" }).format(new Date()));
    nextRef = `SF-${yy}-${String(rows[0].is_called ? rows[0].last_value + 1 : rows[0].last_value).padStart(5, "0")}`;
  }
  run++;
  const memory = structuredClone(world);
  n = 0;
  const ref = nextRef;
  const expected = (COMMANDS[parsed.name] as (st: State, a: Actor | null, ...r: unknown[]) => unknown)(memory, caller.actor, ...parsed.args);
  nextRef = ref;
  const out = await execute(pool, caller, parsed.name as CommandName, parsed.args, `k${key++}`);
  const after = await dbState(pool);
  expect(out.result ?? null).toEqual(JSON.parse(JSON.stringify(expected ?? null)));
  const a = byId(after), m = JSON.parse(JSON.stringify(byId(memory)));
  for (const k of Object.keys(m)) expect([k, a[k]]).toEqual([k, m[k]]);
  world = memory;
  return out;
}

const CASES: [string, Caller, string, unknown[]][] = [
  ["supplier submits the invoice on its link", link("SF-26-0412", "ningbo", "p-chen"), "submitDocument", ["SF-26-0412", "INV", { name: "invoice.pdf", size: 120_000 }]],
  ["supplier submits the packing list", link("SF-26-0412", "ningbo", "p-chen"), "submitDocument", ["SF-26-0412", "PL", { name: "pl.pdf", size: 80_000 }]],
  ["importer reminds the supplier", seat("trade", "gulf", "p-fatima"), "requestItems", ["SF-26-0412", "ningbo", ["COO"]]],
  ["importer moves the dates", seat("trade", "gulf", "p-fatima"), "updateDates", ["SF-26-0412", "2026-10-06T06:00:00.000Z", "2026-10-26T06:00:00.000Z"]],
  ["importer shares a file with customs", seat("trade", "sahara", "p-hamad"), "setShared", ["SF-26-0409", true]],
  ["importer opens a new file", seat("trade", "gulf", "p-fatima"), "createShipment", [{ goods: { en: "Office chairs", ar: "كراسي مكتب" }, category: "general", mode: "sea", country: "CN", place: { en: "Ningbo", ar: "نينغبو" }, post: "shuwaikh", etd: "2026-10-10T06:00:00.000Z", eta: "2026-11-02T06:00:00.000Z", exporter: "ningbo", broker: "mirqab", currency: "USD", incoterm: "FOB Ningbo", codes: ["940330100000"], value: 18000, share: true, payment: "open" }]],
  ["importer invites a new supplier", seat("trade", "gulf", "p-fatima"), "inviteOrg", ["Tianjin Lamps Co.", "CN", "sales@tianjin-lamps.example", "exporter"]],
  ["broker confirms the codes", seat("broker", "mirqab", "p-khalid"), "confirmCodes", ["SF-26-0398"]],
  ["licensed broker approves the declaration", seat("broker", "mirqab", "p-khalid"), "approveDeclaration", ["SF-26-0398"]],
  ["broker records the filing", seat("broker", "mirqab", "p-khalid"), "recordFiled", ["SF-26-0398", "TMP-26-118822", 120]],
  ["officer opens the pack", seat("customs", "kgac", "p-fahad"), "viewPack", ["SF-26-0412"]],
  ["officer asks a question", seat("customs", "kgac", "p-fahad"), "askQuestion", ["SF-26-0412", { en: "Send the mill certificate", ar: "أرسلوا شهادة المصنع" }, "INSPECTION"]],
  ["officer marks a file reviewed", seat("customs", "kgac", "p-fahad"), "markReviewed", ["SF-26-0418"]],
  ["head assigns a file", seat("customs", "kgac", "p-fahad"), "assignFile", ["SF-26-0412", "p-enezi"]],
  ["agency opens a file", seat("agency", "pafn", "p-dana"), "viewAgencyFile", ["SF-26-0389"]],
  ["agency plans sampling", seat("agency", "pafn", "p-dana"), "planAgency", ["SF-26-0389", "sample", { on: "2026-10-09T06:00:00.000Z", place: { en: "Nuwaiseeb border post", ar: "منفذ النويصيب" } }]],
  ["agency adds a measure", seat("agency", "pafn", "p-dana"), "addMeasure", [{ ref: "PAFN-M-2026-031", hs: "0910", product: { en: "Turmeric", ar: "كركم" }, country: "IN", action: "test", hazard: { en: "Lead chromate", ar: "كرومات الرصاص" } }]],
  ["supplier confirms what Sila read", seat("trade", "hansa", "p-jonas"), "resolveReview", ["RV-0409-COO", "DE"]],
  ["bank finds the documents comply", link("SF-26-0415", "qibla", "p-dalal"), "bankDecide", ["SF-26-0415", true]],
  ["Sila verifies a supplier", seat("admin", "sila", "p-mariam"), "decideVerification", ["KYB-0091", true, "Registry extract matches"]],
  ["Sila clears a monitoring alert", seat("admin", "sila", "p-mariam"), "decideAlert", ["levante", "KA-CL-1", true, "Checked with the registry"]],
  ["supplier changes its bank account", seat("trade", "siam", "p-somchai"), "changeDetails", ["bank", "Kasikornbank 123-4-56789-0"]],
  ["importer messages its broker", seat("trade", "gulf", "p-fatima"), "sendMessage", ["mirqab", { en: "The invoice is in", ar: "وصلت الفاتورة" }, "SF-26-0412"]],
  ["broker reads it", seat("broker", "mirqab", "p-khalid"), "readMessages", ["gulf", "SF-26-0412"]],
  ["importer clears its notices", seat("trade", "gulf", "p-fatima"), "markRead", ["trade"]],
  ["admin adds a colleague", seat("trade", "gulf", "p-fatima"), "addMember", [{ name: "Noor Al-Rashed", email: "noor@gulf.example", title: "Logistics", admin: false }]],
  ["importer appoints a second broker", seat("trade", "kap", "p-kap"), "appointBroker", ["mirqab", true]],
  ["bank set from the seller", seat("trade", "siam", "p-somchai"), "makeBankSet", ["SF-26-0415", ["ignored-doc"]]],
  ["Sila adds a rule", seat("admin", "sila", "p-mariam"), "addRule", [{ layer: "goods", type: "SDS", owner: "exporter", due: "before_shipping", when: { goods: ["chemicals"] }, source: { en: "KGAC circular", ar: "تعميم الجمارك" }, note: { en: "Safety data sheet", ar: "صحيفة بيانات السلامة" } }]],
  ["importer cancels a file", seat("trade", "gulf", "p-fatima"), "cancelShipment", ["SF-26-0418", "Order cancelled by the buyer"]],
];

describe("commands on a slice match the whole state", () => {
  for (const [what, caller, name, args] of CASES) it(what, async () => { await both(caller, name, args); });

  it("a link can't reach another file", async () => {
    await expect(execute(pool, link("SF-26-0412", "ningbo", "p-chen"), "updateDates", ["SF-26-0361", "2026-10-06T06:00:00.000Z", "2026-10-26T06:00:00.000Z"], "scope")).rejects.toMatchObject({ code: "outside_the_link" });
  });
  it("a workspace can't send another's commands", () => {
    expect(() => parseArgs("approveDeclaration", ["SF-26-0398"], seat("trade", "gulf", "p-fatima"))).toThrow(/not_for_this_workspace/);
  });
  it("bad arguments are refused before the rules see them", () => {
    expect(() => parseArgs("updateDates", ["SF-26-0412", "not a date", 3], seat("trade", "gulf", "p-fatima"))).toThrow(expect.objectContaining({ code: "invalid_arguments" }));
  });
  it("an argument left out in the middle arrives as null and still means not given", () => {
    const p = parseArgs("submitDocument", ["SF-26-0412", "COC", null, "member", null, { number: "X-1" }], seat("trade", "gulf", "p-fatima"));
    expect(p.args[2]).toBeUndefined();
    expect(p.args[4]).toBeUndefined();
    expect(() => parseArgs("suspendOrg", ["dhow", null], seat("admin", "sila", "p-mariam"))).not.toThrow();
  });
  it("the same idempotency key answers once", async () => {
    const c = seat("trade", "gulf", "p-fatima");
    run++;
    const first = await execute(pool, c, "requestItems", ["SF-26-0412", "ningbo", ["COO"]], "same");
    const again = await execute(pool, c, "requestItems", ["SF-26-0412", "ningbo", ["COO"]], "same");
    expect(first.replay).toBeUndefined();
    expect(again.replay).toBe(true);
  });
  it("the audit log refuses changes", async () => {
    await expect(pool.query("update audit set ws = 'x'")).rejects.toThrow(/append-only/);
  });
});
