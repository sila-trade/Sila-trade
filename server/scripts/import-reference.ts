import { createHash } from "node:crypto";
import fs from "node:fs";
import { connect } from "../src/db/client";
import { tariffPath } from "../src/core/env";
import type { TariffData } from "@core/tariff";

// Import Kuwait's tariff into the reference tables as a new version, and make it the active one. The same file the
// rules read (web/public/data/kw-tariff.json); importing the same file twice changes nothing.
const file = tariffPath(process.env.TARIFF_FILE);
const raw = fs.readFileSync(file);
const checksum = createHash("sha256").update(raw).digest("hex");
const d = JSON.parse(raw.toString("utf8")) as TariffData;
const { pool, close } = await connect(process.env.DATABASE_URL!, (process.env.DB_DRIVER ?? "pg") as "pg" | "neon", 2);
const client = await pool.connect();
try {
  await client.query("BEGIN");
  const seen = await client.query<{ id: number }>("select id from ref_tariff_versions where checksum = $1", [checksum]);
  let id = seen.rows[0]?.id;
  if (!id) {
    const { source, lines, ...meta } = d;
    const v = await client.query<{ id: number }>("insert into ref_tariff_versions (checksum, source, meta, lines) values ($1, $2, $3, $4) returning id", [checksum, source, meta, lines.length]);
    id = v.rows[0].id;
    for (let i = 0; i < lines.length; i += 1000) {
      const batch = lines.slice(i, i + 1000);
      const values: unknown[] = [];
      const rows = batch.map((l, j) => {
        values.push(id, l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8]);
        const o = j * 10;
        return `($${o + 1}, $${o + 2}, $${o + 3}, $${o + 4}, $${o + 5}, $${o + 6}, $${o + 7}, $${o + 8}, $${o + 9}, $${o + 10})`;
      });
      await client.query(`insert into ref_tariff_lines (version, code, en, ar, rate, unit, agencies, prohibited, note, decree) values ${rows.join(", ")}`, values);
    }
  }
  await client.query("update ref_tariff_versions set active = (id = $1)", [id]);
  await client.query("COMMIT");
  console.log(`tariff version ${id} active: ${d.lines.length} lines (${checksum.slice(0, 12)})`);
} catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); await close(); }
