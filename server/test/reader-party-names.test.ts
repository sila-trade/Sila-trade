import { describe, expect, it } from "vitest";
import { namedParties, withReading } from "@core/form-reading";
import { seed } from "@core/seed";

// A document's consignee, or a certificate's producer, as the reader read it is matched to the company on the file by
// its name in either of its languages (form-reading.ts withReading): an Arabic name lost every letter before, and the
// importer's own bill landed as made out to someone else (audit r2 FH-102). Held over every company of the seed, each
// name it has, alone, with the other in brackets, and to the order of it.

const st = seed("2026-11-05T08:00:00.000Z");
const orgs = Object.values(st.orgs).filter((o) => o.name.en.trim() && o.name.ar.trim());
const all = namedParties(st.orgs, orgs.map((o) => o.id));
const read = (type: "CMR" | "COO", printed: { consigneeName?: string; producerName?: string }) =>
  withReading({} as never, { mode: "prefill", type, entered: { number: "X", ...printed } as never, doubt: [] }, all, undefined)!.entered as { consignee?: string; producer?: string };
const spellings = (o: (typeof orgs)[number]) => [o.name.en, o.name.ar, `${o.name.ar} (${o.name.en})`, `To the order of ${o.name.en}`, `لأمر ${o.name.ar}`];
// (a company whose name is inside another's is the other's too: the match is by the name the document prints)
const unique = (o: (typeof orgs)[number]) => !orgs.some((x) => x.id !== o.id && [x.name.en, x.name.ar].some((n) => [o.name.en, o.name.ar].some((m) => n.toLowerCase().includes(m.toLowerCase()) || m.toLowerCase().includes(n.toLowerCase()))));

describe("a party named on a document, in English or Arabic, is that party", () => {
  it("every company of the seed, as the consignee of a consignment note", () => {
    const wrong = orgs.filter(unique).flatMap((o) => spellings(o).filter((p) => read("CMR", { consigneeName: p }).consignee !== o.id).map((p) => `${o.id}: ${p}`));
    expect(wrong).toEqual([]);
  });
  it("every company of the seed, as the producer on a certificate of origin", () => {
    const wrong = orgs.filter(unique).flatMap((o) => [o.name.en, o.name.ar].filter((p) => read("COO", { producerName: p }).producer !== o.id).map((p) => `${o.id}: ${p}`));
    expect(wrong).toEqual([]);
  });
  it("a name no company has is kept as printed, matched to none", () => {
    expect(read("CMR", { consigneeName: "شركة غير مسجلة للتجارة العامة" })).toMatchObject({ consignee: "" });
    expect(read("CMR", { consigneeName: "Unlisted General Trading Est." })).toMatchObject({ consignee: "" });
  });
});
