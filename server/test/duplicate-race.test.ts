import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { Check, Shipment } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// The same paper on two files, on the server (audit DAT-01): the file it was sent to second is the duplicate, whichever
// file was opened first; and of two files sent it at the same moment, one is told, never neither (a lock on the number:
// core/slice.ts relatedNumbers).

const AT = "2026-10-01T09:00:00.000Z";
const seat = (org: string, person: string): Caller => ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "trade", actor: { org, person } });
const link = (shipment: string): Caller => ({ kind: "link", requestId: "REQ-ningbo", shipment, actor: { org: "ningbo", person: "p-chen" } });
const INV = (number: string) => ({ number, currency: "USD", incoterm: "CFR Shuwaikh", payBank: "Bank of China, Ningbo Branch", payBic: "BKCHCNBJ92A", payAccount: "CN-NB-0042-7781", lines: [{ desc: { en: "LED lamps", ar: "مصابيح LED" }, hs: "940542000000", qty: 100, unit: "pcs", unitPrice: 2, value: 200, netKg: 0, grossKg: 0, packages: 0, origin: "CN" }] });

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
  const send = async (id: string, number: string) => {
    const key = (await file(id)).checklist.find((i) => i.type === "INV")!.key;
    return execute(pool, link(id), "submitDocument", [id, key, { name: "inv.pdf", size: 1000 }, "link", undefined, INV(number)], `s${n++}`);
  };
  const dup = async (id: string) => ((await file(id)).checks as Check[]).find((c) => c.key === "duplicate")!;

  it("an invoice sent to the newer file first, then to the older one: the older file's is the duplicate", async () => {
    const older = await open(), newer = await open();
    await send(newer, "NEL-MX964577-B");
    await send(older, "NEL-MX964577-B");
    expect(await dup(older)).toMatchObject({ state: "fail", detail: { en: `Invoice NEL-MX964577-B is also on file ${newer}` } });
    expect((await dup(newer)).state).toBe("pass");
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
