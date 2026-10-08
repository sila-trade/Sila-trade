import { COUNTRY, entryKind, type EntryKind } from "@core/catalog";
import type { DocType } from "@core/types";
import { Unreadable } from "./claude";
import type { ReadLine, ReadValue, Reading } from "./fields";
import { hasText, pdfText, type TextLine } from "./text";

// Sila's own reader: no model, nothing leaves the server (research/21). It reads the text a PDF carries (reader/text.ts)
// by fixed rules: a field is the value printed beside or under its label ("Invoice no.", "Port of loading"…), a goods
// line is a row of the table under its column headings, and a value with its own check (a container number's check
// digit, an air waybill's, a date, a currency code, an Incoterms rule) is read only when it passes it. Each value says
// how sure the rules are: one that passed its own check, or that the document's totals confirm, is sure; one taken
// without a label, or a date that could be read two ways, is marked for the sender to check. A scan carries no text
// and is said to be unreadable; the sender types it. The sender confirms every field either way.

export const RULES_VERSION = "r1";

type Cell = { s: string; x0: number; x1: number };
type Row = { page: number; y: number; h: number; cells: Cell[]; text: string };
type Found = { s: string; conf: number; label?: string };

/** A line's cells: its words, split where they stand apart as a table's cells do. */
function cellsOf(l: TextLine): Cell[] {
  const out: Cell[] = [];
  l.words.forEach((w, i) => {
    const prev = l.words[i - 1], gap = prev ? w.x - (prev.x + prev.w) : Infinity;
    if (!prev || gap > Math.max(6, w.h * 1.2)) out.push({ s: w.s.trim(), x0: w.x, x1: w.x + w.w });
    else { const c = out[out.length - 1]; c.s = `${c.s}${gap > w.h * 0.15 && !c.s.endsWith(" ") ? " " : ""}${w.s}`.replace(/\s+/g, " ").trim(); c.x1 = w.x + w.w; }
  });
  return out.filter((c) => c.s);
}

const key = (s: string) => s.toLowerCase().replace(/[:：]\s*$/, "").replace(/\s+/g, " ").trim();
const overlap = (a: Cell, b: Cell) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);

// ---------------------------------------------------------------- labels

