import { describe, expect, it } from "vitest";
import type { Doc } from "@core/types";
import { PART_BYTES, partsOf } from "../src/pdf/kit";

// A PDF Sila joins is made in numbered parts of at most PART_BYTES of documents' files each, in the documents' order
// (pdf/kit.ts partsOf, audit SC-08).
const doc = (id: string, mb: number) => ({ id, file: { name: `${id}.pdf`, size: mb * 1024 * 1024 } }) as unknown as Doc;

describe("the parts of a PDF Sila joins", () => {
  it("one part while the files are small", () => {
    expect(partsOf([doc("a", 5), doc("b", 10)]).map((g) => g.map((d) => d.id))).toEqual([["a", "b"]]);
    expect(partsOf([]).length).toBe(1);
  });
  it("a new part when the next file would pass the limit, in order; a file larger alone is a part of its own", () => {
    expect(PART_BYTES).toBe(50 * 1024 * 1024);
    expect(partsOf([doc("a", 20), doc("b", 20), doc("c", 20), doc("d", 70), doc("e", 1)]).map((g) => g.map((d) => d.id))).toEqual([["a", "b"], ["c"], ["d"], ["e"]]);
  });
});
