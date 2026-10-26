import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { resetEnv } from "@core/env";
import type { Ws } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { projection } from "../src/core/projection";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";
import { dbState } from "./state";
import { deltaHolds, everyone } from "./delta";

// A company's address is its own to give: whoever added it can't redirect it, and a company on Sila sets its own
// contact e-mail. A brokerage an importer invited is that importer's contact, out of others' sight.

let pool: Pool, close: () => Promise<void>;
const seat = (ws: Ws, org: string, person: string): Caller =>
  ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws, actor: { org, person } });
let k = 0;
// (every step: each company's screen brought up to date from the files it changed is its screen read again; delta.ts)
const run = async (c: Caller, name: string, args: unknown[]) => deltaHolds(pool, await everyone(pool), () => execute(pool, c, name as never, args, `ce${k++}`));
const made = async (c: Caller, name: string, args: unknown[]) => (await run(c, name, args)).result as string;
const gulf = seat("trade", "gulf", "p-fatima"), kap = seat("trade", "kap", "p-kap");

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

describe("a company's contact e-mail", () => {
  it("a brokerage one importer invited is that importer's contact: other companies don't see it", async () => {
    const broker = await made(gulf, "inviteBroker", ["Private Clearing Co.", "ops@private-clearing.example"]);
    expect((await projection(pool, { kind: "seat", ws: "trade", org: "gulf", person: "p-fatima" })).orgs[broker]).toBeDefined();
    expect((await projection(pool, { kind: "seat", ws: "trade", org: "kap", person: "p-kap" })).orgs[broker]).toBeUndefined();
    expect((await projection(pool, { kind: "seat", ws: "broker", org: "mirqab", person: "p-khalid" })).orgs[broker]).toBeUndefined();
  });

  it("a company's address is its own: the importer that added it can't redirect it", async () => {
    const other = await made(gulf, "inviteOrg", ["Real Lamps Co.", "CN", "sales@real-lamps.example", "exporter"]);
    await made(gulf, "createShipment", [{ mode: "sea", country: "CN", post: "shuwaikh", exporter: other, currency: "USD", incoterm: "FOB Tianjin", codes: ["940330100000"], share: false, payment: "open" }]);
    await expect(run(gulf, "changeEmail", [other, "other@real-lamps.example"])).rejects.toMatchObject({ refused: "not_yours" });
    await expect(run(kap, "changeEmail", [other, "someone@else.example"])).rejects.toMatchObject({ refused: "not_yours" });
  });

  it("a company on Sila sets its own contact e-mail: any of its people, nobody else", async () => {
    await run(gulf, "setContact", ["trade@gulfhorizon.example"]);
    expect((await dbState(pool)).orgs.gulf.email).toBe("trade@gulfhorizon.example");
    await expect(run(gulf, "setContact", ["not-an-address"])).rejects.toMatchObject({ refused: "bad_email" });
    const st = await dbState(pool);
    const colleague = Object.values(st.people).find((p) => p.org === "gulf" && !p.admin && !p.left);
    if (colleague) {
      await run(seat("trade", "gulf", colleague.id), "setContact", ["desk@gulfhorizon.example"]);
      expect((await dbState(pool)).orgs.gulf.email).toBe("desk@gulfhorizon.example");
    }
    // someone of another company has no seat at this one to set it from
    const outsider = Object.values(st.people).find((p) => p.org !== "gulf" && !p.left);
    if (outsider) await expect(run(seat("trade", "gulf", outsider.id), "setContact", ["x@gulf.example"])).rejects.toThrow();
  });
});
