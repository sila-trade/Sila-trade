import { PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage } from "pdf-lib";
import { bankKind, caseCurrency } from "@core/bank";
import { COUNTRY, DOC, POSTS } from "@core/catalog";
import { docOf } from "@core/engine";
import type { BankSet, Doc, Shipment, State } from "@core/types";

// A bank document set as one PDF, made by Sila on the server: a schedule (the case, the parties, Sila's check against
// the terms, the documents with their fingerprints, how to verify), then each document as the company that sent it
// uploaded it. The browser's print of the same set redraws the documents from their fields; this carries the files
// themselves, and is kept once with its fingerprint (`recordSetPdf`).

export type Bytes = (sha256: string) => Promise<{ bytes: Buffer; mime: string } | null>;

const A4 = { w: 595.28, h: 841.89 }, M = 48;
const INK = rgb(0.06, 0.09, 0.16), MUTED = rgb(0.38, 0.42, 0.5), LINE = rgb(0.85, 0.88, 0.92);
const OK = rgb(0.05, 0.5, 0.3), BAD = rgb(0.75, 0.15, 0.15);

type Fonts = { r: PDFFont; b: PDFFont; m: PDFFont };

/** The text as the standard PDF fonts can draw it: what they lack (Arabic, say) becomes "?". */
function plain(f: PDFFont, x: string) {
  const ok = new Set(f.getCharacterSet());
  const t = x.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/→/g, "->").replace(/ /g, " ");
  return [...t].map((c) => (ok.has(c.codePointAt(0)!) ? c : "?")).join("");
}

function wrap(f: PDFFont, size: number, text: string, width: number): string[] {
  const out: string[] = [];
  for (const para of plain(f, text).split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (f.widthOfTextAtSize(next, size) <= width) { line = next; continue; }
      if (line) out.push(line);
      line = word;
      while (f.widthOfTextAtSize(line, size) > width && line.length > 1) {
        let cut = line.length - 1;
        while (cut > 1 && f.widthOfTextAtSize(line.slice(0, cut), size) > width) cut--;
        out.push(line.slice(0, cut)); line = line.slice(cut);
      }
    }
    out.push(line);
  }
  return out;
}

const day = (iso?: string) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kuwait" }) : "-");
const shortHash = (h?: string) => (h ? `${h.slice(0, 8)}...${h.slice(-6)}` : "-");

/** A writer that flows text down pages, starting a new one when the space runs out. */
function writer(pdf: PDFDocument, f: Fonts) {
  let page: PDFPage = pdf.addPage([A4.w, A4.h]);
  let y = A4.h - M;
  const room = (h: number) => { if (y - h < M + 24) { page = pdf.addPage([A4.w, A4.h]); y = A4.h - M; } };
  const text = (t: string, o: { size?: number; font?: PDFFont; color?: ReturnType<typeof rgb>; x?: number; width?: number; gap?: number } = {}) => {
    const size = o.size ?? 9.5, font = o.font ?? f.r, x = o.x ?? M, width = o.width ?? A4.w - M - x;
    for (const line of wrap(font, size, t, width)) {
      room(size * 1.35);
      page.drawText(line, { x, y: y - size, size, font, color: o.color ?? INK });
      y -= size * 1.35;
    }
    y -= o.gap ?? 0;
  };
  const rule = (gap = 6) => { room(gap * 2); y -= gap; page.drawLine({ start: { x: M, y }, end: { x: A4.w - M, y }, thickness: 0.6, color: LINE }); y -= gap; };
  /** A row of cells at fixed x positions; the tallest cell sets the row's height. */
  const row = (cells: { t: string; x: number; w: number; font?: PDFFont; color?: ReturnType<typeof rgb> }[], size = 8.5) => {
    const lines = cells.map((c) => wrap(c.font ?? f.r, size, c.t, c.w));
    const h = Math.max(...lines.map((l) => l.length)) * size * 1.3 + 3;
    room(h);
    cells.forEach((c, i) => lines[i].forEach((l, j) => page.drawText(l, { x: c.x, y: y - size - j * size * 1.3, size, font: c.font ?? f.r, color: c.color ?? INK })));
    y -= h;
  };
  return { text, rule, row, space: (h: number) => { y -= h; }, pages: () => pdf.getPageCount() };
}

