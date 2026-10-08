import type { Pool } from "pg";

// Files in Postgres: a row per file by its SHA-256, the bytes in chunks. Uploads go in through /api/blobs; Sila's own
// files (the PDFs it makes) through here.

const CHUNK = 512 * 1024;

/** A file's bytes and type, or null when Sila doesn't hold it. */
export async function readBlob(pool: Pool, sha256: string): Promise<{ bytes: Buffer; mime: string } | null> {
  const meta = await pool.query<{ mime: string }>("select mime from blobs where sha256 = $1", [sha256]);
  if (!meta.rows[0]) return null;
  const chunks = await pool.query<{ bytes: Buffer }>("select bytes from blob_chunks where sha256 = $1 order by seq", [sha256]);
  return { bytes: Buffer.concat(chunks.rows.map((r) => r.bytes)), mime: meta.rows[0].mime };
}

/** Keep a file Sila made; the same bytes again are kept once. */
export async function storeBlob(pool: Pool, sha256: string, bytes: Buffer, mime: string, by: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const ins = await client.query("insert into blobs (sha256, size, mime, created_by) values ($1, $2, $3, $4) on conflict (sha256) do nothing", [sha256, bytes.length, mime, by]);
    if (ins.rowCount) for (let i = 0, seq = 0; i < bytes.length; i += CHUNK, seq++) await client.query("insert into blob_chunks (sha256, seq, bytes) values ($1, $2, $3)", [sha256, seq, bytes.subarray(i, i + CHUNK)]);
    await client.query("insert into blob_uploads (sha256, by) values ($1, $2) on conflict do nothing", [sha256, by]);
    await client.query("COMMIT");
  } catch (e) { await client.query("ROLLBACK").catch(() => {}); throw e; } finally { client.release(); }
}
