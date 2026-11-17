import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { entryKind } from "@core/catalog";
import { FORM_ASKS } from "@core/entry-rules";
import type { DocType } from "@core/types";
import { AS_FIELD, EXTRA, TYPED, scalarsOf } from "../src/reader/fields";

// Every field a form asks is read off the document by Sila's reader, or is said to be typed by hand (the owner, 6
// November: the first entry declaration's country and customs office were asked and never read). The form's own blocks
// for each type are held to the list, so a field added to a form without the reader fails here.

/** what the reader reads for a type, under the names its form keeps them */
const readFor = (t: DocType) => {
  const kind = entryKind(t);
  const read = kind ? scalarsOf(t, kind) : ["number", "date", ...(EXTRA[t] ?? [])];
  return read.map((k) => (AS_FIELD[t] as Record<string, string> | undefined)?.[k] ?? k);
};

describe("what a form asks, Sila's reader reads", () => {
  it("each field of each type's own form is read, or typed by hand", () => {
    const missing = Object.entries(FORM_ASKS).flatMap(([t, keys]) => keys!.filter((k) => !readFor(t as DocType).includes(k) && !(TYPED[t as DocType] ?? []).includes(k)).map((k) => `${t}.${k}`));
    expect(missing).toEqual([]);
  });

  // what Sila reads and its form doesn't show would stand unseen over what the sender confirmed (manual run 29)
  it("an invoice's total, which its lines are checked against, is a field its form shows", () => {
    expect(scalarsOf("INV", "invoice")).toContain("total");
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../../web/src/components/sila/entry.tsx"), "utf8");
    expect(src).toMatch(/k === "invoice" && num\("total"/);
  });

  it("the form's blocks for one type ask nothing the list leaves out", () => {
    const src = fs.readFileSync(path.resolve(import.meta.dirname, "../../web/src/components/sila/entry.tsx"), "utf8");
    const asked = new Map<string, Set<string>>();
    const add = (types: string[], keys: string[]) => { for (const t of types) { const set = asked.get(t) ?? asked.set(t, new Set()).get(t)!; keys.forEach((k) => set.add(k)); } };
    const keysIn = (blk: string) => [...blk.matchAll(/text\("(\w+)"/g), ...blk.matchAll(/value\.(\w+)/g), ...blk.matchAll(/set\(\{ (\w+):/g)].map((m) => m[1]);
    // a block of fields for one type: {type === "X" && <> … </>}
    for (const m of src.matchAll(/\{\(?((?:type === "[A-Z0-9_]+"(?: \|\| )?)+)\)? && <>/g)) add([...m[1].matchAll(/"([A-Z0-9_]+)"/g)].map((x) => x[1]), keysIn(src.slice(m.index! + m[0].length, src.indexOf("</>}", m.index))));
    // one field for one type: {type === "X" && text("key", …)}
    for (const m of src.matchAll(/type === "([A-Z0-9_]+)"[^\n]{0,120}?text\("(\w+)"/g)) add([m[1]], [m[2]]);
    const outside = [...asked].flatMap(([t, keys]) => [...keys].filter((k) => !(FORM_ASKS[t as DocType] ?? []).includes(k as never)).map((k) => `${t}.${k}`));
    expect(outside).toEqual([]);
  });
});
