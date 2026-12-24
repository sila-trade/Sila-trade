import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import { installServerEnv, loadTariffFile, tariffPath } from "../../src/core/env";
import { execute, type Caller } from "../../src/core/execute";
import { loadScenario } from "../../src/core/fixtures";
import { createSession } from "../../src/auth/sessions";
import { createApiKey } from "../../src/auth/apikeys";
import { freshDb } from "../db";
import { dbState } from "../state";

// Property 16, audit round 3, agent 6 (invariants.md I16-20): a person leaving takes with them what opened Sila for
// them: their session, their API keys, and the links they made for others. server/src/core/hooks.ts:129-130 ("A seat that
// ended: its invitation stops, the e-mails still waiting to reach it don't go, and its sign-in goes"); auth/
// account-deletion.ts; for a join link, actions.ts:6814-6820 (anyone at customs makes one for colleagues, a head decides)
// and policy.ts:1326 (its maker switches it off, or a head): a link standing for a person who no longer works there lets
// people keep asking to join through a colleague who has gone.

let pool: Pool, close: () => Promise<void>;
const seat = (ws: "trade" | "customs", org: string, person: string, userId = "00000000-0000-0000-0000-000000000000"): Caller => ({ kind: "seat", userId, sessionId: "t", ws, actor: { org, person } });
let k = 0;
const run = (c: Caller, name: string, args: unknown[]) => execute(pool, c, name as never, args, `r3-6-leave-${k++}`);
let user = "", link = "";

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
  // Yousef at the importer signs in, keeps a session and makes an API key for his company's system
  user = (await pool.query<{ id: string }>("insert into users (email, name, email_verified_at) values ('yousef@leaving.example', 'Yousef', now()) returning id")).rows[0].id;
  await pool.query("update people set user_id = $1 where id = 'p-yousef'", [user]);
  await createSession(pool, user, { mfaDone: true, person: "p-yousef" });
  await createApiKey(pool, { userId: user, person: "p-yousef", org: "gulf", name: "ERP", access: "read", days: 30 });
  // an officer at Shuwaikh makes a link for colleagues to ask to join
  await run(seat("customs", "kgac", "p-enezi"), "openJoinLink", [{ days: 7 }]);
  link = (await dbState(pool)).orgs.kgac.joins!.links.find((l) => l.by === "p-enezi" && !l.off)!.id;
});
afterAll(async () => { await close(); });

describe("I16-20: a colleague leaving", () => {
  it("removed by the company's admin: the session ends, the API key is revoked", async () => {
    await run(seat("trade", "gulf", "p-fatima"), "removeMember", ["p-yousef"]);
    const sessions = Number((await pool.query("select count(*) as n from sessions where user_id = $1", [user])).rows[0].n);
    const live = Number((await pool.query("select count(*) as n from api_keys where person = 'p-yousef' and revoked_at is null")).rows[0].n);
    expect({ sessions, live }).toEqual({ sessions: 0, live: 0 });
  });

  it("an officer removed by the head of the post: the link they made for colleagues stops", async () => {
    await run(seat("customs", "kgac", "p-fahad"), "removeMember", ["p-enezi"]);
    const l = (await dbState(pool)).orgs.kgac.joins!.links.find((x) => x.id === link)!;
    const asked = await run({ kind: "system", actor: { org: "sila", person: "" } }, "askToJoin", [link, { name: "Someone New", email: "someone@customs.gov.kw" }]).then(() => "taken", (e: { code?: string }) => e.code ?? "refused");
    expect({ off: !!l.off, taken: asked === "taken" }).toEqual({ off: true, taken: false });
  });
});
