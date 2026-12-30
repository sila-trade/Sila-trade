import type { Entered } from "./actions";
import { docFields, formKey, laidOver } from "./doc-fields";
import { kindOf, LINE_START } from "./entry-rules";
import { lineOf } from "./tariff";
import { placeProved, type Place } from "./places";
import type { DocType, Line } from "./types";
import { nameKeyWords, namesCompany } from "./legal-forms";

// What Sila's reader read from an uploaded file, laid over the sender's form (server: reader/reader.ts; the request is
// live/reader.ts readForForm). A decision on the reading, so in the rules core: the screens only show its result.

/** One document of a file that holds several, by its pages: its type as its title names it; none, pages with no title. */
export type FilePart = { type?: DocType; from: number; to: number };

export type ReadForForm = { mode: "off" | "shadow" | "prefill"; entered?: Entered & { consigneeName?: string; notifyName?: string; producerName?: string }; doubt?: string[]; unreadable?: boolean; /** a page turned whose way up Sila couldn't tell (audit 228 KRD-07) */ turned?: boolean;
  /** the reading didn't come: Sila's OCR was down longer than its tries (audit 228 KDR-02), never the file's fault */
  later?: boolean;
  /** the document's own title, where Sila read one (server reader/rules.ts titleOf) */
  title?: DocType;
  /** the documents the file holds, by their pages, where it holds more than one (server reader/rules.ts documentsIn) */
  parts?: FilePart[];
  /** how many columns of figures its goods table has under headings Sila doesn't know (audit 228 KRD-11) */
  unreadColumns?: number;
  /** figures on its Arabic pages Sila couldn't read, none filled in: the sender types them (audit 228 KRD-05) */
  unreadFigures?: boolean;
  /** the type the form is for: what its form asks decides how a value lands on it (a maker as a party or as printed) */
  type?: DocType };


/** The parties a form's reading is matched to: each company of the file under every name it has, English and Arabic. */
export const namedParties = (orgs: Record<string, { name: { en: string; ar: string } } | undefined>, ids: string[]) =>
  ids.flatMap((id) => [...new Set([orgs[id]?.name.en, orgs[id]?.name.ar].filter((x): x is string => !!x?.trim()))].map((name) => ({ id, name })));

/**
 * What the reader wasn't sure of that the places' own codes prove (places.ts placeProved): the place of loading against
 * the list of the country the goods leave from, the place of discharge against Kuwait's, taken off what the sender is
 * asked to confirm before the form clears it (run C16).
 */
export function provedByPlaces(r: ReadForForm, lists: { pol?: Place[]; pod?: Place[] }): ReadForForm {
  if (!r.doubt?.length || !r.entered) return r;
  const proved = (["pol", "pod"] as const).filter((k) => r.doubt!.includes(k) && typeof r.entered![k] === "string" && !!lists[k] && !!placeProved(lists[k]!, r.entered![k] as string));
  return proved.length ? { ...r, doubt: r.doubt.filter((k) => !proved.includes(k as "pol" | "pod")) } : r;
}

/**
 * The form's starting point with what the reader read laid over it: the reader's value wherever it read one, its goods
 * lines in place of the file's, and the consignee and producer it named matched to a party on the file by name (or marked
 * to check).
 */
