import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { autofillMarks, changedFields, entryOut, withoutFields } from "@core/entry-rules";
import { withReading } from "@core/form-reading";
import { DOC } from "@core/catalog";
import { blankFields, docFields, stillNeeded } from "@core/doc-fields";
import type { DocType } from "@core/types";
import type { Entered } from "@core/actions";

// A form's fields are named one way everywhere: the reader's marks (`covers.batches`), the form's own fields (entry.tsx
// Check, `data-field`), what Autofill filled and what the sender changed. Autofill counts and tints the fields the form
// shows by that name; a coverage or report field named another way went uncounted, untinted, and kept its "not sure" mark
// after the sender corrected it ("Sila filled 3 fields" over four, manual run 5, M64).

describe("a form's field names", () => {
  it("what Autofill filled on a certificate names each field it covers", () => {
    const before = { number: "", covers: { packages: 12 } }, after = { number: "LCL-COA-26-4417", covers: { packages: 12, batches: ["RS35-2610-A", "LQ06-2610-B"] } };
    expect(changedFields(before, after).sort()).toEqual(["covers.batches", "number"]);
    expect(changedFields({ ter: { number: "", tested: "" } }, { ter: { number: "TER-1", tested: "" } })).toEqual(["ter.number"]);
    expect(changedFields({ lines: [{ desc: { en: "a", ar: "a" }, batch: "" }] } as never, { lines: [{ desc: { en: "a", ar: "a" }, batch: "B1" }] } as never)).toEqual(["lines.0.batch"]);
  });

  it("a value read with low confidence where the form shows no mark is dropped by the same name", () => {
    expect(withoutFields({ covers: { batches: ["X"], packages: 3 }, ter: { number: "T", tested: "2026-01-01" } }, ["covers.batches", "ter.number"]))
      .toEqual({ covers: { packages: 3 }, ter: { tested: "2026-01-01" } });
  });

  it("every field the form shows names its key with its marks, the batch, dates and model of a goods line too", () => {
    const src = readFileSync(new URL("../../web/src/components/sila/entry.tsx", import.meta.url), "utf8");
    for (const f of ["batch", "produced", "expires", "model"]) expect(src).toContain(`<Check k={\`lines.\${i}.${f}\`}`);
    // (each of a type's own fields is drawn from its row in the table, its marks under the row's key: doc-fields.ts)
    expect(src).toContain("<Check k={r.key} />");
    const keys = new Set((Object.keys(DOC) as DocType[]).flatMap((t) => docFields(t).map((r) => r.key)));
    for (const k of ["covers.batches", "covers.packages", "covers.netKg", "ter.number", "ter.tested"]) expect(keys).toContain(k);
  });

  it("a corrected version marks to check only what Sila changed, not what its sender confirmed before (M66)", () => {
    const before = { number: "MLC-INV-26-0117", payBank: "BNP Paribas, Lyon Bellecour", payBic: "BNPAFRPPLYO", producerName: "" };
    const after = { ...before, producerName: "Maison Lumière Cosmétiques SAS" };
    expect(autofillMarks(before, after, [])).toEqual({ filled: ["producerName"], doubt: [] });
    // (a first upload: every field read is Sila's, and each it isn't sure of is marked, never tinted as filled)
    expect(autofillMarks({}, before, ["payBank"])).toEqual({ filled: ["number", "payBic", "producerName"], doubt: ["payBank"] });
  });

  it("the maker lands as the type's form asks it: an invoice's as printed, a certificate of origin's as the company on the file (M67)", () => {
    const parties = [{ id: "org-sup", name: "Maison Lumière Cosmétiques SAS" }];
    const read = (type: "INV" | "COO") => withReading({}, { mode: "prefill", type, entered: { producerName: "Maison Lumière Cosmétiques SAS" } }, parties)!;
    expect(read("INV").entered).toMatchObject({ producerName: "Maison Lumière Cosmétiques SAS" });
    expect(read("INV").entered.producer).toBeUndefined();
    expect(read("COO").entered).toMatchObject({ producer: "org-sup" });
  });
});

