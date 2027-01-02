import { PDFDocument } from "pdf-lib";
import { collectionDue, creditCurrency, creditOf, setFooter, setTransport, tenorText } from "@core/bank";
import { fmtMoney } from "../../../web/src/lib/format";
import { unpaidDo } from "@core/bank-words";
import { docNamed, POSTS } from "@core/catalog";
import { docOf, originsNamed } from "@core/engine";
import type { BankSet, Doc, Shipment, State } from "@core/types";
import { type Keep, A4, both, type Bytes, day, type Fonts, inParts, M, MUTED, two, writer } from "./kit";
import { finish, type Seal } from "./seal";

// A bank document set as one PDF, made by Sila on the server: a schedule (the case, the parties, Sila's check against
// the terms, the documents with their fingerprints, how to verify), then each document as the company that sent it
// uploaded it. The browser's print of the same set redraws the documents from their fields; this carries the files
// themselves, and is kept once with its fingerprint (`recordSetPdf`). In English and Arabic, English first: a bank's
// copy, which may go abroad (OD-65).

const t2 = (b: { en: string; ar: string }) => two(b, "en");
const w2 = (en: string, ar: string) => both(en, ar, "en");

/** The seller's collection instruction, as it gave it on the file (URC 522, Art. 4(b)). */
function collectionRows(s: Shipment): [string, string][] {
  const t = s.collectionTerms;
  if (s.payment !== "cad" || !t) return [];
  // (as the seller chose it on its link, in the words its screens give it)
  const tenor = t.tenor ? tenorText(t.tenor) : { en: "the tenor stated", ar: "بالأجل المذكور" };
  return [
    [w2("Release of documents", "تسليم المستندات"), s.collection === "da" ? w2(`Against acceptance (D/A) of a draft at ${tenor.en}`, `مقابل قبول (D/A) كمبيالة ${tenor.ar}`) : w2("Against payment (D/P)", "مقابل الدفع (D/P)")],
    [w2("Charges", "الرسوم والمصاريف"), t.charges === "drawee" ? w2("For the drawee's account", "على حساب المسحوب عليه") : w2("For the drawer's account", "على حساب الساحب")],
    [w2("Protest", "الاحتجاج"), t.protest ? (s.collection === "da" ? w2("Protest for non-acceptance or non-payment", "الاحتجاج لعدم القبول أو عدم الدفع") : w2("Protest for non-payment", "الاحتجاج لعدم الدفع")) : w2("No protest", "دون احتجاج")],
    [w2("If unpaid", "عند عدم السداد"), t2(unpaidDo(t.onUnpaid))],
    [w2("Proceeds to", "الحصيلة إلى"), w2(`${t.remitting ? `${t.remitting}, ` : ""}account ${t.account}`, `${t.remitting ? `${t.remitting}، ` : ""}الحساب ${t.account}`)],
  ];
}