type Scalar = Exclude<keyof Reading, "lines" | "covers">;
const LABEL: Partial<Record<Scalar, RegExp>> = {
  date: /^(date|date of issue|issue date|issued on|date issued|invoice date|shipped on board|on board date|date of shipment|flight \/ date)$/,
  currency: /^(currency|curr\.?)$/,
  incoterm: /^(terms|incoterms?( 2020)?|delivery terms|terms of delivery|trade terms|price terms)$/,
  total: /^(total amount|invoice total|grand total|total value|amount)$/,
  packages: /^(packages|total packages|no\.? of packages|number of packages|pieces|no\.? of pieces|cartons|pkgs)$/,
  grossKg: /^(gross kg|gross weight|gross weight \(kg\)|g\.? ?w\.?|total gross weight)$/,
  netKg: /^(net kg|net weight|net weight \(kg\)|n\.? ?w\.?|total net weight)$/,
  vessel: /^(vessel|vessel name|ocean vessel|vessel \/ voyage|vessel and voyage)$/,
  voyage: /^(voyage|voyage no\.?|voy\.? no\.?)$/,
  flight: /^(flight|flight no\.?|flight number|flight \/ date)$/,
  plate: /^(truck|truck no\.?|plate|plate no\.?|vehicle|vehicle registration)$/,
  pol: /^(port of loading|airport of departure|place of loading|place of receipt|loading port)$/,
  pod: /^(port of discharge|airport of destination|place of discharge|place of delivery|discharge port|destination)$/,
  consigneeName: /^(consignee|buyer \/ consignee|consigned to)$/,
  issuingBody: /^(issued by|issuing authority|issuing body|issuer|certifying authority)$/,
  validUntil: /^(valid until|valid to|validity|expiry|expiry date|expires|date of expiry)$/,
  issuedIn: /^(issued in|country of issue)$/,
  latestShipment: /^(latest shipment|latest date of shipment|latest shipment date)$/,
  premium: /^(premium|insurance premium)$/,
  verifyRef: /^(verification code|verification no\.?|security code)$/,
  produced: /^(production date|date of production|produced on|manufactured on)$/,
};
const NUMBER: Record<EntryKind, RegExp> = {
  invoice: /^((commercial )?invoice (no|number|#)\.?|inv\.? no\.?)$/,
  packing: /^(packing list (no|number)\.?|p\/l no\.?)$/,
  origin: /^((certificate|reference) (no|number)\.?|no\.?)$/,
  transport: /^((b\/l|bill of lading|awb|air waybill|waybill|cmr|consignment note|sea waybill) (no|number)\.?)$/,
  certificate: /^((certificate|report|permit|licence|license) (no|number)\.?|no\.?)$/,
  paper: /^((licence|license|registration|certificate|membership) (no|number)\.?|no\.?)$/,
  credit: /^((documentary )?credit (no|number)\.?|l\/c (no|number)\.?|lc (no|number)\.?)$/,
  charges: /^((invoice|policy|certificate|debit note) (no|number)\.?)$/,
};
const ORIGIN_LABEL = /^(country of origin|origin)$/;
/** the headings of a document's parties and blocks, which are labels too (a value is never one) */
const BLOCK = /^(shipper|exporter|seller|seller \/ exporter|consignee|buyer|notify|notify party|applicant|beneficiary|advising bank|issuing bank|carrier|agent|marks|shipping marks|marks and numbers|transport|invoice|freight|payment|containers|models|result|terms of payment)$/;
const ALL = [...Object.values(LABEL), ...Object.values(NUMBER), ORIGIN_LABEL, BLOCK];
const labelish = (s: string) => ALL.some((re) => re!.test(key(s))) || /:\s*$/.test(s);
/** a row of headings: two or more of its cells are labels */
const heading = (r: Row) => r.cells.filter((c) => labelish(c.s) || column(c.s)).length >= 2;

/** The cell under a heading, in the rows that follow it on the page, and (with `more`) the lines it runs on to. */
function under(rows: Row[], at: number, h: Cell, more: boolean): string | undefined {
  for (let r = at + 1; r < Math.min(rows.length, at + 4) && rows[r].page === rows[at].page; r++) {
    if (heading(rows[r])) return undefined;
    const c = rows[r].cells.filter((x) => overlap(x, h) > 0 || Math.abs(x.x0 - h.x0) < 12).sort((x, y) => overlap(y, h) - overlap(x, h))[0];
    if (!c) continue;
    if (labelish(c.s)) return undefined;
    let s = c.s;
    if (more) for (let n = r + 1; n < Math.min(rows.length, r + 3) && rows[n].page === rows[r].page && !heading(rows[n]); n++) {
      // a line that runs on: its cells all sit under the value row's cells, and one under this heading
      const next = rows[n].cells.find((x) => overlap(x, c) > 0 || Math.abs(x.x0 - c.x0) < 4);
      if (!next || rows[n].cells.length > rows[r].cells.length || !rows[n].cells.every((x) => rows[r].cells.some((y) => overlap(x, y) > 0))) break;
      s = /[-/]$/.test(s) ? s + next.s : `${s} ${next.s}`;
    }
    return s;
  }
  return undefined;
}

/** The value printed with a label: "Label: value" in one cell, the cell beside it, or the cell under it in a row of headings. */
function labeled(rows: Row[], re: RegExp, more = false): Found | undefined {
  for (const [r, row] of rows.entries()) for (const [i, cell] of row.cells.entries()) {
    const m = /^(.{2,45}?)\s*[:：]\s*(.+)$/.exec(cell.s);
    if (m && re.test(key(m[1]))) return { s: m[2].trim(), conf: 0.95, label: m[1] };
    if (!re.test(key(cell.s))) continue;
    // in a row of headings, the value is under its heading; in a row of label and value, beside it
    const next = row.cells[i + 1], beside = next && !labelish(next.s) && !column(next.s) ? next.s : undefined;
    const below = under(rows, r, cell, more);
    const s = heading(row) ? below ?? beside : beside ?? below;
    if (s) return { s, conf: heading(row) || !beside ? 0.95 : 0.92, label: cell.s };
  }
  return undefined;
}

// ---------------------------------------------------------------- values with their own checks

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const iso = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : undefined);
/** A date as printed, in the forms documents use: sure unless its day and month could be read either way. */
export function dateIn(s: string): Found | undefined {
  let m = /\b(\d{4})[-./](\d{1,2})[-./](\d{1,2})\b/.exec(s);
  if (m) { const v = iso(+m[1], +m[2], +m[3]); if (v) return { s: v, conf: 1 }; }
  m = /\b(\d{1,2})[\s-]+([A-Za-z]{3,9})\.?[\s-,]+(\d{4})\b/.exec(s);
  if (m && MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) >= 0) { const v = iso(+m[3], MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, +m[1]); if (v) return { s: v, conf: 1 }; }
  m = /\b([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})\b/.exec(s);
  if (m && MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) >= 0) { const v = iso(+m[3], MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, +m[2]); if (v) return { s: v, conf: 1 }; }
  m = /\b(\d{1,2})([./-])(\d{1,2})\2(\d{4})\b/.exec(s);
  if (m) {
    const a = +m[1], b = +m[3], y = +m[4];
    // day first, as most of the world writes it; sure only when one of the two can't be a month
    if (a > 12) { const v = iso(y, b, a); if (v) return { s: v, conf: 1 }; }
    if (b > 12) { const v = iso(y, a, b); if (v) return { s: v, conf: 1 }; }
    const v = iso(y, b, a); if (v) return { s: v, conf: a === b ? 1 : 0.6 };
  }
  return undefined;
}
/** An amount as printed: "24,400.00", "15.960,50", "80 040". */
export function amountIn(s: string): number | undefined {
  const m = /-?\d{1,3}(?:[ ,.  ]\d{3})+(?:[.,]\d{1,3})?|-?\d+(?:[.,]\d{1,3})?/.exec(s.replace(/(?<=\d) (?=\d{3}\b)/g, " "));
  if (!m) return undefined;
  let x = m[0].replace(/[   ]/g, "");
  const dot = x.lastIndexOf("."), comma = x.lastIndexOf(",");
  if (dot >= 0 && comma >= 0) x = dot > comma ? x.replace(/,/g, "") : x.replace(/\./g, "").replace(",", ".");
  else if (comma >= 0) x = /,\d{3}$/.test(x) && !/^-?0,/.test(x) ? x.replace(/,/g, "") : x.replace(",", ".");
  else if (/\.\d{3}$/.test(x) && (x.match(/\./g) ?? []).length > 1) x = x.replace(/\./g, "");
  const n = Number(x);
  return Number.isFinite(n) ? n : undefined;
}
const CURRENCIES = new Set(Intl.supportedValuesOf("currency"));
const INCOTERMS = /\b(EXW|FCA|FAS|FOB|CFR|CIF|CPT|CIP|DAP|DPU|DDP)\b[\s,]*([A-Za-zÀ-ÿĀ-ž][^\t]{1,60})?/;
/** ISO 6346: a container's owner code, serial and the check digit they make. */
export function containerOk(c: string) {
  const v = (ch: string) => (/\d/.test(ch) ? +ch : [10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 34, 35, 36, 37, 38][ch.charCodeAt(0) - 65]);
  const sum = [...c.slice(0, 10)].reduce((t, ch, i) => t + v(ch) * 2 ** i, 0);
  return (sum % 11) % 10 === +c[10];
}
/** IATA: an air waybill's serial number, its eighth digit the first seven's remainder by seven. */
export const awbOk = (serial: string) => /^\d{8}$/.test(serial) && Number(serial.slice(0, 7)) % 7 === +serial[7];
const COUNTRY_BY_NAME = new Map<string, string>([...Object.entries(COUNTRY).flatMap(([code, n]) => [[n.en.toLowerCase(), code], [n.ar, code]] as [string, string][]),
  ["turkey", "TR"], ["türkiye", "TR"], ["turkiye", "TR"], ["usa", "US"], ["united states of america", "US"], ["uk", "GB"], ["great britain", "GB"], ["uae", "AE"], ["prc", "CN"],
  ["people's republic of china", "CN"], ["korea", "KR"], ["south korea", "KR"], ["republic of korea", "KR"], ["viet nam", "VN"], ["holland", "NL"]]);
