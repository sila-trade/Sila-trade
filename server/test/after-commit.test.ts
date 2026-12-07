import type { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { afterCommit, tx } from "../src/db/q";
import { freshDb } from "./db";

// What a transaction does outside the database (a Keycloak user deleted when a person's last seat ends) runs once it has
// committed, never before: a rollback leaves nothing done elsewhere (audit CR4-011).

let pool: Pool, close: () => Promise<void>;
beforeAll(async () => { ({ pool, close } = await freshDb()); });
afterAll(async () => { await close(); });

describe("after a transaction commits", () => {
  it("runs what was queued, and nothing when the transaction rolls back", async () => {
    const done: string[] = [];
    await tx(pool, async (q) => { await afterCommit(q, async () => { done.push("committed"); }); expect(done).toEqual([]); });
    expect(done).toEqual(["committed"]);
    await expect(tx(pool, async (q) => { await afterCommit(q, async () => { done.push("rolled back"); }); throw new Error("fails after the hook"); })).rejects.toThrow(/fails after the hook/);
    expect(done).toEqual(["committed"]);
    // outside a transaction it runs at once
    await afterCommit(pool as never, async () => { done.push("at once"); });
    expect(done).toEqual(["committed", "at once"]);
  });
});
