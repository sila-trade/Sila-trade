import fs from "node:fs";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { resetEnv } from "@core/env";
import { buildApp } from "../../../src/app";
import { createSession, sessionCookie } from "../../../src/auth/sessions";
import { installServerEnv, loadTariffFile, tariffPath } from "../../../src/core/env";
import { loadScenario } from "../../../src/core/fixtures";
import { loadConfig } from "../../../src/config";
import { freshDb } from "../../db";

// PS-04: a seat at Sila without the permission a page needs, opening it by its address, is shown the raw code
// "no_permission" (Platform health, Autofill; in English on the Arabic page too) or told the page "couldn't be loaded,
// try again" (Suggestions, Desks), as if Sila could not be reached. The server refuses with a bare code
// (http/staff.ts:16) and those pages print e.message or a network failure line.
// Fails on fbaa3707: /api/ops answers {"error":"no_permission","message":"no_permission"} with no reason in words, and
// platform.tsx and admin/reviews put e.message on the screen.

const web = path.resolve(import.meta.dirname, "../../../../web/src");
let pool: Pool, close: () => Promise<void>, app: FastifyInstance;
beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  app = await buildApp({ ...loadConfig(), LOG_LEVEL: "silent" }, pool);
});
afterAll(async () => { await app.close(); await close(); });

describe("PS-04 a Sila page opened without its permission", () => {
  it("the server's refusal carries its reason in both languages, as preview_read_only does", async () => {
    const user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('ps-04@example.com', 'x', now()) returning id")).rows[0].id;
    await pool.query("update people set user_id = $1 where id = 'p-omar'", [user]);
    const cookie = `${sessionCookie()}=${(await createSession(pool, user, { mfaDone: true, person: "p-omar" })).token}`;
    for (const url of ["/api/ops", "/api/admin/suggestions", "/api/reader/stats", "/api/preview/desks"]) {
      const r = await app.inject({ method: "GET", url, headers: { cookie } });
      expect(r.statusCode, url).toBe(403);
      const body = r.json();
      expect(body.reason?.en, url).toBeTruthy();
      expect(body.reason?.ar, url).toBeTruthy();
    }
  });
  it("the pages never print the bare code", () => {
    expect(fs.readFileSync(path.join(web, "components/sila/platform.tsx"), "utf8")).not.toMatch(/setProblem\(e\.message\)/);
    expect(fs.readFileSync(path.join(web, "app/admin/reviews/page.tsx"), "utf8")).not.toMatch(/setProblem\(e\.message\)/);
  });
});
