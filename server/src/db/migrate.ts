import { migrate as migratePg } from "drizzle-orm/node-postgres/migrator";
import { migrate as migrateNeon } from "drizzle-orm/neon-serverless/migrator";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import type { Db } from "./client";

/** The SQL migrations in drizzle/: next to the source in development, next to the bundle in production. */
export function migrationsFolder() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  for (const dir of [path.resolve(here, "../../drizzle"), path.resolve(here, "drizzle"), path.resolve(here, "../drizzle")]) if (fs.existsSync(path.join(dir, "meta/_journal.json"))) return dir;
  throw new Error("migrations folder not found");
}

/** The migrations the folder's journal lists, each with the time it was made (drizzle's created_at for it). */
export const journalOf = (dir: string): { when: number; tag: string }[] =>
  (JSON.parse(fs.readFileSync(path.join(dir, "meta/_journal.json"), "utf8")) as { entries: { when: number; tag: string }[] }).entries;

/** One instance migrates at a time, across every instance on the database (the ledger's locks are 7_317_001 to 003). */
export const MIGRATE_LOCK = 7_317_004;

/**
 * Apply every migration not applied yet. A lock in Postgres keeps two instances from racing: the migrator takes none of
 * its own, so two starting at once both applied the first missing migration and the second stopped on it (final audit
 * round 2, FB-114). The lock is held on a connection of its own for the whole run; the next instance then finds nothing
 * left to apply.
 */
export async function migrate(db: Db, driver: "pg" | "neon") {
  const migrationsFolderPath = migrationsFolder();
  // (a pool of its own for the lock, beside the caller's, whatever its size: a pool of one would wait on itself)
  type Pool = { options: object; connect: () => Promise<{ query: (q: string, p?: unknown[]) => Promise<unknown>; release: () => void }>; end: () => Promise<void> };
  const pool = (db as unknown as { $client: Pool }).$client;
  const held = new (pool.constructor as new (o: object) => Pool)({ ...pool.options, max: 1 });
  try {
    const lock = await held.connect();
    try {
      await lock.query("select pg_advisory_lock($1)", [MIGRATE_LOCK]);
      if (driver === "neon") await migrateNeon(db as never, { migrationsFolder: migrationsFolderPath });
      else await migratePg(db, { migrationsFolder: migrationsFolderPath });
      // (and every migration of the journal is in: the migrator applies only those newer than the last applied, so one
      // older than it, merged late, is skipped without a word; the server refuses to start then. Audit 228 KAR-01)
      const applied = new Set(((await lock.query("select created_at from drizzle.__drizzle_migrations")) as { rows: { created_at: string | number }[] }).rows.map((r) => Number(r.created_at)));
      const missing = journalOf(migrationsFolderPath).filter((e) => !applied.has(e.when)).map((e) => e.tag);
      if (missing.length) throw new Error(`migrations skipped, older than the last applied: ${missing.join(", ")}. Apply them by hand, then start again`);
    } finally {
      await lock.query("select pg_advisory_unlock($1)", [MIGRATE_LOCK]).catch(() => undefined);
      lock.release();
    }
  } finally { await held.end().catch(() => undefined); }
}
