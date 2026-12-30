import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { readsPostJournal } from "@core/policy";
import { resetEnv } from "@core/env";
import type { Person } from "@core/types";
import { execute, type Caller } from "../src/core/execute";
import { projection } from "../src/core/projection";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { loadScenario } from "../src/core/fixtures";
import { freshDb } from "./db";

// A customs post's journal by role, held by the server (the owner's decision on audit 228 KGV-06): the post's whole
// journal to its head (the pre-arrival desk's head: every post's) and to an officer the head gave it to; any other
// officer reads their own entries alone. Held for every person at customs, before and after the head gives it.

let pool: Pool, close: () => Promise<void>;
const seat = (person: string): Caller => ({ kind: "seat", userId: "00000000-0000-0000-0000-000000000000", sessionId: "test", ws: "customs", actor: { org: "kgac", person } });

beforeAll(async () => {
  resetEnv();
  ({ pool, close } = await freshDb());
  installServerEnv();
  loadTariffFile(tariffPath());
  await loadScenario(pool, "demo");
});
afterAll(async () => { await close(); });

const people = async () => (await pool.query<{ data: Person }>("select data from people where org = 'kgac' and data->>'left' is null")).rows.map((r) => r.data);
const journalOf = async (p: Person) => (await projection(pool, { kind: "seat", ws: "customs", org: "kgac", person: p.id, post: p.post })).audit;
const holds = async () => {
  for (const p of await people()) {
    const seen = await journalOf(p);
    if (!readsPostJournal(p)) expect(seen.filter((e) => e.person !== p.id)).toEqual([]);
    else expect(seen.every((e) => e.ws === "customs" && (!p.post || e.post === p.post))).toBe(true);
  }
};

describe("a customs post's journal, by role", () => {
  it("every officer reads their own entries; the head, and an officer the head gave it to, the post's", async () => {
    await holds();
    // the head of Shuwaikh gives an officer there the journal: the officer reads the post's entries, the head's among them
    const head = (await people()).find((p) => p.id === "p-fahad")!, officer = (await people()).find((p) => p.id === "p-enezi")!;
    expect(readsPostJournal(officer)).toBe(false);
    await execute(pool, seat(head.id), "setAccess", [officer.id, { journal: true }], "pj1");
    const given = (await people()).find((p) => p.id === officer.id)!;
    expect(readsPostJournal(given)).toBe(true);
    expect((await journalOf(given)).some((e) => e.person === head.id)).toBe(true);
    await holds();
    // taken back: their own entries again
    await execute(pool, seat(head.id), "setAccess", [officer.id, { journal: false }], "pj2");
    await holds();
    // an officer gives nobody the journal
    await expect(execute(pool, seat(officer.id), "setAccess", ["p-noura", { journal: true }], "pj3")).rejects.toMatchObject({ refused: "not_admin" });
  });
});
