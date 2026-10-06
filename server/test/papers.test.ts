import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { Ws } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";
import { dbState } from "./state";

// A company paper is the company's, not one shipment's: the import licence the importer sends on a shipment is kept on
// its papers, and every shipment of its own takes it while it is valid (the open ones now, the ones it opens after).

let pool: Pool, close: () => Promise<void>;
const seat = (ws: Ws, org: string, person: string): Caller =>
  ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws, actor: { org, person } });
const system: Caller = { kind: "system", actor: { org: "sila", person: "system" } };
let k = 0;
const run = (c: Caller, name: string, args: unknown[]) => execute(pool, c, name as never, args, `pp${k++}`);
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

describe("a company paper sent on a shipment", () => {
  let imp: Caller, supplier = "";
  const open = async () => (await run(imp, "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: supplier, currency: "USD", incoterm: "FOB Shanghai", codes: ["940330100000"], share: false, payment: "open" }])).result as string;
  const ilOf = async (id: string) => (await dbState(pool)).shipments.find((s) => s.id === id)!.checklist.find((i) => i.type === "IL")!;

  it("is kept on the company's papers and fills its other open shipments", async () => {
    // a trading company registered with its licence's number only: the paper itself comes later
    const reg = (await run(system, "registerCompany", [{ kind: "trading", name: "Bayan Foods Trading", cr: "CR 412233", city: "Al-Rai", email: "info@bayanfoods.example", licence: "IL-2026-120044",
      person: { name: "Reem Al-Kandari", role: "General manager", email: "reem@bayanfoods.example" } }])).result as { org: string; person: string };
    imp = seat("trade", reg.org, reg.person);
    supplier = (await run(imp, "inviteOrg", ["Shanghai Desks Co.", "CN", "sales@shanghai-desks.example", "exporter"])).result as string;
    const a = await open(), b = await open();
    expect((await ilOf(a)).doc).toBeUndefined();
    // the licence, sent on the first shipment, with its number and expiry
    await run(imp, "submitDocument", [a, "IL", pdf("bayan-il"), null, null, { number: "IL-2026-120044", validUntil: day(300), issuingBody: "Ministry of Commerce and Industry" }]);
    const st = await dbState(pool);
    const paper = st.papers.find((p) => p.org === reg.org && p.type === "IL")!;
    expect(st.docs[paper.doc].file?.name).toBe("bayan-il.pdf");
    expect(st.docs[paper.doc].shipment).toBeUndefined();
    expect(paper.validUntil?.slice(0, 10)).toBe(day(300).slice(0, 10));
    expect([(await ilOf(a)).doc, (await ilOf(b)).doc]).toEqual([paper.doc, paper.doc]);
  });

  it("fills the shipments the company opens after, while it is valid", async () => {
    const st = await dbState(pool);
    const paper = st.papers.find((p) => p.org === imp.actor.org && p.type === "IL")!;
    expect((await ilOf(await open())).doc).toBe(paper.doc);
    // renewed with an expiry already past: a new shipment asks for it again
    await run(imp, "renewPaper", ["IL", pdf("bayan-il-old"), { number: "IL-2025-000001", validUntil: day(-1) }]);
    const c = await open();
    expect((await ilOf(c)).doc).toBeUndefined();
  });
});