/** The schedule's pages, given where each document starts in the whole PDF. */
function schedule(pdf: PDFDocument, f: Fonts, st: State, s: Shipment, set: BankSet, docs: Doc[], starts: number[], publicUrl: string) {
  const w = writer(pdf, f);
  const k = s.bank, lc = s.payment === "lc";
  const org = (id?: string) => st.orgs[id ?? ""];
  const short = (id?: string) => org(id)?.short.en ?? "-";
  const inv = docs.find((d) => d.type === "INV") ?? docOf(st, s, "INV");
  const amount = k?.amount ?? inv?.total;
  const transport = docs.find((d) => ["BL", "EBL", "HBL", "SWB"].includes(d.type));

  w.text("Sila", { size: 11, font: f.b, color: MUTED });
  w.text(lc ? "Documents presented under a letter of credit" : "Documents for collection", { size: 17, font: f.b, gap: 2 });
  w.text(set.id, { size: 10, font: f.m, color: MUTED, gap: 4 });
  w.rule();
  const facts: [string, string][] = [
    ...(k ? [[bankKind(s).en, k.ref], [lc ? "Issuing bank" : "Collecting bank", org(k.org)?.name.en ?? "-"]] as [string, string][]
      : [["Bank", set.bank ?? "-"], [lc ? "Credit number" : "Collection reference", set.ref ?? "-"]] as [string, string][]),
    [lc ? "Applicant" : "Drawee", `${org(s.importer)?.name.en ?? "-"}${org(s.importer)?.city?.en ? `, ${org(s.importer)!.city.en}` : ""}`],
    [lc ? "Beneficiary" : "Drawer", `${org(s.exporter)?.name.en ?? "-"}${org(s.exporter)?.city?.en ? `, ${org(s.exporter)!.city.en}` : ""}`],
    ["Amount", amount ? `${caseCurrency(s)} ${amount.toLocaleString("en-GB", { maximumFractionDigits: 2 })}` : "-"],
    ["Terms of sale", s.incoterm || "-"],
    ...(k?.latestShipment ? [["Latest shipment", day(k.latestShipment)]] as [string, string][] : []),
    ...(k?.expiry ? [["Expiry", day(k.expiry)]] as [string, string][] : []),
    ["Goods", `${s.goods.en} · ${(COUNTRY[s.origin.country] ?? { en: s.origin.country }).en} to ${POSTS[s.post]?.name.en ?? s.post}`],
    ["Shipment file", s.id],
    ["Made by", `${st.people[set.by]?.name.en ?? "-"}, ${short(set.org)} · ${day(set.at)}`],
  ];
  for (const [label, value] of facts) w.row([{ t: label, x: M, w: 130, color: MUTED }, { t: value, x: M + 140, w: A4.w - 2 * M - 140 }], 9.5);

  if (set.terms.length) {
    w.space(8);
    w.text(k ? "Against the terms" : "Checks", { size: 12, font: f.b, gap: 2 });
    for (const r of set.terms) {
      const verdict = r.ok === null ? "Not checked" : r.ok ? "Agrees" : "Differs";
      w.row([{ t: r.label.en, x: M, w: 190, font: f.b }, { t: r.detail.en, x: M + 200, w: 230, color: r.ok === false ? BAD : MUTED },
        { t: verdict, x: A4.w - M - 70, w: 70, font: f.b, color: r.ok === null ? MUTED : r.ok ? OK : BAD }], 8.5);
    }
  }

  w.space(8);
  w.text("Documents in this set", { size: 12, font: f.b, gap: 2 });
  const cols = [{ h: "Page", x: M, w: 26 }, { h: "Document", x: M + 30, w: 104 }, { h: "Number", x: M + 138, w: 96 }, { h: "Dated", x: M + 238, w: 58 }, { h: "Issued by", x: M + 300, w: 84 }, { h: "Fingerprint (SHA-256)", x: M + 388, w: A4.w - 2 * M - 388 }];
  w.row(cols.map((c) => ({ t: c.h, x: c.x, w: c.w, color: MUTED })), 8);
  docs.forEach((d, i) => w.row([
    { t: String(starts[i]), x: cols[0].x, w: cols[0].w },
    { t: `${DOC[d.type]?.name.en ?? d.type}${d.version > 1 ? ` v${d.version}` : ""}`, x: cols[1].x, w: cols[1].w },
    { t: d.number || "-", x: cols[2].x, w: cols[2].w, font: f.m },
    { t: day(d.date), x: cols[3].x, w: cols[3].w },
    { t: short(d.issuer), x: cols[4].x, w: cols[4].w },
    { t: shortHash(d.file?.sha256 ?? d.fingerprint), x: cols[5].x, w: cols[5].w, font: f.m, color: MUTED },
  ], 8));

  w.rule(8);
  w.text([
    `Each document is signed in Sila by the company that sent it, and follows here as it was uploaded. Verify this set at ${publicUrl}/verify/ with ${set.id}, any document by its number or its file, or this PDF by its SHA-256.`,
    lc ? "Sila's check compares the documents with the credit's terms on the file; the bank examines the presentation." : "The bank presents the documents as listed; Sila's check is for reference.",
    transport?.ebl ? "The bill of lading here is a copy: title passes only by transfer of the electronic bill in Sila."
      : transport && s.originals?.how !== "telex" ? "The bill of lading here is a copy: present the originals on paper where the credit calls for them." : "",
  ].filter(Boolean).join(" "), { size: 7.5, color: MUTED });
  return w.pages();
}

