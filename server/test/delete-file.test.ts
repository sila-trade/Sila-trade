import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { COMMANDS } from "@core/actions";
import { runChecks } from "@core/engine";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import type { State } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// Deleting a file: by the importer (or the broker who opened it), before the declaration, never with an eBL's title on
// it. Everything on the file goes, for everyone, and nothing it alone used is left on the server; the company's papers,
// the signatures and the ledger stay.

const AT = "2026-10-01T09:00:00.000Z";
const imp = { org: "gulf", person: "p-fatima" }, supplier = { org: "ningbo", person: "p-chen" };
const file = (st: State, id: string) => st.shipments.find((s) => s.id === id)!;
const item = (st: State, id: string, t: string) => file(st, id).checklist.find((i) => i.type === t)!;
const pdf = (n: string) => ({ name: `${n}.pdf`, size: 1000, sha256: n.repeat(64).slice(0, 64) });

describe("deleting a file, in the rules", () => {
  let st: State;
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  beforeEach(() => { resetEnv(); setEnv({ fabricate: false }); st = seed(AT); });

  it("takes the file with its documents, links, messages, e-mails and notices; the company's papers stay", () => {
    const id = "SF-26-0412";
    COMMANDS.submitDocument(st, supplier, id, item(st, id, "INV").key, pdf("a"), "link", undefined, { number: "NB-INV-26-0091", currency: "USD" });
    COMMANDS.sendMessage(st, imp, "mirqab", { en: "The invoice is in", ar: "وصلت الفاتورة" }, id);
    const papers = st.papers.filter((p) => p.org === "gulf").map((p) => p.doc).filter(Boolean);
    const docs = file(st, id).docs.filter((d) => st.docs[d]?.source !== "papers");
    expect(docs.length).toBeGreaterThan(0);
    expect(st.mails.some((m) => m.shipment === id) || st.requests.some((r) => r.shipment === id)).toBe(true);
    const out = COMMANDS.deleteShipment(st, imp, id) as { docs: string[]; files: string[]; mails: string[] };
    expect(st.shipments.some((s) => s.id === id)).toBe(false);
    for (const d of docs) expect(st.docs[d]).toBeUndefined();
    for (const d of papers) expect(st.docs[d!]).toBeDefined();
    expect(st.requests.some((r) => r.shipment === id)).toBe(false);
    expect(st.messages.some((m) => m.shipment === id)).toBe(false);
    expect(st.mails.some((m) => m.shipment === id)).toBe(false);
    expect(st.notices.some((n) => n.href.includes(`id=${id}`))).toBe(false);
    expect(out.files).toContain(pdf("a").sha256);
    // the broker, working in Sila, is told it is gone, without a link to it
    expect(st.notices.find((n) => n.org === "mirqab" && n.title.en === `${id} was deleted`)?.href).toBe("/broker/");
    expect(st.audit.some((x) => x.what.en === `Deleted ${id}` && x.org === "gulf")).toBe(true);
  });

  it("is the importer's, or the opening broker's, and only before the declaration", () => {
    expect(() => COMMANDS.deleteShipment(st, supplier, "SF-26-0412")).toThrow(expect.objectContaining({ code: "not_importer" }));
    expect(() => COMMANDS.deleteShipment(st, { org: "kgac", person: "p-fahad" }, "SF-26-0412")).toThrow(expect.objectContaining({ code: "not_importer" }));
    const s = file(st, "SF-26-0412");
    s.declaration.state = "approved";
    expect(() => COMMANDS.deleteShipment(st, imp, s.id)).toThrow(expect.objectContaining({ code: "declared" }));
    expect(st.shipments.some((x) => x.id === s.id)).toBe(true);
  });

  it("clears the reuse it caused: a later file's papers no longer count as used", () => {
    const id = "SF-26-0412";
    COMMANDS.submitDocument(st, supplier, id, item(st, id, "INV").key, pdf("b"), "link", undefined, { number: "NB-INV-26-0091", currency: "USD" });
    const later = structuredClone(file(st, id));
    Object.assign(later, { id: "SF-26-9996", createdAt: new Date(Date.parse(file(st, id).createdAt) + 864e5).toISOString() });
    later.checks = runChecks(st, later);
    st.shipments.push(later);
    expect(later.checks.find((c) => c.key === "duplicate")?.state).toBe("fail");
    // the later file holds its own copy of the paper (its own document, the same number)
    const inv = later.checklist.find((i) => i.type === "INV")!;
    st.docs["DOC-LATER-INV"] = { ...st.docs[inv.doc!], id: "DOC-LATER-INV", shipment: later.id };
    inv.doc = "DOC-LATER-INV";
    COMMANDS.deleteShipment(st, imp, id);
    expect(file(st, later.id).checks.find((c) => c.key === "duplicate")?.state).toBe("pass");
  });

  it("cancelling the earlier file clears the reuse too: a cancelled file's papers don't count as used", () => {
    const id = "SF-26-0412";
    COMMANDS.submitDocument(st, supplier, id, item(st, id, "INV").key, pdf("b"), "link", undefined, { number: "NB-INV-26-0091", currency: "USD" });
    const later = structuredClone(file(st, id));
    Object.assign(later, { id: "SF-26-9995", createdAt: new Date(Date.parse(file(st, id).createdAt) + 864e5).toISOString() });
    const inv = later.checklist.find((i) => i.type === "INV")!;
    st.docs["DOC-LATER-INV2"] = { ...st.docs[inv.doc!], id: "DOC-LATER-INV2", shipment: later.id };
    inv.doc = "DOC-LATER-INV2";
    later.checks = runChecks(st, later);
    st.shipments.push(later);
    expect(later.checks.find((c) => c.key === "duplicate")?.state).toBe("fail");
    COMMANDS.cancelShipment(st, imp, id, "Opened in error");
    expect(file(st, later.id).checks.find((c) => c.key === "duplicate")?.state).toBe("pass");
  });
});

