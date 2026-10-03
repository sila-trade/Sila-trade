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
