import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { entryKind } from "@core/catalog";
import * as ENTRY from "@core/entry-rules";
import { entryMissing, FORM_ASKS, STATES_AMOUNT } from "@core/entry-rules";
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

/** what each type's own blocks on the form ask, by the field each writes */
const formAsks = () => {
  const src = fs.readFileSync(path.resolve(import.meta.dirname, "../../web/src/components/sila/entry.tsx"), "utf8");
  const asked = new Map<string, Set<string>>();
  const add = (types: string[], keys: string[]) => { for (const t of types) { const set = asked.get(t) ?? asked.set(t, new Set()).get(t)!; keys.forEach((k) => set.add(k)); } };
  const calls = (blk: string) => [...blk.matchAll(/(?:text|num|date)\("(\w+)"/g), ...blk.matchAll(/\b(currency)\(say/g)].map((m) => m[1]);
  const keysIn = (blk: string) => [...calls(blk), ...[...blk.matchAll(/value\.(\w+)/g), ...blk.matchAll(/set\(\{ (\w+):/g)].map((m) => m[1])];
  // a block of fields for one type: {type === "X" && <> … </>}, or one whose fields are worked out first: {type === "X" && (() => { … })()}
  for (const m of src.matchAll(/\{\(?((?:type === "[A-Z0-9_]+"(?: \|\| )?)+)\)? && (<>|\(\(\) => \{)/g)) add([...m[1].matchAll(/"([A-Z0-9_]+)"/g)].map((x) => x[1]), keysIn(src.slice(m.index! + m[0].length, src.indexOf(m[2] === "<>" ? "</>}" : "})()}", m.index))));
  // a block for a group of types: {CHARGES.includes(type) && <> … </>}, the group as entry-rules.ts lists it: the fields
  // each type of the group is asked (a branch for one of them, by hand, is that type's own)
  for (const m of src.matchAll(/\{([A-Z_]+)\.includes\(type\) && <>/g)) {
    const group = (ENTRY as unknown as Record<string, unknown>)[m[1]];
    if (Array.isArray(group)) add(group as string[], calls(src.slice(m.index! + m[0].length, src.indexOf("</>}", m.index))));
  }
  // one field for one type: {type === "X" && text("key", …)}
  for (const m of src.matchAll(/type === "([A-Z0-9_]+)"[^\n]{0,120}?(?:text|num|date)\("(\w+)"/g)) add([m[1]], [m[2]]);
  return asked;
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
    // (a type's amount and its days too, num("total"), date("validUntil"), currency(…): its read fields or the list's)
    const outside = [...formAsks()].flatMap(([t, keys]) => [...keys].filter((k) => !(FORM_ASKS[t as DocType] ?? []).includes(k as never) && !readFor(t as DocType).includes(k)).map((k) => `${t}.${k}`));
    expect(outside).toEqual([]);
  });

  // what a rule reads off a document its form never asked stands unseen, or never at all: a bill of exchange's sum, the
  // amount a collection asks (bank.ts dueFrom, askVsInvoice), was asked by no form (manual run E6, F12)
  it("a document's amount the rules read is asked by its form, marked until filled, and read by the reader", () => {
    expect(Object.keys(STATES_AMOUNT)).toContain("BOE");
    for (const t of Object.keys(STATES_AMOUNT) as DocType[]) {
      expect([...(formAsks().get(t) ?? [])], t).toEqual(expect.arrayContaining(["currency", "total"]));
      expect(entryMissing(t, { number: "X-1" } as never), t).toEqual(expect.arrayContaining(["currency", "total"]));
      expect(readFor(t), t).toEqual(expect.arrayContaining(["currency", "total"]));
    }
  });
});
