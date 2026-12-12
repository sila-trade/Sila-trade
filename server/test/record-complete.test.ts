import { beforeAll, describe, expect, it } from "vitest";
import { docNamed } from "@core/catalog";
import { resetEnv, setEnv } from "@core/env";
import { seed } from "@core/seed";
import { currentDocs } from "@core/view";
import { installServerEnv, loadTariffFile, tariffPath } from "../src/core/env";
import { recordPdf } from "../src/pdf/record";
import { pdfText } from "../src/reader/text";

// A file's record holds what its screen holds (audit 4 FD-05: it named none of the file's checks): over every file of
// the demo, every check and every current document is in its record.
const NOW = "2026-12-04T08:00:00.000Z";
const flat = (x: string) => x.replace(/\s+/g, " ").trim();

describe("the file record holds the file's checks and documents", () => {
  beforeAll(() => { installServerEnv(); loadTariffFile(tariffPath()); });
  it("every check and every current document of every file", async () => {
    resetEnv(); installServerEnv(); setEnv({ fabricate: false, now: () => Date.parse(NOW) });
    const st = seed(NOW), missing: string[] = [];
    for (const s of st.shipments) {
      const text = flat((await pdfText(Buffer.from((await recordPdf(st, s, s.importer, new Date(NOW))).bytes)))!.text);
      for (const c of s.checks) if (!text.includes(flat(c.label.en))) missing.push(`${s.id}: check ${c.label.en}`);
      for (const id of currentDocs(st, s)) { const d = st.docs[id]; if (d && !text.includes(flat(docNamed(s, d).en))) missing.push(`${s.id}: document ${docNamed(s, d).en}`); }
    }
    expect(missing).toEqual([]);
    expect(st.shipments.reduce((n, s) => n + s.checks.length, 0)).toBeGreaterThan(0);
  }, 120_000);
});
