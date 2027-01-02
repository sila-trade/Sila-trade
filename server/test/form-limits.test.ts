import { describe, expect, it } from "vitest";
import type { Entered } from "@core/actions";
import { overLimit } from "@core/limits";
import { REGISTRY } from "../src/core/registry";
import { NUMBERED, PAPER_TYPES } from "@core/catalog";

// Finding 66 (fix X): every count and range the server holds on a document's details beyond a field's length, the form
// says before signing, naming the field; at the limit, both take it. One value over each, then the limit itself.

const tx = (en: string) => en;
const fans = { hs: "841451100001", desc: { en: "Table fans", ar: "مراوح" }, qty: 1, unit: "PCE", unitPrice: 1, value: 1, origin: "CN", packages: 1, grossKg: 1, netKg: 1 };
const server = (e: Partial<Entered>) => REGISTRY.submitDocument!.args.safeParse(["SF-26-0001", "k", { name: "d.pdf", size: 1000 }, "member", undefined, { number: "D-1", ...e }]).success;

const cases: [string, Partial<Entered>, Partial<Entered>, RegExp][] = [
  ["an invoice's lines", { lines: Array(5001).fill(fans) }, { lines: Array(5000).fill(fans) }, /up to 5,000 lines/],
  ["a line's packages, a whole number", { lines: [{ ...fans, packages: 2.5 }] }, { lines: [{ ...fans, packages: 2 }] }, /^Line 1: packages are a whole number/],
  ["a certificate's batch numbers", { covers: { batches: Array(501).fill("B1") } }, { covers: { batches: Array(500).fill("B1") } }, /up to 500 batch numbers/],
  ["a batch number's length", { covers: { batches: ["X".repeat(61)] } }, { covers: { batches: ["X".repeat(60)] } }, /A batch number is up to 60 characters/],
  ["the models", { covers: { models: Array(501).fill("M1") } }, { covers: { models: Array(500).fill("M1") } }, /up to 500 models/],
  ["a model's length", { covers: { models: ["X".repeat(121)] } }, { covers: { models: ["X".repeat(120)] } }, /A model is up to 120 characters/],
  ["an inspection report's test number", { ter: { number: "T".repeat(81), tested: "2026-10-01" } }, { ter: { number: "T".repeat(80), tested: "2026-10-01" } }, /test report's number is up to 80/],
  ["the documents a credit calls for", { calls: Array(41).fill("INV") }, { calls: Array(40).fill("INV") }, /up to 40 documents a credit calls for/],
  ["the credit's tolerance", { tolerance: 51 }, { tolerance: 50 }, /tolerance is 0% to 50%/],
  ["the period for presentation", { presentationDays: 366 }, { presentationDays: 365 }, /period for presentation is a whole number of days, 1 to 365/],
  ["an insurance cover", { cover: 99 }, { cover: 100 }, /cover is between 100% and 200%/],
];

describe("the form says each limit the server holds", () => {
  for (const [what, over, at, says] of cases) it(what, () => {
    expect(server(over)).toBe(false);
    expect(overLimit(over as Entered, tx)).toMatch(says);
    expect(server(at)).toBe(true);
    expect(overLimit(at as Entered, tx)).toBeNull();
  });
});

// a currency is a code on ISO 4217's list, not any three letters (audit PST-015)
describe("a currency", () => {
  it("is taken from ISO 4217's list, in either case, and refused otherwise", () => {
    expect(server({ currency: "KWD" })).toBe(true);
    expect(server({ currency: "usd" })).toBe(true);
    expect(server({ currency: "XYZ" })).toBe(false);
    expect(server({ currency: "US$" })).toBe(false);
  });
});

// what the screens send reaches the command: the line's day on board as it issues the eBL, the collecting bank's
// reference as it takes a collection on (R5, 4 November)
describe("the arguments the screens send", () => {
  it("the issue of a bill carries the day on board; a collection taken on carries the bank's reference", () => {
    expect(REGISTRY.issueBl!.args.safeParse(["SF-26-0001", "ebl", true, undefined, "2026-11-04T05:00:00.000Z"]).success).toBe(true);
    expect(REGISTRY.issueBl!.args.safeParse(["SF-26-0001", "ebl", true, undefined, "not a day"]).success).toBe(false);
    expect(REGISTRY.answerCollection!.args.safeParse(["SF-26-0001", true, "CBK-IC-26-1121"]).success).toBe(true);
  });
});

// Every figure the server bounds on a document's details (the details themselves, what a certificate covers, each goods
// line) the form says before signing, naming its field: walked from the server's own schema, so a figure added there
// with a bound the form doesn't say fails here (audit FC-101: a total of 99999999999999 was signed, then refused as
// "isn't in the form Sila expects"). And the wizard's value takes the bound the server holds on a file's value.
import { z } from "zod";
import { ENTERED_LIMITS } from "@core/types";
type Js = { type?: string | string[]; maximum?: number; minimum?: number; properties?: Record<string, Js>; items?: Js; anyOf?: Js[] };
const enteredJs = (z.toJSONSchema(REGISTRY.submitDocument!.args, { unrepresentable: "any", io: "input" }) as { prefixItems: Js[] }).prefixItems[5];
const objectOf = (j: Js): Js => (j.properties ? j : (j.anyOf ?? []).find((x) => x.properties) ?? j);
const numeric = (j: Js) => [j.type].flat().some((t) => t === "number" || t === "integer");
const bounded = (props: Record<string, Js>) => Object.entries(props).filter(([, j]) => numeric(j) && j.maximum !== undefined);
const where: [string, (k: string, v: number) => Partial<Entered>, Record<string, Js>][] = [
  ["the details", (k, v) => ({ [k]: v }), objectOf(enteredJs).properties!],
  ["what it covers", (k, v) => ({ covers: { [k]: v } }), objectOf(objectOf(enteredJs).properties!.covers).properties!],
  ["a goods line", (k, v) => ({ lines: [{ ...fans, [k]: v }] }), objectOf(objectOf(enteredJs).properties!.lines.items!).properties!],
];
describe("every figure the server bounds, the form says before signing (FC-101)", () => {
  for (const [part, put, props] of where) for (const [k, j] of bounded(props)) it(`${part}: ${k}`, () => {
    const over = put(k, j.maximum! + 1), at = put(k, j.maximum!);
    expect(server(over)).toBe(false);
    expect(overLimit(over as Entered, tx)).toMatch(/^[^{}]+$/);
    expect(server(at)).toBe(true);
    expect(overLimit(at as Entered, tx)).toBeNull();
  });
  it("the walk reaches the figures it is for", () => {
    expect(where.flatMap(([, , props]) => bounded(props).map(([k]) => k))).toEqual(expect.arrayContaining(["total", "grossKg", "packages", "qty", "unitPrice", "value", "year", "usanceDays"]));
  });
  it("the wizard's value takes the bound the server holds on a file's value", () => {
    const file = (z.toJSONSchema(REGISTRY.createShipment!.args, { unrepresentable: "any", io: "input" }) as { prefixItems: Js[] }).prefixItems[0];
    expect(objectOf(file).properties!.value.maximum).toBe(ENTERED_LIMITS.amountMax);
  });
});

// A company's paper: the server asks its number exactly where the core does, a paper that carries one (catalog.ts
// NUMBERED); its statement of legal address has none and was refused at signing (release run of 2 January)
describe("a paper's number, on the server as in the core", () => {
  it.each(PAPER_TYPES)("%s", (type) => {
    const paper = (said: { number?: string }) => REGISTRY.addPaper!.args.safeParse([type, { name: "p.pdf", size: 1000, sha256: "a".repeat(64) }, said, undefined]).success;
    // (a form with no number row sends none: the statement of legal address's)
    expect({ withNumber: paper({ number: "P-1" }), empty: paper({ number: "" }), none: paper({}) }).toEqual({ withNumber: true, empty: !NUMBERED(type), none: !NUMBERED(type) });
  });
});