describe("deleting a file, on the server", () => {
  let pool: Pool, close: () => Promise<void>;
  const seat = (org: string, person: string): Caller => ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "trade", actor: { org, person } });
  const link = (shipment: string, org: string, person: string): Caller => ({ kind: "link", requestId: `REQ-${org}`, shipment, actor: { org, person } });
  beforeAll(async () => {
    resetEnv();
    ({ pool, close } = await freshDb());
    installServerEnv();
    loadTariffFile(tariffPath());
    await loadScenario(pool, "demo", { at: AT });
  });
  afterAll(async () => { await close(); });

  it("leaves nothing of it behind but its history in the ledger and its signatures", async () => {
    const id = "SF-26-0412";
    const sha = "c".repeat(64);
    // a stored file, read once, only this file's
    await pool.query("insert into blobs (sha256, size, mime, created_by) values ($1, 3, 'application/pdf', 'ningbo')", [sha]);
    await pool.query("insert into blob_chunks (sha256, seq, bytes) values ($1, 0, $2)", [sha, Buffer.from("pdf")]);
    await pool.query("insert into blob_uploads (sha256, by) values ($1, 'ningbo')", [sha]);
    const key = (await pool.query<{ data: { checklist: { type: string; key: string }[] } }>("select data from shipments where id = $1", [id])).rows[0].data.checklist.find((i) => i.type === "INV")!.key;
    await execute(pool, link(id, "ningbo", "p-chen"), "submitDocument", [id, key, { name: "inv.pdf", size: 3, sha256: sha }, "link", undefined, { number: "NB-INV-26-0091", currency: "USD" }], "d1");
    const doc = (await pool.query<{ id: string }>("select id from docs where shipment = $1 and type = 'INV'", [id])).rows[0].id;
    await pool.query("insert into readings (id, sha256, type, reader, doc) values (gen_random_uuid(), $1, 'INV', 'rules', $2)", [sha, doc]);
    await execute(pool, seat("gulf", "p-fatima"), "sendMessage", ["mirqab", { en: "The invoice is in", ar: "وصلت الفاتورة" }, id], "d2");
    const ledgerBefore = Number((await pool.query("select count(*) from ledger_events")).rows[0].count);

    // the supplier can't, the importer can
    await expect(execute(pool, link(id, "ningbo", "p-chen"), "deleteShipment", [id], "d3")).rejects.toMatchObject({ status: 409, refused: "not_importer" });
    await execute(pool, seat("gulf", "p-fatima"), "deleteShipment", [id], "d4");

    const count = async (sql: string, ...p: unknown[]) => Number((await pool.query(sql, p)).rows[0].count);
    expect(await count("select count(*) from shipments where id = $1", id)).toBe(0);
    expect(await count("select count(*) from docs where shipment = $1", id)).toBe(0);
    expect(await count("select count(*) from requests where shipment = $1", id)).toBe(0);
    expect(await count("select count(*) from reviews where shipment = $1", id)).toBe(0);
    expect(await count("select count(*) from bank_sets where shipment = $1", id)).toBe(0);
    expect(await count("select count(*) from messages where shipment = $1", id)).toBe(0);
    expect(await count("select count(*) from mails where shipment = $1", id)).toBe(0);
    expect(await count("select count(*) from notices where data->>'href' like '%id=' || $1 || '%'", id)).toBe(0);
    expect(await count("select count(*) from blobs where sha256 = $1", sha)).toBe(0);
    expect(await count("select count(*) from blob_chunks where sha256 = $1", sha)).toBe(0);
    expect(await count("select count(*) from readings where sha256 = $1", sha)).toBe(0);
    // the company's papers stay, and the ledger keeps the history, the deletion included
    expect(await count("select count(*) from papers where org = 'gulf'")).toBeGreaterThan(0);
    expect(await count("select count(*) from ledger_events")).toBeGreaterThan(ledgerBefore);
  });
});