/** A country, as a name or its code. */
export function countryIn(s: string): string | undefined {
  const t = s.trim().toLowerCase().replace(/[.,]$/, "");
  if (/^[a-z]{2}$/.test(t) && COUNTRY[t.toUpperCase()]) return t.toUpperCase();
  return COUNTRY_BY_NAME.get(t) ?? [...COUNTRY_BY_NAME.entries()].find(([n]) => n.length > 3 && new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(s))?.[1];
}

// ---------------------------------------------------------------- the goods table

const COLUMNS: [keyof ReadLine, RegExp][] = [
  ["hs", /^(hs|hs code|h\.s\.? code|hts|hs no\.?|tariff (code|no\.?)|commodity code)$/],
  ["unitPrice", /^(unit price|price|unit cost|rate)( \(\w{3}\))?$/],
  ["value", /^(amount|total|value|line total|total price|amount \(\w{3}\))( \(\w{3}\))?$/],
  ["qty", /^(qty|quantity|qty\.)$/],
  ["unit", /^(unit|uom|units)$/],
  ["packages", /^(packages|pkgs|cartons|ctns|pieces|no\.? of packages)$/],
  ["netKg", /^(net|net kg|net weight|net wt|n\.? ?w\.?)( \(kg\))?$/],
  ["grossKg", /^(gross|gross kg|gross weight|gross wt|g\.? ?w\.?)( \(kg\))?$/],
  ["origin", /^(origin|country of origin|coo)$/],
  ["batch", /^(batch|lot|batch no\.?|lot no\.?)$/],
  ["desc", /^(description|description of goods|goods|item|product|commodity|goods description|nature and quantity of goods)$/],
];
function column(s: string): keyof ReadLine | undefined { const k = key(s); return COLUMNS.find(([, re]) => re.test(k))?.[0]; }