/** One document's pages: its uploaded PDF as it is, a photo on a page, or (no file, or one a PDF can't carry) its details. */
async function documentPages(out: PDFDocument, f: Fonts, st: State, d: Doc, bytes: Bytes): Promise<number> {
  const sha = d.file?.sha256;
  const file = sha ? await bytes(sha) : null;
  if (file?.mime === "application/pdf") {
    try {
      const src = await PDFDocument.load(file.bytes, { ignoreEncryption: true, updateMetadata: false });
      const pages = await out.copyPages(src, src.getPageIndices());
      pages.forEach((p) => out.addPage(p));
      if (pages.length) return pages.length;
    } catch { /* not a PDF we can open: its details instead */ }
  }
  if (file && (file.mime === "image/png" || file.mime === "image/jpeg")) {
    const img = file.mime === "image/png" ? await out.embedPng(file.bytes) : await out.embedJpg(file.bytes);
    const page = out.addPage([A4.w, A4.h]);
    const scale = Math.min((A4.w - 2 * M) / img.width, (A4.h - 2 * M) / img.height, 1);
    page.drawImage(img, { x: (A4.w - img.width * scale) / 2, y: (A4.h - img.height * scale) / 2, width: img.width * scale, height: img.height * scale });
    return 1;
  }
  const w = writer(out, f);
  w.text(DOC[d.type]?.name.en ?? d.type, { size: 15, font: f.b, gap: 4 });
  w.text(file ? "The file of this document is an image a PDF can't carry (TIFF or WebP): open it in Sila by its number or fingerprint." : "This document has no uploaded file in Sila (an electronic record): its details as Sila holds them.", { size: 9, color: MUTED, gap: 6 });
  const rows: [string, string][] = [["Number", d.number || "-"], ["Dated", day(d.date)], ["Issued by", st.orgs[d.issuer]?.name.en ?? d.issuingBody?.en ?? "-"],
    ["Sent by", st.orgs[d.submittedBy]?.name.en ?? "-"], ["Fingerprint (SHA-256)", d.file?.sha256 ?? d.fingerprint ?? "-"]];
  for (const [l, v] of rows) w.row([{ t: l, x: M, w: 130, color: MUTED }, { t: v, x: M + 140, w: A4.w - 2 * M - 140, font: l.startsWith("Fingerprint") ? f.m : f.r }], 9.5);
  return w.pages();
}

/** The whole set as one PDF. The bytes are the same each time for the same set (its dates, not the clock's). */
export async function bankSetPdf(st: State, set: BankSet, bytes: Bytes, publicUrl: string): Promise<{ bytes: Uint8Array; pages: number }> {
  const s = st.shipments.find((x) => x.id === set.shipment);
  if (!s) throw new Error(`file ${set.shipment} not in the state`);
  const docs = set.docs.map((id) => st.docs[id]).filter((d): d is Doc => !!d);
  const fontsOf = async (pdf: PDFDocument): Promise<Fonts> => ({ r: await pdf.embedFont(StandardFonts.Helvetica), b: await pdf.embedFont(StandardFonts.HelveticaBold), m: await pdf.embedFont(StandardFonts.Courier) });

  // the documents first, to know where each starts; then the schedule, laid out once to count its pages and again
  // with the page numbers
  const body = await PDFDocument.create();
  const bf = await fontsOf(body);
  const counts: number[] = [];
  for (const d of docs) { const before = body.getPageCount(); await documentPages(body, bf, st, d, bytes); counts.push(body.getPageCount() - before); }
  const trial = await PDFDocument.create();
  const lead = schedule(trial, await fontsOf(trial), st, s, set, docs, docs.map(() => 0), publicUrl);
  const starts = counts.reduce<number[]>((acc, _n, i) => [...acc, i === 0 ? lead + 1 : acc[i - 1] + counts[i - 1]], []);

  const out = await PDFDocument.create({ updateMetadata: false });
  const f = await fontsOf(out);
  schedule(out, f, st, s, set, docs, starts, publicUrl);
  const copied = await out.copyPages(body, body.getPageIndices());
  copied.forEach((p) => out.addPage(p));
  // every page says which set it belongs to and where it is in it
  const total = out.getPageCount();
  out.getPages().forEach((p, i) => {
    const { width } = p.getSize();
    const label = plain(f.r, `${set.id} · page ${i + 1} of ${total}`);
    p.drawText(label, { x: width - M - f.r.widthOfTextAtSize(label, 7), y: 18, size: 7, font: f.r, color: MUTED });
  });
  const when = new Date(set.at);
  out.setTitle(`${set.id} · ${s.id}`); out.setAuthor("Sila"); out.setCreator("Sila"); out.setProducer("Sila");
  out.setSubject(s.payment === "lc" ? "Documents presented under a letter of credit" : "Documents for collection");
  out.setCreationDate(when); out.setModificationDate(when);
  return { bytes: await out.save({ useObjectStreams: false }), pages: total };
}
