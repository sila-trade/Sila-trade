import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { OUT_RANGES, paperNumber, paperNumberSql } from "@core/paper-number";
import type { Check, Shipment } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// The same paper on two files, on the server (audit DAT-01): the file it was sent to second is the duplicate, whichever
// file was opened first; and of two files sent it at the same moment, one is told, never neither (a lock on the number:
// core/slice.ts relatedNumbers). However its number was typed (DAT-03), the database finds the files the rules compare:
// both read a number by one rule (paper-number.ts).

const AT = "2026-10-01T09:00:00.000Z";
const seat = (org: string, person: string): Caller => ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "trade", actor: { org, person } });
const link = (shipment: string): Caller => ({ kind: "link", requestId: "REQ-ningbo", shipment, actor: { org: "ningbo", person: "p-chen" } });
const INV = (number: string) => ({ date: "2026-09-28", number, currency: "USD", incoterm: "CFR Shuwaikh", payBank: "Bank of China, Ningbo Branch", payBic: "BKCHCNBJ92A", payAccount: "CN-NB-0042-7781", lines: [{ desc: { en: "LED lamps", ar: "مصابيح LED" }, hs: "940542000000", qty: 100, unit: "pcs", unitPrice: 2, value: 200, netKg: 0, grossKg: 0, packages: 0, origin: "CN" }] });