type Col = { k: keyof ReadLine; cell: Cell };
/** The goods table: its headings (a heading split over two lines taken whole), its rows, and its total row. */
function table(rows: Row[]): { cols: Col[]; body: Row[]; total?: Row } | undefined {
  let cols: Col[] = [], best = -1;
  for (let i = 0; i < rows.length && best < 0; i++) {
    if (!rows[i].cells.some((c) => column(c.s))) continue;
    // the headings: this line and those right under it that hold headings too (a heading set over two lines, like
    // "Unit price" over "(USD)" or "HS" over "code"), each heading where no other already stands
    const found: Col[] = [];
    let j = i;
    for (; j < rows.length && rows[j].page === rows[i].page && rows[j].cells.some((c) => column(c.s)) && (j === i || rows[j - 1].y - rows[j].y < 2.2 * Math.max(rows[j].h, rows[j - 1].h)); j++)
      for (const cell of rows[j].cells) { const k = column(cell.s); if (k && !found.some((c) => c.k === k || overlap(c.cell, cell) > 0)) found.push({ k, cell }); }
    if (found.length >= 2 && found.some((c) => c.k === "desc" || c.k === "hs")) { cols = found; best = j - 1; }
  }
  if (best < 0) return undefined;
  const body: Row[] = [];
  let total: Row | undefined;
  const desc = cols.find((c) => c.k === "desc")?.cell;
  // the heading to the right of the description: a line running past it is prose under the table, not a description
  const edge = desc ? Math.min(...cols.map((c) => c.cell.x0).filter((x) => x > desc.x0 + 4), Infinity) : Infinity;
  for (let r = best + 1; r < rows.length && rows[r].page === rows[best].page; r++) {
    const row = rows[r];
    // the rest of a heading set over lines ("HS" over "code"): its second line carries no figures
    if (!body.length && row.cells.every((c) => !/\d/.test(c.s) && c.s.split(" ").length <= 2)) continue;
    // a wide gap after the rows ends the table
    if (body.length && rows[r - 1].y - row.y > 3 * Math.max(row.h, rows[r - 1].h)) break;
    if (row.cells.length === 1 && row.cells[0].x1 > edge + 6 && !/^total\b/i.test(row.cells[0].s)) break;
    if (/^\(?[A-Z]{3}\)?$/.test(row.cells[0]?.s ?? "") && row.cells.every((c) => /^\(?[A-Z]{3}\)?$|^\(kg\)$/i.test(c.s))) continue;
    if (/^total\b/i.test(row.cells[0]?.s ?? "")) { total = row; break; }
    if (heading(row) || !row.cells.some((c) => cols.some((x) => overlap(x.cell, c) > -8))) break;
    body.push(row);
  }
  return { cols, body, total };
}
/** Which heading a cell stands under: the one it overlaps most, else the nearest within a short way (a cell under no
 * heading, like shipping marks beside the goods, is none's). */
