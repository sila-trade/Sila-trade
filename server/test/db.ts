import { sql } from "drizzle-orm";
import { connect } from "../src/db/client";
import { migrate } from "../src/db/migrate";

/** A clean test database: every table dropped and the migrations applied again. */
export async function freshDb() {
  const conn = await connect(process.env.DATABASE_URL!, "pg", 5);
  const [{ name }] = (await conn.db.execute(sql`select current_database() as name`)).rows as { name: string }[];
  if (!/test/.test(name)) throw new Error(`refusing to wipe ${name}: tests run on a database named *test*`);
  await conn.db.execute(sql`drop schema if exists drizzle cascade`);
  await conn.db.execute(sql`drop schema public cascade`);
  await conn.db.execute(sql`create schema public`);
  await migrate(conn.db, "pg");
  return conn;
}

/** The latest code Sila e-mailed for a signature on a link (the outbox's account e-mail). */
export const lastSignCode = async (pool: import("pg").Pool) =>
  (await pool.query<{ payload: { data: { code: string } } }>("select payload from outbox where kind = 'account' and payload->>'template' = 'signCode' order by id desc limit 1")).rows[0]?.payload.data.code;

/** A request link's code as its addressee reads it in the e-mail Sila sent it: from the stored, sealed request. Its
 * sender's view never holds it (audit KSEC-06). The earliest made, as the state lists them; `open`: an open one only. */
export async function linkCode(pool: import("pg").Pool, shipment: string, to: string, open = false) {
  const { openRow } = await import("../src/core/sealed");
  const rows = (await pool.query<{ data: Record<string, unknown> }>("select data from requests")).rows
    .map((r) => openRow("requests", r.data) as { shipment?: string; to?: string; state?: string; token?: string; at?: string })
    .filter((d) => d.shipment === shipment && d.to === to && (!open || d.state === "open"))
    .sort((x, y) => String(x.at).localeCompare(String(y.at)));
  return rows[0]?.token;
}
