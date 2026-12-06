import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../src/app";
import { createSession, csrfFor } from "../src/auth/sessions";
import { parseArgs, type Caller } from "../src/core/execute";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { loadConfig } from "../src/config";
import { freshDb } from "./db";

// A consolidated invoice of thousands of lines (audit ARC-11): spare parts or building materials. Sila took 500 at most,
// so the supplier had to split or summarise it and the invoice on Sila no longer matched the one the broker declares
// from. It now takes 5,000, a command's body up to 4 MB, and the file still reads quickly.

const N = 3000;
let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
const config = { ...loadConfig(), LOG_LEVEL: "silent" as const };
const line = (i: number) => ({ desc: { en: `Spare part ARC-${i}, bearing housing for an industrial pump, cast iron, machined and painted, with seals`,
  ar: `قطعة غيار ARC-${i}، مبيت محمل لمضخة صناعية من حديد الزهر، مشغول ومطلي، مع موانع تسرب` }, hs: "940542000000", qty: 10, unit: "pcs", unitPrice: 3.5, value: 35, netKg: 5, grossKg: 6, packages: 1, origin: "CN" });
const lines = Array.from({ length: N }, (_, i) => line(i + 1));
let fatima: { token: string; id: string };

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp(config, pool);
  const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('fatima@lines.example', 'Fatima', now()) returning id")).rows[0].id;
  await pool.query("update people set user_id = $1 where id = 'p-fatima'", [user]);
  fatima = await createSession(pool, user, { mfaDone: true, person: "p-fatima" });
});
afterAll(async () => { await app.close(); await close(); });

describe("an invoice of thousands of lines", () => {
  it("opens a file with 3,000 goods lines, over a megabyte, and the file reads within two seconds", async () => {
    const opening = { share: false, broker: "mirqab", exporter: "ningbo", currency: "USD", post: "shuwaikh", mode: "sea", country: "CN", incoterm: "CFR", payment: "open",
      billKind: "swb", lines };
    const payload = { args: [opening], key: "large-invoice-0001" };
    expect(Buffer.byteLength(JSON.stringify(payload))).toBeGreaterThan(1024 * 1024);
    const r = await app.inject({ method: "POST", url: "/api/commands/createShipment", payload, cookies: { sila_session: fatima.token }, headers: { "x-sila-csrf": csrfFor(config.APP_SECRET, fatima.id) } });
    expect(r.statusCode, r.body.slice(0, 300)).toBe(200);
    const id = r.json().result as string;

    const t = Date.now();
    const read = await app.inject({ method: "GET", url: `/api/state?files=${id}`, cookies: { sila_session: fatima.token } });
    expect(read.statusCode).toBe(200);
    expect(Date.now() - t).toBeLessThan(2000);
    const s = (read.json().state.shipments as { id: string; lines: unknown[] }[]).find((x) => x.id === id)!;
    expect(s.lines).toHaveLength(N);
  });

  it("takes the supplier's invoice of 3,000 lines", () => {
    const chen: Caller = { kind: "seat", userId: "00000000-0000-0000-0000-0000000000cc", sessionId: "test", ws: "trade", actor: { org: "ningbo", person: "p-chen" } };
    const inv = { number: "PI-ARC-3000", date: "2026-09-20", currency: "USD", incoterm: "CFR Shuwaikh", total: 35 * N, packages: N, netKg: 5 * N, grossKg: 6 * N, lines };
    expect(() => parseArgs("submitDocument", ["SF-26-0389", "INV", null, null, null, inv], chen)).not.toThrow();
    expect(() => parseArgs("submitDocument", ["SF-26-0389", "INV", null, null, null, { ...inv, lines: [...lines, ...lines] }], chen)).toThrow();
  });
});
