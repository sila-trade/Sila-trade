import type { Pool } from "pg";
import { execute, systemCaller } from "../core/execute";
import { DECLARED } from "../core/rows";
import { queuePages } from "./pages";

// A company's papers are its account's: an importer and a brokerage give them when they register, and a shipment
// never carries them (catalog: papersFor). Files opened while the papers were a shipment's documents lose them on
// start, while they are still being prepared.

const SYSTEM = systemCaller();

/** Files still being prepared that list company papers as shipment documents: they come off (papersToAccounts). */
export async function movePapersToAccounts(pool: Pool): Promise<number> {
  const waiting = await pool.query(`select 1 from shipments where decl_state not in ${DECLARED} and not cancelled and data->'checklist' @> '[{"fromPapers": true}]' limit 1`);
  if (!waiting.rowCount) return 0;
  const out = await execute(pool, SYSTEM, "papersToAccounts", [], `papers-to-accounts:${new Date().toISOString()}`);
  return Number(out.result ?? 0);
}

/**
 * Every live file's checks as the rules read now (recheckFiles), once per release of Sila (its commit where the host names
 * it, else once a day): queued, a page at a time after the server listens (ops/pages.ts; audit t8-02: in one command
 * before it listened, a minute and a gigabyte at two thousand files, and on every start).
 */
export async function recheckOpenFiles(pool: Pool, release = process.env.RENDER_GIT_COMMIT ?? `day:${new Date().toISOString().slice(0, 10)}`): Promise<void> {
  await queuePages(pool, { command: "recheckFiles", args: [], where: "unreleased", key: `recheck-files:${release}` });
}

/** Kuwait's tariff in a new version: the files not yet declared take it (retariffFiles), once per version, a page at a time. */
export async function retariffOpenFiles(pool: Pool, version: number): Promise<void> {
  await queuePages(pool, { command: "retariffFiles", args: [], where: "undeclared", key: `retariff-files:${version}` });
}