// manual run 8, M124: a corrected bill read again gave "Shekou, China" over the form's "Shekou Port" and kept its
// CNSHK, so the place showed as changed and its list name was lost; a place read anew is matched to the list again
describe("a place read anew over a corrected version's form", () => {
  it("sheds the code the form held for the place before it; a place read as it was keeps it", () => {
    const start = { pol: "Shekou Port", polCode: "CNSHK", pod: "Nuwaiseeb border" };
    const r = withReading(start, { mode: "prefill", type: "FBL", entered: { pol: "Shekou, China", pod: "Salmi border" } }, [])!;
    expect(r.entered.pol).toBe("Shekou, China");
    expect(r.entered.polCode).toBeUndefined();
    const same = withReading(start, { mode: "prefill", type: "FBL", entered: { pol: "Shekou Port" } }, [])!;
    expect(same.entered.polCode).toBe("CNSHK");
  });
});

// manual run 29: a packing list's "1 of 2" was read as its total of 1 package and kept over its two lines of one package
// each; its form shows no totals, so the sender couldn't see or correct it, and the proforma's 2 packages read as a mismatch
describe("a packing list read onto its form", () => {
  const lines = [{ desc: { en: "Dark chocolate bars", ar: "" }, hs: "", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 12, grossKg: 14, packages: 1, origin: "" },
    { desc: { en: "Milk chocolate pralines", ar: "" }, hs: "", qty: 0, unit: "pcs", unitPrice: 0, value: 0, netKg: 10, grossKg: 12, packages: 1, origin: "" }];
  it("keeps no total read apart from its lines: their sum is the list's", () => {
    const r = withReading({}, { mode: "prefill", type: "PL", entered: { number: "VD-PL-26-0144", packages: 1, grossKg: 26, netKg: 22, lines } as never }, [])!;
    expect(r.entered.number).toBe("VD-PL-26-0144");
    expect([r.entered.packages, r.entered.grossKg, r.entered.netKg]).toEqual([undefined, undefined, undefined]);
    expect(r.entered.lines?.map((l) => l.packages)).toEqual([1, 1]);
  });
  it("a weight certificate keeps the weight its text states", () => {
    const r = withReading({}, { mode: "prefill", type: "WEIGHT", entered: { number: "DS-1", netKg: 5_000_000, lines } as never }, [])!;
    expect(r.entered.netKg).toBe(5_000_000);
  });
});

// the owner, 17 November: what Sila reads, its form shows; an invoice's issuer is the supplier already on the file
describe("an invoice read onto its form", () => {
  it("keeps no issuer read from it: the seller is the supplier on the file", () => {
    for (const type of ["INV", "PROFORMA"] as const) {
      const r = withReading({}, { mode: "prefill", type, entered: { number: "CAZ-1", issuingBody: "Cerámica Azahar S.L.", total: 100 } as never }, [])!;
      expect(r.entered.issuingBody).toBeUndefined();
      expect(r.entered.total).toBe(100);
    }
  });
});

// Run C9: a safety data sheet is named by its revision (REACH Annex II section 0, GHS Annex 4); its form asked for a
// "Number on the document" it does not carry.
describe("a safety data sheet's form", () => {
  it("asks for its revision, where any other document's asks for its number", () => {
    const label = (t: DocType) => docFields(t).find((r) => r.key === "number")!.label({} as never);
    expect(label("SDS").en).toBe("Revision");
    expect(label("COA").en).toBe("Number on the document");
    expect(label("SETTLE").en).toBe("Sender's reference");
  });
  it("keeps a bare revision as it is cited, and a number as written", () => {
    expect(entryOut({ number: " 4.2 " }, "SDS").number).toBe("Rev. 4.2");
    expect(entryOut({ number: "Rev. 4.2" }, "SDS").number).toBe("Rev. 4.2");
    expect(entryOut({ number: "4.2" }, "COA").number).toBe("4.2");
  });
});