describe("the same paper on two files, on the server", () => {
  let pool: Pool, close: () => Promise<void>, n = 0;
  beforeAll(async () => {
    resetEnv();
    ({ pool, close } = await freshDb());
    installServerEnv();
    loadTariffFile(tariffPath());
    await loadScenario(pool, "demo", { at: AT });
  });
  afterAll(async () => { await close(); });

  const open = async () => (await execute(pool, seat("gulf", "p-fatima"), "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: ["940542000000"] }], `o${n++}`)).result as string;
  const file = async (id: string) => (await pool.query<{ data: Shipment }>("select data from shipments where id = $1", [id])).rows[0].data;
  const send = async (id: string, number: string, sha256?: string) => {
    const key = (await file(id)).checklist.find((i) => i.type === "INV")!.key;
    return execute(pool, link(id), "submitDocument", [id, key, { name: "inv.pdf", size: 1000, ...(sha256 ? { sha256 } : {}) }, "link", undefined, INV(number)], `s${n++}`);
  };
  const dup = async (id: string) => ((await file(id)).checks as Check[]).find((c) => c.key === "duplicate")!;

  it("an invoice sent to the newer file first, then to the older one: the older file's is the duplicate", async () => {
    const older = await open(), newer = await open();
    await send(newer, "NEL-MX964577-B");
    await send(older, "NEL-MX964577-B");
    expect(await dup(older)).toMatchObject({ state: "fail", detail: { en: `Invoice NEL-MX964577-B is also on file ${newer}` } });
    expect((await dup(newer)).state).toBe("pass");
  });

  it("the database reads a number as the rules do: each form, each character taken out, and letters it keeps", async () => {
    const out = OUT_RANGES.flatMap(([a, z]) => Array.from({ length: z - a + 1 }, (_, i) => String.fromCodePoint(a + i)));
    const forms = ["NEL 64P5L 101", "NEL-64P5L-١٠١", "nel-64p5l-۱۰۱", "NEL–64P5L–101", "NEL_64P5L_101", "NEL\u200B64P5L\u200B101", "NEL\u00A064P5L\u00A0101",
      "ＮＥＬ－６４Ｐ５Ｌ－１０１", "No. NEL-64P5L-101", "رقم NEL-64P5L-101", "No 123", "NO123", "NOR-123", "No: 7", "", "é-ß-ﬁ-Ω-ı", "INV'7",
      ...out.map((c) => `A${c}1`), ...out.map((c) => `${c}No.${c}9`)];
    const { rows } = await pool.query<{ i: number; ref: string }>(`select i::int, ${paperNumberSql("x")} as ref from unnest($1::text[]) with ordinality as t(x, i)`, [forms]);
    const differ = rows.filter((r) => r.ref !== paperNumber(forms[r.i - 1])).map((r) => `${JSON.stringify(forms[r.i - 1])}: ${r.ref} / ${paperNumber(forms[r.i - 1])}`);
    expect(differ).toEqual([]);
    expect(rows.slice(0, 10).every((r) => r.ref === "NEL64P5L101")).toBe(true);
  });

  it("a number typed with Arabic digits, no-break spaces or a label on one file: the server finds it from the other", async () => {
    for (const [number, form] of [["NEL-64P5L-102", "NEL-64P5L-١٠٢"], ["NEL-64P5L-103", "NEL\u00A064P5L\u00A0103"], ["NEL-64P5L-104", "No. NEL_64P5L_104"]]) {
      // the form on the first file: the database must read it as the rules do to load that file at all
      const first = await open(), second = await open();
      await send(first, form);
      await send(second, number);
      expect(await dup(second)).toMatchObject({ state: "fail" });
      expect((await dup(second)).detail.en).toContain(`is also on file ${first}`);
    }
  });

  it("one PDF as the invoice of two files under two numbers: the server finds the first file by the PDF (DAT-04)", async () => {
    const sha = "e1965610".repeat(8);
    await pool.query("insert into blobs (sha256, size, mime, created_by) values ($1, 1000, 'application/pdf', 'ningbo')", [sha]);
    await pool.query("insert into blob_chunks (sha256, seq, bytes) values ($1, 0, $2)", [sha, Buffer.from("pdf")]);
    await pool.query("insert into blob_uploads (sha256, by) values ($1, 'ningbo')", [sha]);
    const first = await open(), second = await open();
    await send(first, "NEL-6CFIK-A", sha);
    await send(second, "NEL-6CFIK-B", sha);
    expect(await dup(second)).toMatchObject({ state: "fail", detail: { en: `Invoice NEL-6CFIK-B was sent as the same PDF as invoice NEL-6CFIK-A on file ${first}` } });
    expect((await dup(first)).state).toBe("pass");
  });

  // audit CR2-003, CR12-001: the files carrying the same paper are written and checked again when one goes
  it("the earlier file cancelled, the later one's duplicate check clears; the server answers, not a 500 (CR2-003)", async () => {
    const earlier = await open(), later = await open();
    await send(earlier, "NEL-CR2-003");
    await send(later, "NEL-CR2-003");
    expect((await dup(later)).state).toBe("fail");
    await execute(pool, seat("gulf", "p-fatima"), "cancelShipment", [earlier, "Opened twice"], `c${n++}`);
    expect((await dup(later)).state).toBe("pass");
  });

  it("another importer's earlier file cancelled or deleted: the later file is checked again (CR12-001)", async () => {
    const theirs = (await execute(pool, seat("dhow", "p-saud"), "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: ["940542000000"] }], `o${n++}`)).result as string;
    const mine = await open();
    await send(theirs, "NEL-CR12-001");
    await send(mine, "NEL-CR12-001");
    expect(await dup(mine)).toMatchObject({ state: "fail", detail: { en: "Invoice NEL-CR12-001 is also on another importer's file" } });
    await execute(pool, seat("dhow", "p-saud"), "cancelShipment", [theirs, "Not ordered"], `c${n++}`);
    expect((await dup(mine)).state).toBe("pass");
    // deleted rather than cancelled, the same
    const again = (await execute(pool, seat("dhow", "p-saud"), "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: "ningbo", currency: "USD", incoterm: "CFR Shuwaikh", payment: "open", billKind: "swb", share: true, codes: ["940542000000"] }], `o${n++}`)).result as string;
    const next = await open();
    await send(again, "NEL-CR12-002");
    await send(next, "NEL-CR12-002");
    expect((await dup(next)).state).toBe("fail");
    await execute(pool, seat("dhow", "p-saud"), "deleteShipment", [again], `d${n++}`);
    expect((await dup(next)).state).toBe("pass");
  });

  it("sent to two files at the same moment: one of them is told, the other not", async () => {
    for (let round = 0; round < 3; round++) {
      const a = await open(), b = await open(), number = `RACE-INV-${round}`;
      await Promise.all([send(a, number), send(b, number)]);
      const states = [(await dup(a)).state, (await dup(b)).state].sort();
      expect(states).toEqual(["fail", "pass"]);
    }
  });
});
