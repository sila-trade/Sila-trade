import type { Pool, PoolClient } from "pg";

// Plain parameterised SQL for the generic aggregate reads and writes (the typed Drizzle API is used elsewhere). One
// interface over a pool, a client in a transaction, and Neon's pg-compatible pool.

export type Q = { query: <R = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<{ rows: R[]; rowCount: number | null }> };

/** A version check failed, or a unique key was taken: the command re-runs on fresh data. */
export class Conflict extends Error {}

/** What a transaction does outside the database once it has committed (a Keycloak user deleted): never before, so a
 * rollback leaves nothing done elsewhere (audit CR4-011). */
const later = new WeakMap<object, (() => Promise<unknown>)[]>();
/** Run `fn` once `q`'s transaction commits; at once where `q` is no transaction. */
export async function afterCommit(q: Q, fn: () => Promise<unknown>): Promise<void> {
  const list = later.get(q as object);
  if (list) list.push(fn); else await fn().catch(() => undefined);
}

export async function tx<T>(pool: Pool, fn: (q: Q) => Promise<T>): Promise<T> {
  const client: PoolClient = await pool.connect();
  const queued: (() => Promise<unknown>)[] = [];
  later.set(client, queued);
  try {
    await client.query("BEGIN");
    const out = await fn(client as unknown as Q);
    await client.query("COMMIT");
    later.delete(client);
    for (const f of queued) await f().catch(() => undefined);
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    // (a duplicate, a serialization failure, or a deadlock between commands locking the same companies in turn: each is
    // sent again, execute.ts; the deadlock answered as a server error, audit R3-4-010)
    if (["23505", "40001", "40P01"].includes((e as { code?: string }).code ?? "")) throw new Conflict((e as Error).message);
    throw e;
  } finally {
    later.delete(client);
    client.release();
  }
}

/**
 * Reads that have to agree with each other, such as one viewer's state: one snapshot of the database, nothing written.
 * Separate reads could see a command half-way (a document attached to its file while the file read a moment earlier
 * still shows it missing).
 */
export async function snapshot<T>(pool: Pool, fn: (q: Q) => Promise<T>): Promise<T> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const out = await fn(client as unknown as Q);
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}
