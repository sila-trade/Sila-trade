import { PDFDocument } from "pdf-lib";
import { valuesSaid } from "@core/value";
import { docNamed, POSTS } from "@core/catalog";
import { modeTerms } from "@core/mode-words";
import { declarationOf, docOf, goodsLines, originsNamed, shippedInvoice } from "@core/engine";
import { filingChecks, filingDocs, filingLeftOut, packedLines, producerOf, producerOwed, reportIdOf, SHEET_GROUPS, sheetDuty, sheetRows, tariffQty, tariffUnitWord } from "@core/filing";
import { HOME } from "@core/home";
import { dotted, goodsOfficialAr, tariffLines } from "@core/tariff";
// (an amount in its currency's decimals, a dinar to the fils: the one way money is written, audit 228 KUX-04)
import { fmtAmount, fmtMoney } from "../../../web/src/lib/format";
import { boxesSaid, boxNumbers, type FormBox, ITEM_BOXES } from "@core/declaration-form";
import type { Line, Org, Shipment, State } from "@core/types";
import { msg, renderBi } from "@core/msg";
import { type Keep, A4, BAD, both, type Bytes, day, type Fonts, inParts, type Lead, M, MUTED, OK, two, WARN, writer } from "./kit";
import { finish, type Seal } from "./seal";

// The filing package as one PDF, made by Sila on the server (ADR 0020): what the broker attaches to the declaration
// in MicroClear. The check report (the file, its cross-checks, the attached documents with their fingerprints), the
// declaration's values in the order they are keyed, then each document as its sender uploaded it. Made from the
// documents as the broker holds them, for the file's current check report; kept with its fingerprint. In Arabic and
// English, Arabic first: it is customs' copy (OD-65).