/** The schedule's pages, given where each document starts in the whole PDF. */
function schedule(pdf: PDFDocument, f: Fonts, st: State, s: Shipment, set: BankSet, docs: Doc[], starts: number[]) {
  const w = writer(pdf, f);
  const k = creditOf(st, s), lc = s.payment === "lc";
  const org = (id?: string) => st.orgs[id ?? ""];
  const short = (id?: string) => (org(id) ? t2(org(id)!.short) : "-");
  const named = (id?: string) => { const o = org(id); return o ? t2({ en: `${o.name.en}${o.city?.en ? `, ${o.city.en}` : ""}`, ar: `${o.name.ar}${o.city?.ar ? `، ${o.city.ar}` : ""}` }) : "-"; };
  const inv = docs.find((d) => d.type === "INV") ?? docOf(st, s, "INV");
  const amount = k?.amount ?? inv?.total;
  const transport = setTransport(docs);

  w.text("Sila", { size: 11, font: f.b, color: MUTED });
  w.text(lc ? w2("Documents presented under a letter of credit", "مستندات مقدّمة بموجب اعتماد مستندي") : w2("Documents for collection", "مستندات للتحصيل"), { size: 17, font: f.b, gap: 2 });
  w.text(set.id, { size: 10, font: f.m, color: MUTED, gap: 4 });
  w.rule();
  const facts: [string, string][] = [
    [lc ? w2("Letter of credit", "الاعتماد المستندي") : w2("Collection reference", "مرجع التحصيل"), k?.ref ?? set.ref ?? "-"],
    ...(k?.bank ? [[w2("Issuing bank", "البنك المصدر"), t2(k.bank)]] as [string, string][] : []),
    // the bank on the file it was presented to (the issuing bank, the collecting bank), and its own bank it went through
    [w2("Presented to", "يُقدَّم إلى"), (() => {
      const to = org(set.to)?.name ?? (set.bank ? { en: set.bank, ar: set.bank } : undefined), via = set.through ? { en: set.through, ar: set.through } : org(set.via)?.name;
      return to ? t2({ en: `${to.en}${via && via.en !== to.en ? `, through ${via.en}` : ""}`, ar: `${to.ar}${via && via.en !== to.en ? `، عن طريق ${via.ar}` : ""}` }) : "-";
    })()],
    [lc ? w2("Applicant", "طالب الاعتماد") : w2("Drawee", "المسحوب عليه"), named(s.importer)],
    [lc ? w2("Beneficiary", "المستفيد") : w2("Drawer", "الساحب"), named(s.exporter)],
    // (under a credit, its amount; a collection, what the bank's request asks: the draft's amount, else the invoice's, as
    // the set's documents state it, bank.ts collectionDue: audit R3-3-001. Each to its currency's own decimals, the
    // dinar's fils kept: R3-3-002)
    [w2("Amount", "المبلغ"), lc ? (amount ? fmtMoney(amount, creditCurrency(st, s), "en") : "-") : collectionDue(st, set) || "-"],
    [w2("Terms of sale", "شروط البيع"), s.incoterm || "-"],
    ...(k?.latestShipment ? [[w2("Latest shipment", "آخر موعد للشحن"), day(k.latestShipment)]] as [string, string][] : []),
    ...(k?.expiry ? [[w2("Expiry", "تاريخ الانتهاء"), day(k.expiry)]] as [string, string][] : []),
    [w2("Goods", "البضاعة"), (() => { const c = originsNamed(s), p = POSTS[s.post]?.name ?? { en: s.post, ar: s.post };
      return t2({ en: `${s.goods.en} · ${c.en} to ${p.en}`, ar: `${s.goods.ar} · من ${c.ar} إلى ${p.ar}` }); })()],
    [w2("Shipment file", "ملف الشحنة"), s.id],
    // a collection goes with the seller's instruction (URC 522, Art. 4): how the documents are released, the charges,
    // protest, what to do if unpaid, and where the proceeds go
    ...collectionRows(s),
    [w2("Made by", "أعدّها"), `${st.people[set.by] ? t2(st.people[set.by].name) : "-"}\n${short(set.org)}\n${day(set.at)}`],
  ];
  for (const [label, value] of facts) w.row([{ t: label, x: M, w: 130, color: MUTED }, { t: value, x: M + 140, w: A4.w - 2 * M - 140 }], 9.5);

  // Sila's own pre-check stays with the seller who made the set: the bank examines the documents themselves, and the
  // set it is presented carries them alone
  w.space(8);
  w.text(w2("Documents in this set", "مستندات هذه المجموعة"), { size: 12, font: f.b, gap: 2 });
  const cols = [{ h: w2("Page", "الصفحة"), x: M, w: 30 }, { h: w2("Document", "المستند"), x: M + 34, w: 100 }, { h: w2("Number", "الرقم"), x: M + 138, w: 96 }, { h: w2("Dated", "التاريخ"), x: M + 238, w: 58 }, { h: w2("Issued by", "الجهة المصدرة"), x: M + 300, w: A4.w - 2 * M - 300 }];
  w.row(cols.map((c) => ({ t: c.h, x: c.x, w: c.w, color: MUTED })), 8);
  // (each document's fingerprint in full, on its own line under it, as the filing package prints it: the bank compares
  // it with the file's, never a shortened one; audit run 2 t1-07, KGV-07)
  docs.forEach((d, i) => { w.row([
    { t: String(starts[i]), x: cols[0].x, w: cols[0].w },
    { t: `${t2(docNamed(s, d))}${d.version > 1 ? ` v${d.version}` : ""}`, x: cols[1].x, w: cols[1].w },
    { t: d.number || "-", x: cols[2].x, w: cols[2].w, font: f.m },
    { t: day(d.date), x: cols[3].x, w: cols[3].w },
    { t: short(d.issuer), x: cols[4].x, w: cols[4].w },
  ], 8);
  const sha = d.file?.sha256 ?? d.fingerprint;
  if (sha) w.row([{ t: `SHA-256 ${sha}`, x: cols[1].x, w: A4.w - M - cols[1].x, font: f.m, color: MUTED }], 7);
  });

  w.rule(8);
  w.text(t2(setFooter(s, transport, set.id, true)), { size: 7.5, color: MUTED });
  return w.pages();
}

/** The whole set as one PDF. The bytes are the same each time for the same set (its dates, not the clock's). */
export async function bankSetPdf(st: State, set: BankSet, bytes: Bytes, publicUrl: string, seal: Seal | null = null, max?: number, keep?: Keep): Promise<{ bytes: Uint8Array; pages: number; parts?: { bytes: Uint8Array; pages: number }[] }> {
  const s = st.shipments.find((x) => x.id === set.shipment);
  if (!s) throw new Error(`file ${set.shipment} not in the state`);
  const docs = set.docs.map((id) => st.docs[id]).filter((d): d is Doc => !!d);
  const when = new Date(set.at);
  // the documents first, to know where each starts; then the schedule, laid out once to count its pages and again
  // with the page numbers; in numbered parts where the documents' files are large (audit SC-08)
  const made = await inParts(st, docs, bytes, set.id, "en", (out, f, starts) => schedule(out, f, st, s, set, docs, starts), async (out, part, parts) => {
    out.setTitle(`${set.id} · ${s.id}${parts > 1 ? ` · part ${part} of ${parts}` : ""}`); out.setAuthor("Sila"); out.setCreator("Sila"); out.setProducer("Sila");
    out.setSubject(s.payment === "lc" ? "Documents presented under a letter of credit" : "Documents for collection");
    out.setCreationDate(when); out.setModificationDate(when);
    return finish(out, seal, when, "Sila made this document set from the documents in it");
  }, max, keep);
  return { bytes: made.parts[0]?.bytes ?? new Uint8Array(), pages: made.pages, ...(made.parts.length > 1 ? { parts: made.parts } : {}) };
}
