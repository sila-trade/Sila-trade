import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument, rgb, type PDFPage } from "pdf-lib";
import sharp from "sharp";
import { A4, fontsOf } from "../src/pdf/kit";

// The reader's labelled scan set (audit 228 KRD-06): invoices and packing lists in English and in Arabic, their goods
// tables ruled and plain, each kept as its PDF (read from its own text) and as a scan of it (printed at 150 dpi in grey,
// turned up to a degree, specked, slightly soft, saved as JPEG; read by the OCR), beside what it states. The reader is
// measured on it at every build (test/reader-accuracy.test.ts), by language and by method. Made once, kept in the repo:
//   npx tsx scripts/scan-set.ts        writes test/fixtures/scans/
// Real scans with what they state can be added beside these as <name>.jpg (or .png, .pdf) and <name>.json.

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../test/fixtures/scans");
type Line = { desc: { en: string; ar: string }; hs: string; qty: number; unitPrice: number; packages: number; netKg: number; grossKg: number };
type Set = { key: string; seller: { en: string; ar: string }; place: { en: string; ar: string }; no: string; date: [string, string]; incoterm: string; lines: Line[] };
const SETS: Set[] = [
  { key: "chicken", seller: { en: "Sadia Alimentos S.A.", ar: "شركة ساديا للأغذية" }, place: { en: "Sao Paulo, Brazil", ar: "ساو باولو، البرازيل" }, no: "SAD-EX-26-4410", date: ["2026-11-14", "14/11/2026"], incoterm: "CFR",
    lines: [
      { desc: { en: "Frozen chicken thighs", ar: "أفخاذ دجاج مجمدة" }, hs: "0207.14", qty: 1200, unitPrice: 4.5, packages: 1200, netKg: 12000, grossKg: 12600 },
      { desc: { en: "Frozen chicken breast", ar: "صدور دجاج مجمدة" }, hs: "0207.14", qty: 800, unitPrice: 6.25, packages: 800, netKg: 8000, grossKg: 8420 },
      { desc: { en: "Frozen whole chicken", ar: "دجاج كامل مجمد" }, hs: "0207.12", qty: 1500, unitPrice: 3.1, packages: 1500, netKg: 15000, grossKg: 15750 },
    ] },
  { key: "rice", seller: { en: "Kohinoor Foods Ltd.", ar: "شركة كوهينور للأغذية" }, place: { en: "New Delhi, India", ar: "نيودلهي، الهند" }, no: "KFL-2026-1187", date: ["2026-10-03", "03/10/2026"], incoterm: "CIF",
    lines: [
      { desc: { en: "Basmati rice 1121 sella", ar: "أرز بسمتي سيلا" }, hs: "1006.30", qty: 2000, unitPrice: 18.4, packages: 2000, netKg: 40000, grossKg: 40400 },
      { desc: { en: "Basmati rice steam", ar: "أرز بسمتي مبخر" }, hs: "1006.30", qty: 600, unitPrice: 21.75, packages: 600, netKg: 12000, grossKg: 12120 },
    ] },
  { key: "chargers", seller: { en: "Shenzhen Anker Innovations Co.", ar: "شركة شنتشن للابتكارات" }, place: { en: "Shenzhen, China", ar: "شنتشن، الصين" }, no: "SZA-INV-88213", date: ["2026-12-01", "01/12/2026"], incoterm: "FOB",
    lines: [
      { desc: { en: "USB-C chargers 25W", ar: "شواحن هواتف" }, hs: "8504.40", qty: 5000, unitPrice: 3.2, packages: 50, netKg: 410, grossKg: 455 },
      { desc: { en: "Charging cables 1m", ar: "كابلات شحن" }, hs: "8544.42", qty: 8000, unitPrice: 0.85, packages: 40, netKg: 320, grossKg: 352 },
      { desc: { en: "Power banks 10000mAh", ar: "بطاريات متنقلة" }, hs: "8507.60", qty: 1200, unitPrice: 9.6, packages: 60, netKg: 300, grossKg: 336 },
      { desc: { en: "Wall adapters 20W", ar: "محولات كهرباء" }, hs: "8504.40", qty: 3000, unitPrice: 2.4, packages: 30, netKg: 240, grossKg: 264 },
    ] },
];
const money = (n: number) => n.toFixed(2);
const value = (l: Line) => Math.round(l.qty * l.unitPrice * 100) / 100;

