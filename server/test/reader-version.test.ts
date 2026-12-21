import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { READER_SOURCES, readerSourcesHash } from "../scripts/reader-sources.mjs";
import { READER_VERSION } from "../src/reader/reader";

// The reader's version is its sources' fingerprint (reader-sources.mjs), never a number kept by hand: a change to a rule
// is a new reader, so a file read before it is read again (run S1: a GCC certificate's form, read by a rule added after
// the file was first read, not read at all).
describe("the reader's version", () => {
  it("follows every change to the reader's sources", () => {
    const root = path.resolve(__dirname, ".."), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "reader-"));
    for (const f of READER_SOURCES) { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(tmp, f)); }
    const before = readerSourcesHash(tmp);
    expect(before).toBe(readerSourcesHash(root));
    for (const f of READER_SOURCES) {
      fs.appendFileSync(path.join(tmp, f), "\n// a changed rule\n");
      const after = readerSourcesHash(tmp);
      expect(after, f).not.toBe(before);
      fs.copyFileSync(path.join(root, f), path.join(tmp, f));
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    expect(READER_VERSION).toMatch(/^[0-9a-f]{10}$/);
  });
});
