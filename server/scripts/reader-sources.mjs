import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

// The files whose words decide what Sila's reader reads (src/reader): their fingerprint is the reader's version, so a
// change to the rules is a new reader, its readings made and measured afresh (run S1: a file read before C24's and
// C27's rule changes kept its old reading, the version kept by hand and not raised). The build writes it into the
// bundle (build.mjs); read from the sources, the reader takes it from the files (reader.ts).
export const READER_SOURCES = ["src/reader/rules.ts", "src/reader/fields.ts", "src/reader/text.ts", "src/reader/engine.ts", "src/reader/ocr.ts"];

/** The fingerprint of the reader's sources under the server's root. */
export function readerSourcesHash(root) {
  const h = createHash("sha256");
  for (const f of READER_SOURCES) h.update(f).update("\0").update(fs.readFileSync(path.join(root, f))).update("\0");
  return h.digest("hex");
}
