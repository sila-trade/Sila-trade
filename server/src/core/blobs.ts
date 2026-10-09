import { Readable } from "node:stream";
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

/** A file's bytes as a stream, one stored chunk at a time: a download never holds a whole file in memory. */
export function blobStream(pool: Pool, sha256: string): Readable {
  return Readable.from((async function* () {
    for (let seq = 0; ; seq++) {
      const r = await pool.query<{ bytes: Buffer }>("select bytes from blob_chunks where sha256 = $1 and seq = $2", [sha256, seq]);
      if (!r.rows[0]) return;
      yield r.rows[0].bytes;
    }
  })());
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

/**
 * Uploads nobody ever named, two days on: a file becomes a document only through a command that names it, so one no
 * document holds and no command named is gone (Sila's own PDFs and what partner platforms sent are not uploads).
 */
export async function sweepBlobs(pool: Pool) {
  await pool.query(`
    with gone as (
      select b.sha256 from blobs b
       where b.created_by ~ '^(user|link):' and b.created_at < now() - interval '2 days'
         and not exists (select 1 from docs d where d.blob = b.sha256 or d.data->'file'->>'sha256' = b.sha256)
         and not exists (select 1 from commands c where c.status <> 'refused' and c.args::text like '%' || b.sha256 || '%')
       limit 200),
    c as (delete from blob_chunks where sha256 in (select sha256 from gone)),
    u as (delete from blob_uploads where sha256 in (select sha256 from gone))
    delete from blobs where sha256 in (select sha256 from gone)`);
}
