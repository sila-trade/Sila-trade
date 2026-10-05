import { outOfOrder } from "@core/procedure";
import type { State } from "@core/types";
import { loadConfig } from "../src/config";
import { connect } from "../src/db/client";
import { installServerEnv } from "../src/core/env";

// The record held to the procedure: every file in the database read back against the rules core's procedure
// (procedure.ts outOfOrder), listing any step on record before its time. A database written only through the
// commands has none; run it after a migration, an import or a test run. Exit code 1 when something is out of order.
//
//   npm run check-order

const config = loadConfig();
installServerEnv();
const { pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, 2);
try {
  const all = async <T>(table: string) => (await pool.query<{ data: T }>(`select data from ${table}`)).rows.map((r) => r.data);
  const shipments = await all<State["shipments"][number]>("shipments");
  const docs = Object.fromEntries((await all<State["docs"][string]>("docs")).map((d) => [d.id, d]));
  const orgs = Object.fromEntries((await all<State["orgs"][string]>("orgs")).map((o) => [o.id, o]));
  const found = outOfOrder({ shipments, docs, orgs });
  for (const x of found) console.log(`OUT OF ORDER ${x.shipment} ${x.code}: ${x.reason.en}`);
  console.log(`${shipments.length} files, ${Object.keys(docs).length} documents checked against the procedure: ${found.length ? `${found.length} out of order` : "nothing out of order"}`);
  process.exitCode = found.length ? 1 : 0;
} finally {
  await close();
}