// Run C9: the reader read an invoice line's packages and weights unsure; dropped where the form showed no mark, the
// line lost them and the server refused it ("Something entered isn't in the form Sila expects").
describe("a goods line's unsure figure dropped", () => {
  it("goes back to the empty value a line starts with, and the line stays one the server takes", () => {
    const line = { desc: { en: "Sodium hydroxide", ar: "" }, hs: "281511", qty: 20000, unit: "kg", unitPrice: 0.62, value: 12400, netKg: 20000, grossKg: 20240, packages: 800, origin: "DE" };
    const out = withoutFields({ lines: [line] } as never, ["lines.0.packages", "lines.0.netKg", "lines.0.grossKg"]);
    expect(out.lines?.[0]).toMatchObject({ packages: 0, netKg: 0, grossKg: 0, qty: 20000 });
    expect(readFileSync(new URL("../../web/src/components/sila/entry.tsx", import.meta.url), "utf8")).toMatch(/doubt\.some\(\(k\) => \/\^lines/);
  });
});

// Run C12: an invoice line "Stacking garden chair, …, white, model RP-200" landed on the form as "…, white": the reader
// reads a model apart, and only goods under a conformity decree have a model box. Elsewhere it stays in the description.
describe("a line's model where the form has no box for it (run C12, 14 December)", () => {
  it("stays in the description, and goes in its own box where the goods have one", async () => {
    const { installServerEnv, loadTariffFile, tariffPath } = await import("../src/core/env");
    installServerEnv(); loadTariffFile(tariffPath());
    const line = (hs: string, desc: string) => ({ hs, desc: { en: desc, ar: "" }, qty: 800, unit: "pcs", unitPrice: 12, value: 9600, netKg: 0, grossKg: 0, origin: "IQ", model: "RP-200" });
    const chairs = withReading({ lines: [line("940180190000", "") as never] }, { mode: "prefill", type: "INV", entered: { lines: [line("940180", "Stacking garden chair, white") as never] } }, [])!;
    expect(chairs.entered.lines![0].desc.en).toBe("Stacking garden chair, white, model RP-200");
    const bulbs = withReading({ lines: [line("853952000001", "") as never] }, { mode: "prefill", type: "INV", entered: { lines: [line("853952", "LED bulb 9 W") as never] } }, [])!;
    expect(bulbs.entered.lines![0]).toMatchObject({ desc: { en: "LED bulb 9 W" }, model: "RP-200" });
  });
});

describe("a credit's tenor basis on its form", () => {
  // field 42C counts a usance draft from the transport document's date: by air that is the air waybill, never a bill of
  // lading (run C16: an air credit offered "The bill of lading's date")
  const basis = (mode: "sea" | "air" | "land") => docFields("LC").find((r) => r.key === "usanceFrom")!
    .options!({ type: "LC", value: {}, s: { mode, checklist: [] } as never }).find((o) => o.value === "bl")!.label;
  it("names the mode's own transport document", () => {
    expect(basis("air").en).toBe("The air waybill's date");
    expect(basis("sea").en).toBe("The bill of lading's date");
    expect(basis("land").en).toMatch(/^The .*(CMR|consignment note).*'s date$/);
    expect(basis("air").ar).toMatch(/^تاريخ /);
  });
});

// A GCC or an Arab certificate is issued in the State the goods are of (UEA Art. 3(2)): its form asks where, as the origin
// check needs it (run C17: a GCC certificate signed without it left "issued in Saudi Arabia" not shown)
describe("a certificate of origin's place of issue", () => {
  it("is asked of a GCC or an Arab certificate, never of a general one", () => {
    const need = (form: "gcc" | "arab" | "general") => stillNeeded({ type: "COO", value: { number: "RC-1", form } }).map((x) => x.key);
    expect(need("gcc")).toContain("issuedIn");
    expect(need("arab")).toContain("issuedIn");
    expect(need("general")).not.toContain("issuedIn");
    expect(stillNeeded({ type: "COO", value: { number: "RC-1", form: "gcc", issuedIn: "SA" } }).map((x) => x.key)).not.toContain("issuedIn");
  });
});


describe("every form's choices", () => {
  // (every option a choice offers is held as picked, read back the way the form reads it (entry.tsx get, put): a choice
  // whose pick was lost or kept under another name showed "Not stated" over the sender's answer)
  const at = (e: Entered, key: string) => key.split(".").reduce<unknown>((v, k) => (v as Record<string, unknown> | undefined)?.[k], e);
  it("hold each option as picked, on every type's blank form", () => {
    for (const type of Object.keys(DOC) as DocType[]) {
      const blank = blankFields({ type, value: {} as Entered }) as Entered;
      for (const r of docFields(type)) {
        if (r.widget !== "choice" || !r.options) continue;
        for (const { value } of r.options({ type, value: blank })) {
          const e = { ...blank, ...(r.put ? r.put(value, blank) : { [r.key]: value }) } as Entered;
          expect(String((r.get ? r.get(e) : at(e, r.key)) ?? ""), `${type} ${r.key}`).toBe(value);
        }
      }
    }
  });
});