const mid = (c: Cell) => (c.x0 + c.x1) / 2;
function colOf(cols: Col[], c: Cell): Col | undefined {
  const best = [...cols].sort((a, b) => overlap(b.cell, c) - overlap(a.cell, c) || Math.abs(mid(a.cell) - mid(c)) - Math.abs(mid(b.cell) - mid(c)))[0];
  return best && (overlap(best.cell, c) > 0 || Math.abs(mid(best.cell) - mid(c)) < 40) ? best : undefined;
}
const rv = <T>(value: T, confidence: number): ReadValue<T> => ({ value, confidence });

/** The table's rows as goods lines; a row with only a description runs the line above on. */
function goodsLines(t: NonNullable<ReturnType<typeof table>>, origin?: string): ReadLine[] {
  const out: ReadLine[] = [];
  for (const row of t.body) {
    const by = new Map<keyof ReadLine, string>();
    for (const c of row.cells) { const col = colOf(t.cols, c); if (col) by.set(col.k, by.has(col.k) ? `${by.get(col.k)} ${c.s}` : c.s); }
    // "400 pcs" across the quantity and unit headings: the figure is the quantity
    if (!by.has("qty") && by.has("unit") && amountIn(by.get("unit")!) !== undefined) { by.set("qty", by.get("unit")!); by.delete("unit"); }
    // a row with no figures runs the line above on: its description, and a unit printed under the quantity
    const figures = (["hs", "qty", "unitPrice", "value", "packages", "netKg", "grossKg"] as const).some((k) => /\d/.test(by.get(k) ?? ""));
    if (out.length && !figures) {
      const prev = out[out.length - 1];
      if (by.has("desc") && prev.desc) prev.desc.value = String(prev.desc.value).endsWith("-") ? `${prev.desc.value}${by.get("desc")}` : `${prev.desc.value} ${by.get("desc")}`;
      const u = by.get("unit") ?? by.get("qty");
      if (u && /^[A-Za-z]{1,8}$/.test(u) && prev.qty && !prev.unit) prev.unit = rv(u.toLowerCase(), 0.9);
      continue;
    }
    const l: ReadLine = {};
    if (by.has("desc")) l.desc = rv(by.get("desc")!, 0.95);
    const hs = by.get("hs")?.replace(/\D/g, "");
    if (hs && hs.length >= 6 && hs.length <= 12) l.hs = rv(hs, 0.95);
    const q = by.get("qty");
    if (q !== undefined) {
      const n = amountIn(q);
      if (n !== undefined) l.qty = rv(n, 0.9);
      const unit = /\d[\d,.\s]*\s*([A-Za-z]{1,8})\b/.exec(q)?.[1];
      if (unit && !by.has("unit")) l.unit = rv(unit.toLowerCase(), 0.9);
    }
    if (by.has("unit")) l.unit = rv(by.get("unit")!.toLowerCase(), 0.95);
    for (const k of ["unitPrice", "value", "packages", "netKg", "grossKg"] as const) {
      const n = by.has(k) ? amountIn(by.get(k)!) : undefined;
      if (n !== undefined) l[k] = rv(n, 0.9);
    }
    if (by.has("origin")) { const c = countryIn(by.get("origin")!); if (c) l.origin = rv(c, 0.95); }
    else if (origin) l.origin = rv(origin, 0.9);
    if (by.has("batch")) l.batch = rv(by.get("batch")!, 0.9);
    // the line's own sum checks its quantity, price and amount
    if (l.qty && l.unitPrice && l.value && Math.abs(Number(l.qty.value) * Number(l.unitPrice.value) - Number(l.value.value)) <= Math.max(0.01, Number(l.value.value) * 0.001)) l.qty.confidence = l.unitPrice.confidence = l.value.confidence = 1;
    if (Object.keys(l).length >= 2) out.push(l);
  }
  return out;
}

