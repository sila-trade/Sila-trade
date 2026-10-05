import { PDFDocument } from "pdf-lib";
import { bankKind, caseCurrency } from "@core/bank";
import { COUNTRY, DOC, POSTS } from "@core/catalog";
import { docOf } from "@core/engine";
import type { BankSet, Doc, Shipment, State } from "@core/types";
import { A4, BAD, type Bytes, day, documentsPdf, type Fonts, fontsOf, M, MUTED, OK, shortHash, stamp, startsAfter, writer } from "./kit";
import { finish, type Seal } from "./seal";

// A bank document set as one PDF, made by Sila on the server: a schedule (the case, the parties, Sila's check against
// the terms, the documents with their fingerprints, how to verify), then each document as the company that sent it
// uploaded it. The browser's print of the same set redraws the documents from their fields; this carries the files
// themselves, and is kept once with its fingerprint (`recordSetPdf`).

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

/** The whole set as one PDF. The bytes are the same each time for the same set (its dates, not the clock's). */
export async function bankSetPdf(st: State, set: BankSet, bytes: Bytes, publicUrl: string, seal: Seal | null = null): Promise<{ bytes: Uint8Array; pages: number }> {
  const s = st.shipments.find((x) => x.id === set.shipment);
  if (!s) throw new Error(`file ${set.shipment} not in the state`);
  const docs = set.docs.map((id) => st.docs[id]).filter((d): d is Doc => !!d);
  // the documents first, to know where each starts; then the schedule, laid out once to count its pages and again
  // with the page numbers
  const { body, counts } = await documentsPdf(st, docs, bytes);
  const trial = await PDFDocument.create();
  const starts = startsAfter(schedule(trial, await fontsOf(trial), st, s, set, docs, docs.map(() => 0), publicUrl), counts);
  const out = await PDFDocument.create({ updateMetadata: false });
  const f = await fontsOf(out);
  schedule(out, f, st, s, set, docs, starts, publicUrl);
  (await out.copyPages(body, body.getPageIndices())).forEach((p) => out.addPage(p));
  const total = stamp(out, f, set.id);
  const when = new Date(set.at);
  out.setTitle(`${set.id} · ${s.id}`); out.setAuthor("Sila"); out.setCreator("Sila"); out.setProducer("Sila");
  out.setSubject(s.payment === "lc" ? "Documents presented under a letter of credit" : "Documents for collection");
  out.setCreationDate(when); out.setModificationDate(when);
  return { bytes: await finish(out, seal, when, "Sila made this document set from the documents in it"), pages: total };
}