const en = { L: (b: { en: string }) => b.en, tx: (x: string) => x, lang: "en" as const };
const ar = { L: (b: { ar: string }) => b.ar, tx: (_en: string, x: string) => x, lang: "ar" as const };
const LEAD: Lead = "ar";
const t2 = (b: { en: string; ar: string }) => two(b, LEAD);
const w2 = (en: string, ar: string) => both(en, ar, LEAD);
const num = (x: number) => x.toLocaleString("en-GB", { maximumFractionDigits: 3 });
/** Dinars to the fils, always three places: 153.500 (audit DT-10). */
const fils = (x: number) => x.toLocaleString("en-GB", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

function leadPages(pdf: PDFDocument, f: Fonts, st: State, s: Shipment, broker: Org, starts: number[]) {
  const docs = filingDocs(st, s), d = declarationOf(s), imp = st.orgs[s.importer];
  const who = (p?: string) => (p && st.people[p] ? t2(st.people[p].name) : "-");
  const named = (o?: Org, id?: string) => (o ? `${t2(o.name)}${id ? `\n${id}` : ""}` : "-");
  const report = reportIdOf(s);

  // 1. the check report
  const w = writer(pdf, f);
  w.text("Sila", { size: 11, font: f.b, color: MUTED });
  w.text(w2("Check report", "تقرير فحص صلة"), { size: 17, font: f.b, gap: 2 });
  w.text(report, { size: 10, font: f.m, color: MUTED, gap: 4 });
  w.rule();
  const post = POSTS[s.post]?.name ?? { en: s.post, ar: s.post }, from = originsNamed(s);
  // (the goods in the tariff's whole published Arabic, every line's: the sheet reads them whole, audit 228 KUX-01)
  const kw = tariffLines(goodsLines(st, s).filter((l) => l.hs).map((l) => ({ hs: l.hs }))), official = kw?.length ? goodsOfficialAr(kw) : undefined;
  const facts: [string, string][] = [
    [w2("Shipment file", "ملف الشحنة"), s.id],
    [w2("Importer", "المستورد"), named(imp, imp?.ids.cr)],
    [w2("Customs broker", "المخلّص الجمركي"), named(broker, broker.ids.brokerLicence)],
    [w2("Customs post", "المركز الجمركي"), t2({ en: `${post.en} · ${modeTerms(s.mode).name.en}`, ar: `${post.ar} · ${modeTerms(s.mode).name.ar}` })],
    [w2("Goods", "البضاعة"), t2({ en: `${(s.goodsWhole ?? s.goods).en} · ${from.en}`, ar: `${official ?? s.goods.ar} · ${from.ar}` })],
    // (prepared and approved by the same licensed broker is one act: its approval, the owner's decision of 2 November)
    ...(d.approvedBy && d.preparedBy === d.approvedBy ? [] : [[w2("Prepared", "أُعدّ"), `${who(d.preparedBy)}${d.preparedAt ? `\n${day(d.preparedAt)}` : ""}`] as [string, string]]),
    [w2("Approved by the licensed broker", "اعتمده المخلّص المرخّص"), d.approvedBy ? `${who(d.approvedBy)}\n${day(d.approvedAt)}` : w2("Not yet approved", "لم يُعتمد بعد")],
  ];
  for (const [k, v] of facts) w.row([{ t: k, x: M, w: 150, color: MUTED }, { t: v, x: M + 160, w: A4.w - 2 * M - 160 }], 9.5);
  w.space(8);
  w.text(w2("Cross-checks", "المطابقات"), { size: 12, font: f.b, gap: 2 });
  const STATE = { pass: { t: w2("Matches", "مطابق"), c: OK }, fail: { t: w2("Mismatch", "غير مطابق"), c: BAD }, warn: { t: w2("To review", "للمراجعة"), c: WARN }, pending: { t: w2("Waiting", "بالانتظار"), c: MUTED } } as const;
  for (const c of filingChecks(st, s)) {
    const x = STATE[c.state];
    w.row([{ t: t2(c.label), x: M, w: 190, font: f.b }, { t: c.state === "pass" ? "" : t2(c.detail), x: M + 200, w: 230, color: MUTED }, { t: x.t, x: A4.w - M - 70, w: 70, font: f.b, color: x.c }], 8.5);
  }
  // what the report leaves out: a check not passed on a document this package doesn't carry
  const left = filingLeftOut(st, s);
  if (left.length) {
    w.space(3);
    w.text(w2("Not in this package: checks on documents it doesn't carry", "ليست في هذه الحزمة: فحوص على مستندات لا تحملها"), { size: 8.5, font: f.b, color: MUTED, gap: 1 });
    for (const c of left) w.row([{ t: t2(c.label), x: M, w: 190 }, { t: t2(c.docs), x: M + 200, w: 230, color: MUTED }, { t: STATE[c.state].t, x: A4.w - M - 70, w: 70, color: STATE[c.state].c }], 8.5);
  }
  w.space(8);
  w.text(w2("Attached documents", "المستندات المرفقة"), { size: 12, font: f.b, gap: 2 });
  const cols = [{ h: w2("Page", "الصفحة"), x: M, w: 30 }, { h: w2("Document", "المستند"), x: M + 34, w: 126 }, { h: w2("Number", "الرقم"), x: M + 164, w: 110 }, { h: w2("Issued by", "الجهة المصدرة"), x: M + 278, w: A4.w - 2 * M - 278 }];
  w.row(cols.map((c) => ({ t: c.h, x: c.x, w: c.w, color: MUTED })), 8);
  // (each document's fingerprint in full, on its own line under it: the officer compares it with the file's, never a
  // shortened one; audit 228 KGV-07)
  docs.forEach((doc, i) => {
    w.row([
      { t: String(starts[i] ?? ""), x: cols[0].x, w: cols[0].w },
      { t: `${t2(docNamed(s, doc))}${doc.version > 1 ? ` v${doc.version}` : ""}`, x: cols[1].x, w: cols[1].w },
      { t: doc.number || "-", x: cols[2].x, w: cols[2].w, font: f.m },
      { t: doc.issuingBody?.en ? t2(doc.issuingBody) : st.orgs[doc.issuer] ? t2(st.orgs[doc.issuer].short) : "-", x: cols[3].x, w: cols[3].w },
    ], 8);
    const sha = doc.file?.sha256 ?? doc.fingerprint;
    if (sha) w.row([{ t: `SHA-256 ${sha}`, x: cols[1].x, w: A4.w - M - cols[1].x, font: f.m, color: MUTED }], 7);
  });
  w.rule(8);
  w.text(w2(`Each document is signed by the company that sent it and follows here as it was uploaded. The cross-checks compare the documents with each other; they do not certify compliance.`,
    `كل مستند موقّع من الشركة التي أرسلته ويلي هنا كما رُفع. المطابقات تقارن المستندات ببعضها، ولا تشهد بالامتثال.`), { size: 7.5, color: MUTED });

  // 2. the declaration's values, in the order they are keyed into MicroClear
  const v = writer(pdf, f);
  v.text(w2("Declaration values", "قيم البيان"), { size: 15, font: f.b, gap: 2 });
  v.text(w2("Grouped as on the customs declaration, each from the checked document named beside it.", "مرتّبة كما في البيان الجمركي، كل قيمة من المستند المفحوص المذكور بجانبها."), { size: 9, color: MUTED, gap: 6 });
  // (the same rows in each language: the label, its box and a value said in words, each in both)
  const rows = sheetRows(st, s, broker, en), inAr = sheetRows(st, s, broker, ar);
  const arOf = (i: number) => (inAr.length === rows.length && inAr[i]?.group === rows[i].group ? inAr[i] : undefined);
  rows.forEach((r, i) => {
    const a = arOf(i);
    if (r.group !== rows[i - 1]?.group) { v.space(i ? 4 : 0); v.text(t2(SHEET_GROUPS[r.group]), { size: 10, font: f.b, gap: 1 }); }
    // (with the box of the customs declaration it goes in, by the form's own label: declaration-form.ts)
    const k = a ? t2({ en: r.k, ar: a.k }) : r.k;
    v.row([{ t: r.box ? `${k}\n${a ? boxesSaid(r.box, LEAD, a.k) : boxesSaid(r.box, "en", r.k)}` : k, x: M, w: 170, color: MUTED }, { t: a ? t2({ en: r.v, ar: a.v }) : r.v, x: M + 180, w: 230, font: r.id ? f.m : f.r }, { t: r.from ? t2(docNamed(s, r.from, "short")) : "", x: A4.w - M - 80, w: 80, color: MUTED }], 9);
  });
  // the goods the declaration states: the file's lines (of an invoice shipped in parts, the part this file carries)
  const inv = docOf(st, s, "INV"), shipped = shippedInvoice(st, s) ?? inv, lines = inv?.lines?.length ? goodsLines(st, s) : [], est = sheetDuty(st, s);
  v.space(10);
  v.text(w2("Items", "البنود"), { size: 12, font: f.b, gap: 2 });
  // the same columns as the sheet's items: origin, then the rate and Sila's duty estimate
  // (each under the box of the customs declaration it goes in; the value in dinars, CIF, box 28, and the customs duty,
  // box 31, Sila's estimates; an anti-dumping duty apart, boxes 37A and 37B, under the items)
  const bx = (h: string, b?: readonly FormBox[]) => (b ? `${h}\n${boxNumbers(b, LEAD)}` : h);
  // (the value in its one currency, named in the heading; in several, each item's beside it: audit DT-01)
  const vs = valuesSaid(st, s, lines), cur = vs.one, kwd = HOME.currency.code;
  const ic = [{ h: "#", x: M, w: 12 }, { h: bx(w2("Description", "الوصف"), ITEM_BOXES.desc), x: M + 14, w: 70 }, { h: bx(w2("HS code", "الرمز"), ITEM_BOXES.hs), x: M + 86, w: 58 }, { h: bx(w2("Origin", "المنشأ"), ITEM_BOXES.origin), x: M + 146, w: 24 },
    { h: bx(w2("Pkgs", "الطرود"), ITEM_BOXES.packages), x: M + 172, w: 22 }, { h: w2("Quantity", "الكمية"), x: M + 196, w: 48 },
    { h: bx(w2("Net kg", "الصافي كغ"), ITEM_BOXES.netKg), x: M + 246, w: 36 }, { h: bx(w2("Gross kg", "القائم كغ"), ITEM_BOXES.grossKg), x: M + 284, w: 38 }, { h: bx(cur ? w2(`Value (${cur})`, `القيمة (${cur})`) : w2("Value", "القيمة"), ITEM_BOXES.value), x: M + 324, w: 46 },
    { h: bx(w2(`CIF ${kwd}, est.`, `CIF ${kwd} تقديري`), ITEM_BOXES.cif), x: M + 372, w: 46 }, { h: bx(w2("Rate", "النسبة"), ITEM_BOXES.rate), x: M + 420, w: 28 }, { h: bx(w2(`Duty ${kwd}, est.`, `الرسم ${kwd} تقديري`), ITEM_BOXES.duty), x: M + 450, w: A4.w - 2 * M - 450 }];
  // under the invoiced quantity, the quantity in the tariff code's unit when it is counted another way and not by weight (filing.ts)
  const packed = packedLines(st, s, lines);
  // (each item's producer, which the broker keys in the customs system, as the sheet and the WCO data carry it: audit DT-09)
  const producer = producerOf(st, s);
  // (goods in bulk, no packages: "In bulk", as the sheet says it; run C7)
  const inBulk = () => { const x = renderBi(msg("filing.inBulk")); return w2(x.en, x.ar); };
  const qty = (l: Line, i: number) => { const q = tariffQty(l, packed.lines[i]); return `${num(l.qty)} ${l.unit}${q && q.unit.en !== "kg" && q.qty !== l.qty ? `\n= ${num(q.qty)} ${t2(tariffUnitWord(q.qty, q.unit))}` : ""}`; };
  v.row(ic.map((c) => ({ t: c.h, x: c.x, w: c.w, color: MUTED })), 8);
  lines.forEach((l, i) => item(l, i));
  function item(l: Line, i: number) { v.row([
    { t: String(i + 1), x: ic[0].x, w: ic[0].w }, { t: t2(l.desc), x: ic[1].x, w: ic[1].w }, { t: dotted(l.hs), x: ic[2].x, w: ic[2].w, font: f.m }, { t: l.origin, x: ic[3].x, w: ic[3].w },
    { t: s.bulk && !packed.lines[i].packages ? inBulk() : `${num(packed.lines[i].packages)}${packed.lines[i].kind ? ` ${packed.lines[i].kind}` : ""}`, x: ic[4].x, w: ic[4].w }, { t: qty(l, i), x: ic[5].x, w: ic[5].w },
    { t: num(packed.lines[i].netKg), x: ic[6].x, w: ic[6].w },
    { t: num(packed.lines[i].grossKg), x: ic[7].x, w: ic[7].w }, { t: cur ? fmtAmount(l.value, cur, "en") : fmtMoney(l.value, vs.currencyOf(l), "en"), x: ic[8].x, w: ic[8].w },
    { t: Number.isFinite(est.each[i]?.cifKwd) ? fils(est.each[i].cifKwd) : "-", x: ic[9].x, w: ic[9].w },
    { t: est.each[i]?.gcc && !est.each[i]?.claimFails ? w2("0% GCC", "0% خليجي") : est.each[i]?.claimFails ? w2(`${est.each[i].rate}%: claim not met`, `${est.each[i].rate}%: المطالبة غير مستوفاة`) : `${est.each[i]?.rate ?? 0}%`, x: ic[10].x, w: ic[10].w, ...(est.each[i]?.claimFails ? { color: WARN } : {}) }, { t: fils(est.each[i]?.dutyKwd ?? 0), x: ic[11].x, w: ic[11].w },
  ], 8);
    // (its producer on a line of its own beneath it, as the sheet gives it: audit DT-09)
    // (a bulk commodity shipped loose has no maker to name: filing.ts producerOwed; run C7)
    const p = producer(l, i);
    if (!p && !producerOwed(s, packed.lines[i].packages)) return;
    v.row([{ t: p ? w2(`Producer: ${p}`, `الشركة المصنعة: ${p}`) : w2("Producer not stated: ask the supplier", "الشركة المصنعة غير مذكورة: اسألوا المورد"), x: ic[1].x, w: A4.w - 2 * M - 14, color: p ? MUTED : WARN }], 7.5);
  }
  v.row([{ t: w2("Total", "الإجمالي"), x: ic[0].x, w: 70, font: f.b }, { t: s.bulk && !packed.total.packages ? inBulk() : num(packed.total.packages), x: ic[4].x, w: ic[4].w, font: f.b },
    { t: num(packed.total.netKg), x: ic[6].x, w: ic[6].w, font: f.b },
    { t: num(packed.total.grossKg), x: ic[7].x, w: ic[7].w, font: f.b }, { t: cur ? fmtAmount(shipped?.total ?? 0, cur, "en") : vs.totals.map((x) => fmtMoney(x.amount, x.currency, "en")).join(" + "), x: ic[8].x, w: ic[8].w, font: f.b },
    { t: Number.isFinite(est.cifKwd) ? fils(est.cifKwd) : "-", x: ic[9].x, w: ic[9].w, font: f.b },
    { t: fils(est.dutyKwd), x: ic[11].x, w: ic[11].w, font: f.b }], 8);
  // the anti-dumping duty on each item it falls on, apart from the customs duty: box 37A its bulletin, 37B the duty;
  // its total in box 48C
  const dumped = est.each.map((e, i) => ({ e, i })).filter(({ e }) => e.antiDumping);
  if (dumped.length) {
    v.space(6);
    v.text(w2(`Anti-dumping duty, Sila's estimate (boxes 37A, 37B; total in box 48C: ${kwd} ${fils(est.antiDumpingKwd)})`, `رسم مكافحة الإغراق، تقدير صلة (الخانتان 37A و37B، والإجمالي في الخانة 48C: ${kwd} ${fils(est.antiDumpingKwd)})`), { size: 9, font: f.b, gap: 2 });
    for (const { e, i } of dumped) v.text(w2(`Item ${i + 1}: ${kwd} ${fils(e.antiDumpingKwd)} at ${e.antiDumping!.rate}%; bulletin ${e.bulletin ?? "not held by Sila"}${e.measure ? ` (${e.measure.en})` : ""}`,
      `البند ${i + 1}: ${kwd} ${fils(e.antiDumpingKwd)} بنسبة ${e.antiDumping!.rate}%، النشرة ${e.bulletin ?? "ليست لدى صلة"}${e.measure ? ` (${e.measure.ar})` : ""}`), { size: 8.5, gap: 1 });
  }
  return v.pages();
}

/** The whole package as one PDF, for the file's current check report. */
export async function filingPdf(st: State, s: Shipment, broker: Org, bytes: Bytes, publicUrl: string, seal: Seal | null = null, max?: number, keep?: Keep): Promise<{ bytes: Uint8Array; pages: number; report: string; parts?: { bytes: Uint8Array; pages: number }[] }> {
  const docs = filingDocs(st, s);
  const report = reportIdOf(s);
  const when = new Date(declarationOf(s).approvedAt ?? declarationOf(s).preparedAt ?? s.createdAt);
  // (in numbered parts where its documents' files are large: audit SC-08)
  const made = await inParts(st, docs, bytes, report, LEAD, (out, f, starts) => leadPages(out, f, st, s, broker, starts), async (out, part, parts) => {
    out.setTitle(`${report} · ${s.id}${parts > 1 ? ` · part ${part} of ${parts}` : ""}`); out.setAuthor("Sila"); out.setCreator("Sila"); out.setProducer("Sila");
    out.setSubject("Filing package: check report, declaration values and attached documents");
    out.setCreationDate(when); out.setModificationDate(when);
    return finish(out, seal, when, "Sila made this filing package from the documents on the file");
  }, max, keep);
  return { bytes: made.parts[0]?.bytes ?? new Uint8Array(), pages: made.pages, report, ...(made.parts.length > 1 ? { parts: made.parts } : {}) };
}
