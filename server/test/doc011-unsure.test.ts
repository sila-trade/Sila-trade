import { describe, expect, it } from "vitest";
import { autofillMarks, linesCurrency } from "@core/entry-rules";
import { withReading } from "@core/form-reading";
import { DOC } from "@core/catalog";
import { docFields, type Row } from "@core/doc-fields";
import type { Entered } from "@core/actions";
import type { DocType } from "@core/types";

// DOC-011 (the owner, 8 December): what Sila isn't sure it read is never put in a box; the box is left empty and
// flagged for the sender, and nothing else is flagged. Runs C1 and C2, 14 December: a producer filled and flagged unsure
// at once (N25), and a currency left empty while the lines' total beside it read "USD 48,000" (N1).

const TYPES = Object.keys(DOC) as DocType[];
/** A value the reader could give a row, by its widget. */
const sample = (r: Row): unknown => ({ number: 7, date: "2026-11-02", currency: "EUR", check: true, country: "CN", incoterm: "FOB", list: ["INV"] } as Record<string, unknown>)[r.widget] ?? "Printed value";
const empty = (v: unknown) => v === undefined || v === "" || v === 0 || (Array.isArray(v) && !v.length);
const at = (e: Entered, key: string) => key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], e);

describe("a reading is either put in, or left out and flagged; never both", () => {
  it("every document type, every field the reader fills: unsure, its box empty and flagged; sure, filled and never flagged", () => {
    let n = 0;
    for (const type of TYPES) for (const r of docFields(type).filter((x) => x.read && !x.key.startsWith("lines."))) {
      const read = r.widget === "consignee" ? { consigneeName: "Someone Else Trading" } : { [r.read!]: sample(r) };
      for (const sure of [true, false]) {
        const out = withReading({}, { mode: "prefill", type, entered: read as Entered, doubt: sure ? [] : [r.read!] }, [{ id: "org-x", name: "Known Party" }])!;
        const marks = autofillMarks({}, out.entered, out.unsure), where = `${type} ${r.key} (${sure ? "sure" : "unsure"})`;
        for (const k of marks.doubt) expect(marks.filled, `${where}: ${k} flagged and filled`).not.toContain(k);
        for (const k of marks.doubt) expect(empty(at(out.entered, k)), `${where}: ${k} flagged, not empty`).toBe(true);
        if (sure) expect(marks.doubt, `${where}: flagged though sure`).toEqual([]);
        else expect(marks.doubt, `${where}: unsure, not flagged`).toContain(r.key);
        n++;
      }
    }
    expect(n).toBeGreaterThan(100);
  });

  it("a name read surely that is no company on the file lands as printed, unflagged (N25)", () => {
    for (const type of TYPES.filter((t) => docFields(t).some((r) => r.read === "producerName"))) {
      const out = withReading({}, { mode: "prefill", type, entered: { producerName: "Delta Biscuit Industries S.A.E." } as Entered }, [{ id: "org-sup", name: "Jebel Ali Distribution" }])!;
      expect(out.entered.producerName, type).toBe("Delta Biscuit Industries S.A.E.");
      expect(out.unsure, type).toEqual([]);
    }
  });
});

describe("the goods lines' total is in the currency the document states, none while its box is empty (N1)", () => {
  it("every document type with goods lines and a currency box", () => {
    const withCurrency = TYPES.filter((t) => docFields(t).some((r) => r.key === "currency"));
    expect(withCurrency.length).toBeGreaterThan(0);
    for (const type of withCurrency) {
      const keys = docFields(type).map((r) => r.key);
      // (left empty because Sila wasn't sure: the reading taken off, as withReading does)
      const out = withReading({ currency: "" }, { mode: "prefill", type, entered: { currency: "USD" } as Entered, doubt: ["currency"] }, [])!;
      expect(linesCurrency(keys, out.entered, "USD"), type).toBe("");
      expect(linesCurrency(keys, {}, "USD"), type).toBe("");
      expect(linesCurrency(keys, { currency: "eur" } as Entered, "USD"), type).toBe("EUR");
    }
  });
});

describe("a value read unsure that the sender already stated is theirs (run C5, 14 December)", () => {
  it("a corrected copy keeps the date and issuer the first copy stated when the reading matches them; a different one is still left out", () => {
    const start = { number: "AWF-1", date: "2027-01-08", issuingBody: "Al-Wafra Logistics", masterNo: "229-44130211" } as Entered;
    const out = withReading(start, { mode: "prefill", type: "AWB", entered: { date: "2027-01-08", issuingBody: "AL-WAFRA LOGISTICS", masterNo: "229-44130214" } as Entered, doubt: ["date", "issuingBody", "masterNo"] }, [])!;
    expect(out.entered.date).toBe("2027-01-08");
    expect(out.entered.issuingBody).toBe("AL-WAFRA LOGISTICS");
    expect(out.unsure).not.toContain("date");
    expect(out.unsure).not.toContain("issuingBody");
    // (read unsure and different from what was stated: left empty and flagged, never the old value kept)
    expect(out.entered.masterNo).toBe("");
    expect(out.unsure).toContain("masterNo");
  });
});

describe("what a certificate covers lands on its form (run C6, 14 December)", () => {
  it("a health certificate's packages and batches, read surely, fill their fields; its weight read unsure is left empty and flagged", () => {
    const out = withReading({}, { mode: "prefill", type: "HEALTH", entered: { number: "SFDA-1", covers: { packages: 600, netKg: 6000, batches: ["NJ-CB-261220"] } } as Entered, doubt: ["covers.netKg"] }, [])!;
    expect(out.entered.covers?.packages).toBe(600);
    expect(out.entered.covers?.batches).toEqual(["NJ-CB-261220"]);
    expect(out.entered.covers?.netKg).toBeUndefined();
    expect(out.unsure).toContain("covers.netKg");
  });
});
