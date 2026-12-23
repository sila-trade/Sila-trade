import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readWithRules } from "../src/reader/rules";
import { prefill } from "../src/reader/fields";

/**
 * The reference set (docs/build/GENERATORS.md G5): every document the manual runs sent through Sila, with the values its
 * sender confirmed (as the document prints them, where an older reader's value was kept). A field the reader marks sure
 * is filled for the sender without a doubt, so a sure value that differs from the document is the defect the runs kept
 * finding one wording at a time (N26, N65, N100, N101, N109, N152, N161, N174, N216, C15's extract): it fails here, on
 * every document at once. A box the reader leaves for the sender is no defect: it lowers the reading rate printed below.
 *
 * It reads 157 documents, some through the OCR (about 8 minutes): scripts/check.sh runs it when server/src/reader changed,
 * and SILA_REFERENCE=1 runs it by hand.
 */
const DIR = path.join(__dirname, "fixtures/reference");
const RUN = !!process.env.SILA_REFERENCE;
type Expected = Record<string, { type: string; expected: Record<string, unknown> }>;

// (the form takes these through its pickers, the place list's name, so the document's words are no value to compare)
const PICKED = new Set(["pol", "pod", "issuedIn", "transhipAt"]);
// (and what the form adds up from the goods lines on an invoice or a packing list, entry-rules.ts fromPrevious: no box
// the sender fills)
const SUMMED = new Set(["packages", "netKg", "grossKg", "total"]), SUMMED_TYPES = new Set(["INV", "PROFORMA", "PL", "COO"]);
const text = (v: unknown): string => typeof v === "string" ? v.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.,]$/, "")
  : v && typeof v === "object" && "en" in (v as object) ? text((v as { en: string }).en) : String(v);
/** whether a sure reading says what the document does */
function same(k: string, read: unknown, want: unknown): boolean {
  if (typeof read === "number" || typeof want === "number") return Math.abs(Number(read) - Number(want)) < 0.0005;
  // (a yes or no the form keeps as true or false: "paid" is true)
  if (typeof want === "boolean") return want === (read === true || /^(yes|paid|true)$/i.test(String(read)));
  // (what a certificate covers: each part read is the document's; a part left unread is a box for the sender)
  if (k === "covers" && read && want && typeof read === "object") return Object.entries(read as object).every(([p, v]) => JSON.stringify(v) === JSON.stringify((want as Record<string, unknown>)[p]));
  if (Array.isArray(want) || Array.isArray(read)) return JSON.stringify(read) === JSON.stringify(want);
  if (/^(date|validUntil|produced|latestShipment|creditBy|freeUntil|eta|effective|charterParty|inspectedAt|onBoard)$/.test(k)) return text(read).slice(0, 10) === text(want).slice(0, 10);
  return text(read) === text(want);
}

describe("the reference set: no field the reader marks sure differs from the document", () => {
  (RUN ? it : it.skip)("reads every run's documents, each sure value as the document has it", { timeout: 1_800_000 }, async () => {
    const all = JSON.parse(fs.readFileSync(path.join(DIR, "expected.json"), "utf8")) as Expected, wrong: string[] = [];
    let asked = 0, sure = 0;
    for (const [file, { type, expected }] of Object.entries(all)) {
      const { reading } = await readWithRules(type as never, fs.readFileSync(path.join(DIR, "pdfs", file)));
      const { entered, doubt } = prefill(reading, 0.9);
      // (every goods line read sure keeps the rules a line keeps, on every document: the reference set holds no line values,
      // and a line field read sure and wrong reached the checks unseen, SIM-S2-006's unit "14.00"; audit r2 FH-101)
      (entered.lines ?? []).forEach((l, i) => {
        const sure = (k: string) => !doubt.includes(`lines.${i}.${k}`) && !!(l as Record<string, unknown>)[k];
        const bad = (why: string) => wrong.push(`${file} ${type} line ${i + 1}: ${why}`);
        if (sure("unit") && /^[\d\s.,]+$/.test(l.unit)) bad(`unit read sure as ${JSON.stringify(l.unit)}, a number`);
        if (sure("origin") && !/^[A-Z]{2}$/.test(l.origin ?? "")) bad(`origin read sure as ${JSON.stringify(l.origin)}, no country code`);
        if (sure("hs") && !/^\d{4,12}$/.test(l.hs)) bad(`HS code read sure as ${JSON.stringify(l.hs)}`);
        // (a line of figures with no goods or code of its own is cells fallen from the line above: never sure; audit r2 FH-106)
        if (!l.desc.en.trim() && !l.hs && ["qty", "unitPrice", "value", "packages", "netKg", "grossKg"].some(sure)) bad("a line with no goods and no code, its figures read sure");
        if (sure("netKg") && sure("grossKg") && l.netKg > l.grossKg) bad(`net ${l.netKg} kg over gross ${l.grossKg} kg, both sure`);
        // (an amount is its quantity times its unit price, to the half cent a printed unit price rounds each unit to)
        if (sure("qty") && sure("unitPrice") && sure("value") && Math.abs(l.qty * l.unitPrice - l.value) > l.qty * 0.005 + 0.005)
          bad(`${l.qty} × ${l.unitPrice} is not ${l.value}, all three sure`);
      });
      for (const [k, want] of Object.entries(expected)) {
        if (PICKED.has(k) || (SUMMED.has(k) && SUMMED_TYPES.has(type) && !(k in entered))) continue;
        asked++;
        if (!(k in entered) || doubt.includes(k)) continue;
        sure++;
        if (!same(k, (entered as Record<string, unknown>)[k], want)) wrong.push(`${file} ${type} ${k}: read ${JSON.stringify((entered as Record<string, unknown>)[k])} as sure, the document has ${JSON.stringify(want)}`);
      }
    }
    // (the reading rate: the share of the documents' fields filled for the sender as sure; a figure, not a defect)
    console.log(`reference set: ${Object.keys(all).length} documents, ${sure} of ${asked} fields read sure (${Math.round((sure / asked) * 100)}%), ${wrong.length} sure and wrong`);
    expect(wrong).toEqual([]);
  });
});