export function withReading(start: Entered, r: ReadForForm, parties: { id: string; name: string }[], shipper?: string): { entered: Entered; unsure: string[] } | null {
  if (r.mode !== "prefill" || !r.entered) return null;
  const { consigneeName, notifyName, producerName, lines, covers, ...read } = r.entered;
  // what Sila isn't sure it read: only these are flagged, each box left empty (DOC-011; the owner, 8 December: "we
  // autofill and let the person see"). A name read surely that is no company on the file is a fact, not a doubt: it
  // lands as printed, and the checks say whether it is right (run C2, 14 December: a producer filled and flagged unsure)
  // (a value read unsure that is what the sender already stated, on the version before or on the form as it opened, is
  // theirs, confirmed: never blanked for them to type again; run C5, 14 December, a corrected air waybill's date and
  // issuer cleared though read as the first copy stated them)
  const plain = (x: unknown) => (typeof x === "string" || typeof x === "number" ? String(x).trim().toLowerCase() : "");
  const confirmed = (k: string) => { const was = plain((start as Record<string, unknown>)[r.type ? formKey(r.type, k) : k]); return !!was && was === plain((r.entered as Record<string, unknown>)[k]); };
  const doubt = [...new Set(r.doubt ?? [])].filter((k) => !confirmed(k));
  // only what the document's table reads lands on the form, each as its row puts it (doc-fields.ts): what the form has
  // no field for (a packing list's totals, its lines' own; an invoice's issuer, the seller on the file) stays off it
  const rows = r.type ? docFields(r.type) : [], on = r.type ? new Set(laidOver(r.type)) : undefined;
  let entered: Entered = { ...start };
  for (const [read_, v] of Object.entries(read)) {
    // (under the name the form keeps it by: a declaration's customs office is who issued it, an inspection report's
    // issuer its inspection body)
    const k = r.type ? formKey(r.type, read_) : read_;
    if (v === undefined || v === "" || (on && !on.has(k))) continue;
    const row = rows.find((x) => x.key === k);
    entered = { ...entered, ...(row?.put && typeof v === "string" ? row.put(v, entered) : { [k]: v }) };
  }
  // a place read anew sheds the code the form held for the place before it, so Sila's list names it again (a corrected
  // version: "Shekou, China" read over "Shekou Port" kept CNSHK and showed as a change of place; manual run 8, M124)
  for (const [k, c] of [["pol", "polCode"], ["pod", "podCode"]] as const) if (read[k] && read[k] !== start[k] && !read[c]) delete entered[c];
  // what the document doesn't state (a packing list's HS codes, say) stays as the file holds it for that line
  const stated = (l: Line) => Object.fromEntries(Object.entries(l).filter(([, v]) => v !== undefined && v !== "" && v !== 0)) as Partial<Line>;
  // a line the file doesn't have yet (the document lists more goods) starts empty, as a line the sender adds does
  // (its unit empty: Sila never puts a unit the document doesn't give, and one read without its unit is left for the
  // sender to pick, never the form's "pcs"; audit DR-11)
  const blank = LINE_START;
  // a read line takes what the form held only from the line for the same goods, by its description, each line once:
  // never from whatever line stood at its place (a corrected version with its lines in another order gave one product's
  // code and batch to another; audit 228 KRD-09)
  const goodsKey = (x?: string) => (x ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const taken = new Set<number>();
  const held = (lines ?? []).map((l: Line) => {
    const k = goodsKey(l.desc?.en);
    const j = k ? (start.lines ?? []).findIndex((x, n) => !taken.has(n) && goodsKey(x.desc?.en) === k) : -1;
    if (j >= 0) taken.add(j);
    return j >= 0 ? start.lines![j] : undefined;
  });
  // (where no read line names any goods the form held, as the first invoice read over the order's own wording, the lines
  // are the same goods in the same order only when there are as many: then each keeps its place's)
  if (!taken.size && (lines?.length ?? 0) === (start.lines?.length ?? -1)) held.splice(0, held.length, ...start.lines!);
  // a model read apart from its description goes in the model's box where the line has one (goods under a conformity
  // decree, entry.tsx); elsewhere it stays in the description, as printed (run C12: "…, white" for "…, white, model RP-200")
  const modelBox = (l: Line, i: number) => { const code = [held[i]?.hs, l.hs].find((c) => !!c && /^\d{12}$/.test(c)); return !!code && lineOf(code)?.decree !== undefined; };
  const described = (l: Line, i: number) => (l.model && !modelBox(l, i) && !l.desc.en.toLowerCase().includes(l.model.toLowerCase()) ? `${l.desc.en}, model ${l.model}` : l.desc.en);
  // (an origin is what a document states, never one carried onto it from the version before: an invoice that prints
  // none is signed as stating none, and a certificate of origin is asked for it, Customs Instruction 43/2024; run S4, a
  // corrected invoice without its origin column signed as stating China, as the first one did)
  const states = !!r.type && (kindOf(r.type) === "invoice" || kindOf(r.type) === "origin");
  if (lines?.length) entered.lines = lines.map((l: Line, i) => ({ ...blank, ...(held[i] ?? {}), ...stated(l), desc: { en: described(l, i), ar: l.desc.ar || described(l, i) }, origin: l.origin || (states ? "" : held[i]?.origin || ""),
    ...(!l.unit && doubt.includes(`lines.${i}.unit`) ? { unit: "" } : {}) }) as Line);
  // what a certificate covers (its packages, weights and batches), each where its form has a field for it: never left off
  // the form, as it was before run C6 (14 December: a health certificate's 600 cartons and batch read and not shown)
  if (covers) {
    const has = (k: string) => rows.some((x) => x.key === `covers.${k}`);
    const on = Object.fromEntries(Object.entries(covers).filter(([k, v]) => has(k) && v !== undefined && !(Array.isArray(v) && !v.length)));
    if (Object.keys(on).length) entered.covers = { ...(start.covers ?? {}), ...on } as Entered["covers"];
  }
  const party = (name: string) => {
    // (a bill "to the order of" a bank names that bank, in Arabic too)
    const n = nameKeyWords(name.replace(/^\s*(?:to (?:the )?order of|\u0644\u0623\u0645\u0631)\s+/i, ""));
    // (a company is named in either of its languages: an Arabic consignee lost every letter before and landed as
    // someone else, the consignee check failing on the importer's own bill; audit r2 FH-102)
    // (by its whole name from the first word, the longest that fits: never one name inside another's, "Al Noor" taken for
    // "Al Noor Trading", nor a part of a word; round 2 M6)
    return parties.map((p) => ({ p, w: nameKeyWords(p.name) })).filter((x) => namesCompany(n, x.w)).sort((a, b) => b.w.length - a.w.length)[0]?.p;
  };
  // "to order" (or to the shipper's order) is a bill to the shipper's own order, endorsed on
  // (in Arabic too, and a bilingual box by either half: the Arabic words with "(To order of shipper)" after them landed as
  // someone else's and the bill went back; the simulation, SIM-S2-210)
  const orderOnly = (x: string) => /^(to (the )?order( of (the )?shipper)?|(\u0644\u0623\u0645\u0631|\u0644\u0644\u0623\u0645\u0631)( \u0627\u0644\u0634\u0627\u062d\u0646)?)[.\s]*$/i.test(x.trim());
  const toShipper = (x: string) => orderOnly(x) || (/[()]/.test(x) && x.split(/[()]/).map((y) => y.trim()).filter(Boolean).every(orderOnly));
  if (consigneeName && shipper && toShipper(consigneeName)) entered.consignee = shipper;
  // (a name that is no company on the file is someone else's: the consignee check says whether that is right)
  // (and kept by its name as printed, the consignee check reading what the document says: audit t3-03)
  else if (consigneeName && !doubt.includes("consigneeName")) { const hit = party(consigneeName); entered.consignee = hit?.id ?? ""; if (!hit) entered.consigneeName = consigneeName.trim(); }
  // (a bill's notify party, the same way: a company on the file, or someone else by its name as printed; KDT-01)
  if (notifyName && !doubt.includes("notifyName")) { const hit = party(notifyName); entered.notify = hit?.id ?? ""; if (!hit) entered.notifyName = notifyName.trim(); }
  // the maker, as the type's form asks it (doc-fields.ts): a certificate of origin's producer is a company on
  // the file where it names one (the supplier, when it made the goods); an invoice gives its maker's name as printed, the
  // supplier's own included (manual run 5, M67: the invoice's maker, the supplier, was taken for a party and dropped)
  if (producerName) {
    const hit = rows.some((x) => x.widget === "producer") ? party(producerName) : undefined;
    // (a producer that isn't a party on the file, a maker the supplier buys from: its name as the certificate prints it)
    if (hit) entered.producer = hit.id; else entered.producerName = producerName;
  }
  // what Sila isn't sure it read is never put in a box: its box left empty, flagged for the sender to fill
  for (const k of doubt) clearRead(entered, r.type ? formKey(r.type, k) : k, k);
  // (each under the key its box is marked by: its row's, the consignee's box for the consignee's name)
  return { entered, unsure: doubt.map((k) => rows.find((x) => x.read === k)?.key ?? k) };
}

/** A value Sila read without being sure of it, taken off the form: its box left empty, as a form opens with it ("" for
 * a text, a currency; never the file's own, which a missing key would fall back to: run C1, N1). */
function clearRead(e: Entered, key: string, raw: string) {
  const line = /^lines\.(\d+)\.(\w+)$/.exec(raw), cover = /^covers\.(\w+)$/.exec(raw);
  if (line) {
    const l = e.lines?.[Number(line[1])] as Record<string, unknown> | undefined, k = line[2];
    if (!l) return;
    if (k === "desc") l.desc = { en: "", ar: "" };
    else if (typeof l[k] === "number") l[k] = 0;
    else if (k === "hs" || k === "unit" || k === "origin") l[k] = "";
    else delete l[k];
  } else if (cover) delete (e.covers as Record<string, unknown> | undefined)?.[cover[1]];
  else for (const k of new Set([key, raw])) {
    const o = e as Record<string, unknown>;
    if (typeof o[k] === "string") o[k] = ""; else delete o[k];
  }
}