// ---------------------------------------------------------------- the document

/** Read what a PDF's text states, as the form of its type asks; throws Unreadable for a file with no text to read. */
export async function readWithRules(type: DocType, bytes: Buffer): Promise<{ reading: Reading; ms: number }> {
  const started = Date.now();
  const kind = entryKind(type);
  if (!kind) throw new Unreadable(`nothing to read on a ${type}`);
  const t = await pdfText(bytes);
  if (!t || !hasText(t)) throw new Unreadable("no text to read (a scan or a photo)");
  return { reading: readRows(kind, t.lines), ms: Date.now() - started };
}

/** The rules on a document's lines. */
export function readRows(kind: EntryKind, lines: TextLine[]): Reading {
  const rows: Row[] = lines.map((l) => ({ page: l.page, y: l.y, h: Math.max(...l.words.map((w) => w.h)), cells: cellsOf(l), text: l.text }));
  const text = lines.map((l) => l.text).join("\n");
  const r: Reading = {};
  const put = (k: Scalar, v: unknown, conf: number) => { if (v !== undefined && v !== "" && !(k in r)) (r as Record<string, ReadValue>)[k] = rv(v, conf); };

  let no = labeled(rows, NUMBER[kind]);
  // a reference the line wrapped at a hyphen or a slash runs on to the line under it
  if (no && /[-/]$/.test(no.s.trim())) {
    const on = labeled(rows, NUMBER[kind], true);
    if (on?.s.startsWith(no.s)) no = { ...no, s: no.s + on.s.slice(no.s.length).split(/\s+/)[0] };
  }
  if (no) put("number", no.s.split(/\s{2,}|\t/)[0].trim(), no.conf);
  const date = labeled(rows, LABEL.date!);
  const d = date && dateIn(date.s);
  if (d) put("date", d.s, Math.min(d.conf, date!.conf));

  const asked = (k: Scalar) => FIELDS[kind].includes(k);
  if (asked("currency")) {
    const c = labeled(rows, LABEL.currency!);
    if (c && CURRENCIES.has(c.s.trim().toUpperCase())) put("currency", c.s.trim().toUpperCase(), 1);
    else {
      // the code the amounts are in, by how often it is printed
      const seen = [...text.matchAll(/\b([A-Z]{3})\b/g)].map((m) => m[1]).filter((x) => CURRENCIES.has(x) && !/^(THE|AND|FOR|ALL)$/.test(x));
      const top = [...new Set(seen)].sort((a, b) => seen.filter((x) => x === b).length - seen.filter((x) => x === a).length)[0];
      if (top) put("currency", top, 0.85);
    }
  }
  if (asked("incoterm")) {
    const lab = labeled(rows, LABEL.incoterm!, true), m = lab && INCOTERMS.exec(lab.s);
    if (m) put("incoterm", `${m[1]}${m[2] ? ` ${m[2].trim()}` : ""}`, 0.95);
    else { const any = INCOTERMS.exec(text); if (any) put("incoterm", `${any[1]}${any[2] ? ` ${any[2].trim().split(/[.;\n]/)[0]}` : ""}`, 0.75); }
  }
  for (const k of ["validUntil", "latestShipment", "produced"] as const) if (asked(k)) {
    const f = labeled(rows, LABEL[k]!), v = f && dateIn(f.s);
    if (v) put(k, v.s, Math.min(v.conf, f!.conf));
  }
  for (const k of ["vessel", "voyage", "flight", "plate", "verifyRef", "issuingBody"] as const) if (asked(k)) {
    const f = labeled(rows, LABEL[k]!);
    if (!f) continue;
    if (k === "vessel" && /voyage/i.test(f.label ?? "")) {
      // "Vessel / voyage: BGCL ANATOLIA 0442E": the voyage is the last word when it has a figure in it
      const words = f.s.split(/\s+/), last = words[words.length - 1];
      if (words.length > 1 && /\d/.test(last) && last.length <= 8) { put("vessel", words.slice(0, -1).join(" "), f.conf); put("voyage", last, f.conf); }
      else put("vessel", f.s, 0.85);
    } else if (k === "flight") { const m = /\b([A-Z0-9]{2}\s?\d{2,4}[A-Z]?)\b/.exec(f.s); if (m) put("flight", m[1], f.conf); }
    else put(k, f.s, f.conf);
  }
  for (const k of ["pol", "pod"] as const) if (asked(k)) {
    const f = labeled(rows, LABEL[k]!, true);
    if (f) put(k, f.s, f.conf);
    else { const m = new RegExp(`${k === "pol" ? "port of loading" : "port of discharge"}[:\\s]+([^.;\\n]{3,60})`, "i").exec(text); if (m) put(k, m[1].trim(), 0.8); }
  }
  if (asked("consigneeName")) {
    const f = labeled(rows, LABEL.consigneeName!);
    if (f) put("consigneeName", /^to (the )?order\b/i.test(f.s) && !/ of /i.test(f.s) ? "TO ORDER" : f.s, 0.9);
  }
  if (asked("issuedIn")) {
    const f = labeled(rows, LABEL.issuedIn!), c = f && countryIn(f.s);
    if (c) put("issuedIn", c, f!.conf);
    else { const head = rows.slice(0, 4).map((x) => x.text).join(" "), at = countryIn(head); if (at) put("issuedIn", at, 0.75); }
  }
  // who issued it, when no label says: the name at the head of the first page, for the sender to check
  if (asked("issuingBody") && !r.issuingBody) {
    const head = rows.slice(0, 4).flatMap((x) => x.cells).find((c) => c.s.length >= 6 && /\p{L}{3}/u.test(c.s) && !/@|^(page|www\.)/i.test(c.s));
    if (head) put("issuingBody", head.s, 0.7);
  }
  if (asked("container")) {
    const found = [...new Set([...text.matchAll(/\b([A-Z]{3}[UJZ])\s?(\d{6})\s?(\d)\b/g)].map((m) => `${m[1]}${m[2]}${m[3]}`))];
    // a number that fails its check digit is read as printed and marked for the sender to check
    if (found.length) put("container", found.join(", "), found.every(containerOk) ? 1 : 0.6);
  }
  // a transport document's number: an air waybill's by its check digit
  if (kind === "transport" && r.number) {
    const m = /^(\d{3})[-\s]?(\d{4})\s?(\d{4})$/.exec(String(r.number.value).trim());
    if (m) r.number = rv(`${m[1]}-${m[2]}${m[3]}`, awbOk(m[2] + m[3]) ? 1 : 0.8);
  }

  // amounts: the credit's or the charges' amount, the premium
  if (asked("total") && kind !== "invoice") {
    const f = labeled(rows, LABEL.total!), n = f && amountIn(f.s);
    if (n !== undefined) put("total", n, f!.conf);
    const cur = f && /\b([A-Z]{3})\b/.exec(f.s)?.[1];
    if (cur && CURRENCIES.has(cur)) { delete r.currency; put("currency", cur, 1); }
  }
  if (asked("premium")) { const f = labeled(rows, LABEL.premium!), n = f && amountIn(f.s); if (n !== undefined) put("premium", n, f!.conf); }

  // the goods table, and its totals checked against its lines
  const origin = (() => { const f = labeled(rows, ORIGIN_LABEL); return f ? countryIn(f.s) : undefined; })();
  const tb = table(rows);
  if (tb && (kind === "invoice" || kind === "packing" || kind === "origin")) {
    const lines = goodsLines(tb, origin);
    if (lines.length) r.lines = lines.map((l) => Object.fromEntries(Object.entries(l).filter(([k]) => LINE[kind].includes(k as keyof ReadLine))) as ReadLine);
    const totalOf = (k: keyof ReadLine) => {
      const cells = tb.total?.cells.filter((c) => colOf(tb.cols, c)?.k === k) ?? [];
      const n = cells.length ? amountIn(cells[cells.length - 1].s) : undefined;
      const sum = lines.reduce((t, l) => t + Number(l[k]?.value ?? 0), 0);
      return n === undefined ? undefined : { n, conf: Math.abs(n - sum) < 0.01 * Math.max(1, n) ? 1 : 0.85 };
    };
    if (kind === "invoice") {
      // the total row's last amount (a total printed without a column under it, too)
      const last = tb.total ? amountIn(tb.total.cells[tb.total.cells.length - 1].s) : undefined;
      const sum = lines.reduce((t, l) => t + Number(l.value?.value ?? 0), 0);
      if (last !== undefined) put("total", last, Math.abs(last - sum) < 0.01 ? 1 : 0.85);
    }
    if (kind === "packing") for (const k of ["packages", "netKg", "grossKg"] as const) { const x = totalOf(k); if (x) put(k, x.n, x.conf); }
  }
  if (kind === "transport" && tb) {
    const first = tb.body[0];
    for (const k of ["packages", "grossKg"] as const) {
      const c = first?.cells.find((x) => colOf(tb.cols, x)?.k === k), n = c && amountIn(c.s);
      if (n !== undefined) put(k, n, 0.9);
    }
  } else if (kind === "transport") {
    for (const k of ["packages", "grossKg"] as const) { const f = labeled(rows, LABEL[k]!), n = f && amountIn(f.s); if (n !== undefined) put(k, n, 0.9); }
  }
  for (const k of ["packages", "grossKg", "netKg"] as const) if (asked(k) && !(k in r)) { const f = labeled(rows, LABEL[k]!), n = f && amountIn(f.s); if (n !== undefined) put(k, n, 0.9); }
  return Object.fromEntries(Object.entries(r).filter(([k]) => k === "lines" || FIELDS[kind].includes(k as Scalar))) as Reading;
}

/** The fields each kind of form asks (reader/fields.ts), and the goods lines' fields. */
const FIELDS: Record<EntryKind, Scalar[]> = {
  invoice: ["number", "date", "currency", "incoterm", "total", "issuingBody"],
  packing: ["number", "date", "packages", "grossKg", "netKg"],
  origin: ["number", "date", "issuingBody", "issuedIn", "legalised"],
  transport: ["number", "date", "vessel", "voyage", "flight", "plate", "container", "pol", "pod", "packages", "grossKg", "consigneeName", "issuingBody"],
  certificate: ["number", "date", "issuingBody", "validUntil", "verifyRef", "produced"],
  paper: ["number", "date", "issuingBody", "validUntil"],
  credit: ["number", "date", "issuingBody", "currency", "total", "latestShipment", "validUntil"],
  charges: ["number", "date", "issuingBody", "currency", "total", "premium"],
};
const LINE: Record<"invoice" | "packing" | "origin", (keyof ReadLine)[]> = {
  invoice: ["desc", "hs", "qty", "unit", "unitPrice", "value", "origin"],
  packing: ["desc", "hs", "packages", "netKg", "grossKg", "batch"],
  origin: ["desc", "hs", "origin"],
};
