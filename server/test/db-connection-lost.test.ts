import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Pool } from "pg";
import { connect } from "../src/db/client";

// A connection lost while a request is using it fails that request only: the server stays up and the pool serves the
// next query (audit DAT-02: before, pg raised the error as unhandled and the process exited).

describe("a database connection lost mid-query", () => {
  let pool: Pool, close: () => Promise<void>, killer: Pool, closeKiller: () => Promise<void>;
  beforeAll(async () => {
    ({ pool, close } = await connect(process.env.DATABASE_URL!, "pg", 3));
    ({ pool: killer, close: closeKiller } = await connect(process.env.DATABASE_URL!, "pg", 1));
  });
  afterAll(async () => { await close(); await closeKiller(); });

  const uncaught: unknown[] = [];
  const catchAll = (e: unknown) => uncaught.push(e);

  it("fails the query in flight, and the server and the pool go on", async () => {
    process.on("uncaughtException", catchAll);
    try {
      const client = await pool.connect();
      const pid = (client as unknown as { processID: number }).processID;
      const running = client.query("select pg_sleep(20)").then(() => "finished", (e: Error) => e.message);
      await new Promise((r) => setTimeout(r, 300));
      await killer.query("select pg_terminate_backend($1)", [pid]);
      expect(await running).toMatch(/terminat|connection/i);
      // (the request still holds the connection when the socket closes, as the app's handlers do while they clean up)
      await new Promise((r) => setTimeout(r, 300));
      client.release();
      expect(uncaught).toEqual([]);
      expect((await pool.query<{ one: number }>("select 1 as one")).rows[0].one).toBe(1);
    } finally { process.off("uncaughtException", catchAll); }
  });

  it("the same inside a transaction", async () => {
    process.on("uncaughtException", catchAll);
    try {
      const client = await pool.connect();
      await client.query("begin isolation level repeatable read");
      const pid = (client as unknown as { processID: number }).processID;
      const running = client.query("select pg_sleep(20)").then(() => "finished", (e: Error) => e.message);
      await new Promise((r) => setTimeout(r, 300));
      await killer.query("select pg_terminate_backend($1)", [pid]);
      expect(await running).toMatch(/terminat|connection/i);
      // (the request still holds the connection when the socket closes, as the app's handlers do while they clean up)
      await new Promise((r) => setTimeout(r, 300));
      client.release();
      expect(uncaught).toEqual([]);
      expect((await pool.query<{ one: number }>("select 1 as one")).rows[0].one).toBe(1);
    } finally { process.off("uncaughtException", catchAll); }
  });
});
