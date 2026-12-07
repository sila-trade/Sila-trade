import { createHash } from "node:crypto";
import { loadConfig } from "../src/config";
import { readBlob, useFilesKey } from "../src/core/blobs";
import { useRowSecret } from "../src/core/sealed";
import { connect } from "../src/db/client";
import { keysHold, keysMessage } from "../src/ops/keys";

// The restore drill's proof that a restored database is usable, not only that it has its rows (audit ARC-01): with the
// keys this environment holds, the documents and request links open, and a few documents read back whole, their bytes
// matching their fingerprints. Run it against the restored database before pointing the app at it, and after a move.
//
//   npm run check-keys            exit code 0: everything checked opens; 1: something doesn't (said in plain words)

const config = loadConfig();
useFilesKey(config);
useRowSecret(config.APP_SECRET, config.APP_SECRET_PREVIOUS);
const { pool, close } = await connect(config.DATABASE_URL, config.DB_DRIVER, 2);
let ok = true;
try {
  const k = await keysHold(pool);
  console.log(`documents: ${k.files.sample - k.files.lost} of ${k.files.sample} checked open`);
  console.log(`request links: ${k.links.sample - k.links.lost} of ${k.links.sample} checked open${k.links.previousOnly ? ` (${k.links.previousOnly} still under APP_SECRET_PREVIOUS)` : ""}`);
  console.log(`year keys: ${k.years.sample - k.years.lost} of ${k.years.sample} open${k.years.previousOnly ? ` (${k.years.previousOnly} still under APP_SECRET_PREVIOUS)` : ""}`);
  if (k.files.lost || k.links.lost || k.years.lost) { ok = false; console.log(keysMessage(k)); }
  // a few whole documents read back, each matching the fingerprint it is kept under
  const sample = (await pool.query<{ sha256: string }>("select sha256 from blobs order by random() limit 5")).rows;
  for (const { sha256 } of sample) {
    let line: string;
    try {
      const b = await readBlob(pool, sha256);
      const same = !!b && createHash("sha256").update(b.bytes).digest("hex") === sha256;
      if (!same) ok = false;
      line = same ? `read whole, ${b!.bytes.length} bytes, fingerprint matches` : "read, but its fingerprint does not match";
    } catch (e) { ok = false; line = `does not open (${(e as Error).message})`; }
    console.log(`document ${sha256.slice(0, 12)}: ${line}`);
  }
} finally { await close(); }
console.log(ok ? "keys check: everything checked opens" : "keys check: FAILED");
process.exit(ok ? 0 : 1);