/** a seeded random number, so the set is the same each time it is made */
function seeded(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

async function draw(set: Set, type: "INV" | "PL", ar: boolean, ruled: boolean) {
  const pdf = await PDFDocument.create(), f = await fontsOf(pdf), page: PDFPage = pdf.addPage([A4.w, A4.h]);
  const L = 48, R = A4.w - 48;
  // (a line of text from the top, at its start: the left in English, the right in Arabic)
  const t = (s: string, x: number, y: number, size = 10, bold = false) => {
    const font = bold ? f.b : f.r;
    font.draw(page, s, { x: ar ? x - font.width(s, size) : x, y: A4.h - y, size, color: rgb(0, 0, 0) });
  };
  const at = (x: number) => (ar ? R - (x - L) : x);
  t(set.seller[ar ? "ar" : "en"], at(L), 50, 12, true); t(set.place[ar ? "ar" : "en"], at(L), 66);
  const title = type === "INV" ? (ar ? "فاتورة تجارية" : "Commercial invoice") : (ar ? "قائمة التعبئة" : "Packing list");
  t(title, at(L), 104, 16, true);
  const noLabel = type === "INV" ? (ar ? "رقم الفاتورة:" : "Invoice no.") : (ar ? "رقم قائمة التعبئة:" : "Packing list no.");
  const no = type === "INV" ? set.no : `${set.no}-PL`;
  t(`${noLabel} ${no}`, at(L), 128); t(`${ar ? "التاريخ:" : "Date:"} ${set.date[1]}`, at(L), 143);
  t(ar ? "المشتري: شركة الوزان للمواد الغذائية، الكويت" : "Buyer: Al Wazzan Foodstuff Co. W.L.L., Kuwait", at(L), 158);
  if (type === "INV") { t(`${ar ? "العملة:" : "Currency:"} USD`, at(L), 173); t(`${ar ? "شروط التسليم:" : "Terms of delivery:"} ${set.incoterm} Shuwaikh`, at(L), 188); }
  const heads = type === "INV"
    ? (ar ? ["الوصف", "رمز النظام المنسق", "الكمية", "سعر الوحدة", "المبلغ"] : ["Description", "HS code", "Qty", "Unit price", "Amount"])
    : (ar ? ["الوصف", "رمز النظام المنسق", "عدد الطرود", "الوزن الصافي", "الوزن القائم"] : ["Description", "HS code", "Packages", "Net weight", "Gross weight"]);
  const edges = [L, 230, 330, 400, 475, R];
  const cell = (i: number) => (ar ? R - (edges[i] - L) - 4 : edges[i] + 4);
  const top = 220, rh = 22;
  heads.forEach((h, i) => t(h, cell(i), top + 15, 9, true));
  set.lines.forEach((l, j) => {
    const cells = type === "INV" ? [l.desc[ar ? "ar" : "en"], l.hs, String(l.qty), money(l.unitPrice), money(value(l))] : [l.desc[ar ? "ar" : "en"], l.hs, String(l.packages), money(l.netKg), money(l.grossKg)];
    cells.forEach((s, i) => t(s, cell(i), top + rh * (j + 1) + 15));
  });
  const n = set.lines.length;
  if (type === "INV") {
    t(ar ? "الإجمالي (USD)" : "Total USD", cell(3), top + rh * (n + 1) + 15, 10, true);
    t(money(set.lines.reduce((a, l) => a + value(l), 0)), cell(4), top + rh * (n + 1) + 15, 10, true);
  }
  if (ruled) {
    const line = (x1: number, y1: number, x2: number, y2: number) => page.drawLine({ start: { x: x1, y: A4.h - y1 }, end: { x: x2, y: A4.h - y2 }, thickness: 0.8, color: rgb(0, 0, 0) });
    const rows = n + (type === "INV" ? 2 : 1);
    for (let j = 0; j <= rows; j++) line(L, top + rh * j, R, top + rh * j);
    for (const x of edges) line(at(x), top, at(x), top + rh * rows);
  }
  t(ar ? "التوقيع والختم" : "Signature and stamp", at(L), top + rh * (n + 3) + 40);
  const stated = type === "INV"
    ? { number: no, date: set.date[0], currency: "USD", incoterm: `${set.incoterm} Shuwaikh`, total: Math.round(set.lines.reduce((a, l) => a + value(l), 0) * 100) / 100,
        lines: set.lines.map((l) => ({ desc: { en: l.desc[ar ? "ar" : "en"] }, hs: l.hs, qty: l.qty, unitPrice: l.unitPrice, value: value(l) })) }
    : { number: no, date: set.date[0], lines: set.lines.map((l) => ({ desc: { en: l.desc[ar ? "ar" : "en"] }, hs: l.hs, packages: l.packages, netKg: l.netKg, grossKg: l.grossKg })) };
  return { pdf: Buffer.from(await pdf.save()), stated };
}

/** A PDF's page printed and scanned: 150 dpi in grey, turned a little, specked, soft, as a JPEG. */
async function scan(pdf: Buffer, seed: number) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "scan-set-")), rnd = seeded(seed);
  try {
    fs.writeFileSync(path.join(dir, "in.pdf"), pdf);
    execFileSync("pdftoppm", ["-r", "150", "-gray", "-png", "-singlefile", path.join(dir, "in.pdf"), path.join(dir, "p")]);
    const turned = await sharp(path.join(dir, "p.png")).rotate((rnd() - 0.5) * 2, { background: "#ffffff" }).greyscale().raw().toBuffer({ resolveWithObject: true });
    const { data, info } = turned;
    for (let i = 0; i < data.length; i++) {
      // (paper's grain, and here and there a speck)
      const g = data[i] + (rnd() + rnd() + rnd() - 1.5) * 14 + (rnd() < 0.0008 ? -160 : 0);
      data[i] = Math.max(0, Math.min(255, Math.round(g)));
    }
    return await sharp(data, { raw: { width: info.width, height: info.height, channels: 1 } }).blur(0.7).jpeg({ quality: 62 }).toBuffer();
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

fs.mkdirSync(OUT, { recursive: true });
let seed = 1;
for (const set of SETS) for (const type of ["INV", "PL"] as const) for (const ar of [false, true]) {
  // (the goods tables ruled in two sets of three, as most printed invoices are; the third plain)
  const ruled = set.key !== "rice";
  const name = `${type.toLowerCase()}-${set.key}-${ar ? "ar" : "en"}${ruled ? "-ruled" : ""}`;
  const { pdf, stated } = await draw(set, type, ar, ruled);
  fs.writeFileSync(path.join(OUT, `${name}.pdf`), pdf);
  fs.writeFileSync(path.join(OUT, `${name}-scan.jpg`), await scan(pdf, seed++));
  const label = { type, language: ar ? "arabic" : "latin", stated };
  fs.writeFileSync(path.join(OUT, `${name}.json`), `${JSON.stringify(label, null, 1)}\n`);
  fs.writeFileSync(path.join(OUT, `${name}-scan.json`), `${JSON.stringify(label, null, 1)}\n`);
  console.log(name);
}
