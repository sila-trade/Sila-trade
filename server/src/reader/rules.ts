import { COUNTRY, entryKind, PACKAGE_KINDS, packageKindOf, type EntryKind } from "@core/catalog";
import { validIban } from "@core/parties";
import type { DocType } from "@core/types";
import { coversOn } from "@core/entry-rules";
import { awbOk, containerOk } from "@core/engine";
import { endsInForm } from "@core/legal-forms";
import { fromHijri } from "@core/day-typed";
import { GENERAL, LIBRARY } from "@core/library";
import { flightsIn, LINE_FIELDS, ONLY, SCALARS, scalarsOf, type ReadLine, type ReadValue, type Reading } from "./fields";
import { engineText } from "./engine";
import { ocrText, type OcrConfig } from "./ocr";
import { garbled, hasText, howRead, pdfText, type PdfText, type TextLine } from "./text";

/** A file with no text to read (a scan or a photo, without the OCR). */
export class Unreadable extends Error {}
/** Why a file is unreadable where the OCR found a page turned and couldn't tell its way up: the sender turns the scan
 * (audit 228 KRD-07). */
export const TURNED = "a page is turned and its way up couldn't be told";

// Sila's own reader: nothing leaves Sila's machines (research/21). It reads the text a PDF carries (reader/text.ts), or
// that Sila's OCR reads off a scan or a photo (reader/ocr.ts), by fixed rules: a field is the value printed beside or under its label ("Invoice no.", "Port of loading"…), a goods
// line is a row of the table under its column headings, and a value with its own check (a container number's check
// digit, an air waybill's, a date, a currency code, an Incoterms rule) is read only when it passes it. Each value says
// how sure the rules are: one that passed its own check, or that the document's totals confirm, is sure; one taken
// without a label, a date that could be read two ways, or one the OCR wasn't sure of, is marked for the sender to check.
// Without the OCR a scan is unreadable and the sender types it. The sender checks every field either way.


/** a cell's text, where it stands, and how sure the text itself is (1 for a PDF's own text; an OCR's own score for a scan) */
type Cell = { s: string; x0: number; x1: number; c: number; ws?: { s: string; x0: number; x1: number; c?: number }[] }; // (ws: its words, where they stand, each as sure as it was read)
type Row = { page: number; y: number; h: number; cells: Cell[]; text: string };
/** A word only a bank's name carries ("Al Rajhi Bank", "Banque Misr", "Türkiye İş Bankası", "مصرف الراجحي"). */
// (a bank's own name may say what it does: "Westpac Banking Corporation", "Hongkong and Shanghai Banking Corporation";
// run C7, 14 December)
// (and a name written as one word with its "Bank" capitalised, "CaixaBank", or a bank known by one word, "Commerzbank":
// never any word ending in "bank", "Riverbank Trading"; run C8)
const BANK_WORDS = /(?<!\p{L})(bank|banking|banque|banca|banco|bancorp|banka|bankası|bankasi|sparkasse|commerzbank|rabobank|bankinter|kutxabank|unicaja|sabadell|santander|ziraat|halkbank|vakifbank|denizbank)(?!\p{L})|بنك|مصرف/iu;
const BANK_WORD = { test: (x: string) => BANK_WORDS.test(x) || /(?<=\p{Ll})Bank(?!\p{L})/u.test(x) };
/** a value found with its label; `rest`: the cells after it on the same line (a total row's other amounts) */
/** words read as a value (a date, a day to pay by): how sure their reading is, before the way they were found */
type Parsed = { s: string; conf: number };
type Found = Parsed & { way: Way; label?: string; rest?: string[]; inRun?: true; read?: number; /** where its words ran on to the lines under its box: the first line's */ first?: string }; // (read: how sure the text itself is)

/**
 * How a value was found on the page, and how sure that way can make the reader of it, whatever its words' own score
 * (docs/build/FACTS-PLAN.md step 7, part 6). The sender confirms what is read below the check bar (config.ts
 * READER_CHECK_BELOW, 0.9): a value printed with its label, or proved by a check of its own, is as sure as its words;
 * one found any looser way stays below the bar, so its sender confirms it whatever a new document's layout makes of the
 * rules. Every value the rules read names its way (`put`).
 */
export const WAY = {
  /** printed with its label: after its colon, beside it, or under its heading in its box; a SWIFT message's field by its tag */
  box: 1,
  /** proved by a check of its own: check digits that hold, a currency code on ISO 4217's list, a total its lines add up to */
  checked: 1,
  /** in its box, but its label run into it without a colon, or its words run on to the lines under it */
  runOn: 0.85,
  /** by where it stands: a letterhead, the head of the first page, a certification box, the line under a signature */
  place: 0.85,
  /** in a sentence of the text, by the words around it */
  prose: 0.85,
  /** added up from the figures each line prints, where the document prints no total */
  added: 0.85,
} as const;
export type Way = keyof typeof WAY;

/** A line's cells: its words, split where they stand apart as a table's cells do. */
function cellsOf(l: TextLine): Cell[] {
  const out: Cell[] = [];
  l.words.forEach((w, i) => {
    // an OCR already joins the words of a phrase into one box: boxes standing apart are cells (a PDF's text comes in
    // runs of any length, joined here unless the gap is a column's)
    // (Sila's own OCR gives words, each where it stands, as a PDF's text does: set apart as a PDF's text is)
    const phrase = w.c !== undefined && !w.word;
    const prev = l.words[i - 1], gap = prev ? w.x - (prev.x + prev.w) : Infinity, cellGap = phrase ? Math.max(2, w.h * 0.25) : Math.max(6, w.h * 1.05);
    // a figure set apart from its neighbour by more than a space is a column of its own, however narrow the table
    // ("16   1,920   2,010": packages, net and gross kg)
    const figure = (s?: string) => !!s && /^[(-]?\d[\d.,/-]*%?\)?$/.test(s);
    const before = figure(out[out.length - 1]?.s.split(" ").pop()), after = figure(w.s.trim().split(" ")[0]);
    // an OCR's boxes are its own phrases: two of them beside a figure are two cells, even close ("020712000002" and
    // "54,000" under narrow headings), and two figures even touching, as a scan's slight tilt sets them ("5,400" "54,000")
    // (a word's own height on a photo is its letters' ("x" stands lower than "2"): the line's type is the taller of the two;
    // a figure and a word beside it part only further than a space, "2 x 6 kg cartons" staying one description: C1 by
    // hand on Test, 8 November)
    const H = Math.max(w.h, prev?.h ?? 0);
    const apart = phrase ? (before && after ? gap > -w.h : gap > 2 && (before || after)) : gap > Math.max(3, H * 0.6) && (before && after || ((before || after) && gap > H * 0.9));
    if (!prev || gap > cellGap || apart) out.push({ s: w.s.trim(), x0: w.x, x1: w.x + w.w, c: w.c ?? 1, ws: [{ s: w.s.trim(), x0: w.x, x1: w.x + w.w, c: w.c ?? 1 }] });
    else { const c = out[out.length - 1]; c.s = `${c.s}${gap > w.h * 0.15 && !c.s.endsWith(" ") ? " " : ""}${w.s}`.replace(/\s+/g, " ").trim(); c.x1 = w.x + w.w; c.c = Math.min(c.c, w.c ?? 1); c.ws?.push({ s: w.s.trim(), x0: w.x, x1: w.x + w.w, c: w.c ?? 1 }); }
  });
  // "Facture n°562044387", "Invoice #INV-1": the sign apart from the number it heads
  for (const c of out) c.s = c.s.replace(/(n[°º]|#)(?=[A-Za-z0-9])/g, "$1 ");
  return out.filter((c) => c.s).flatMap(byLabel);
}

/** "Vessel: COSCO TAURUS Voyage: 10E" printed as one run of words: a cell for each label and its value, cut where a
 * label Sila knows starts in the first one's value (a word before a colon that isn't a label stays in the value). */
function byLabel(c: Cell): Cell[] {
  // only inside a value: after a label's colon, with some of the value before the cut
  const first = c.s.search(/[:：]\s*\S/);
  if (first < 0) return [c];
  const cuts = [...c.s.matchAll(/\s(?=([^\s:：][^:：]{0,40}?)\s*[:：])/g)].filter((m) => m.index! > first + 1 && /\S/.test(c.s.slice(first + 1, m.index)) && known(m[1])).map((m) => m.index! + 1);
  if (!cuts.length) return [c];
  const per = (c.x1 - c.x0) / Math.max(1, c.s.length);
  return [0, ...cuts].map((from, i, all) => {
    const to = all[i + 1] ?? c.s.length;
    return { s: c.s.slice(from, to).trim(), x0: c.x0 + from * per, x1: c.x0 + to * per, c: c.c };
  }).filter((x) => x.s);
}

// (a form's box keeps its label without the box's number: "5. Country of origin", "8. HS code", and a SWIFT message's
// field without its tag: "Reference (20)", "Value date (32A)", and a CMR's box its number, "Consignee (2)" (manual run
// M5 F54 read "(2)" as the consignee); on a scan, a speck or a
// space read as a mark between two words is a space, "Delivery.order no.", "Packing-list no.", "Shipping'marks", and a
// speck after a word nothing, "Packing. list no.", "Date of issue."; "d'origine", "shipper's", "No. of" and "n.w." keep theirs)
const key = (s: string) => s.toLowerCase().replace(/(?<=\p{L}{2})['’`.:;,](?=\p{L}{2})|(?<=\p{L}{3})-(?=\p{L}{3})/gu, " ").replace(/(?<=\p{L}{3})\.(?=\s+\p{L})/gu, "")
  .replace(/^\d{1,2}[.)]\s+(?=\p{L})/u, "").replace(/(?<=\p{L}{3}|\))\.\s*$/u, "").replace(/[:：]\s*$/, "").replace(/(?<=\p{L})\s*\(\d{1,2}[a-z]?\)$/u, "").replace(/\s+/g, " ").replace(/\s*(n[°º]|#)$/, " no").replace(/^(n[°º]|#)\s*/, "no ").trim();
/** a label as a pattern names it: as printed, else without its accents (a scan's speck over a letter, "Port of dischárge") */
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
const fitsOne = (re: RegExp, s: string) => { const k = key(s); return re.test(k) || (plain(k) !== k && re.test(plain(k))); };
/** "رقم الفاتورة Invoice No.", "Invoice No. / رقم الفاتورة": a label printed beside its translation, either first */
const halves = (s: string) => {
  if (/\d/.test(s)) return [];
  const m = /^(.*?\p{Script=Arabic}[^A-Za-z]*?)\s*[/|]?\s*([A-Za-z][^\p{Script=Arabic}]*)$/u.exec(s) ?? /^([^\p{Script=Arabic}]*?[A-Za-z][^\p{Script=Arabic}]*?)\s*[/|]?\s*(\p{Script=Arabic}.*)$/u.exec(s);
  return m ? [m[1], m[2]] : [];
};
const fits = (re: RegExp, s: string) => fitsOne(re, s) || halves(s).some((h) => fitsOne(re, h));
const overlap = (a: Cell, b: Cell) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);

// ---------------------------------------------------------------- labels

type Scalar = Exclude<keyof Reading, "lines" | "covers" | "parts" | "title" | "unreadColumns" | "unreadFigures">;
/** every word documents print for a kind of package (UN/ECE Rec. 21): "cases", "ctns", "bags", "pallets", "drums" */
const KIND_WORDS = Object.entries(PACKAGE_KINDS).filter(([k]) => k !== "NE").map(([, v]) => v.words.source.replace(/^\^\(?|\)?\$$/g, "")).join("|");
/** a label or a heading counting packages by their kind: "Cases", "Total cartons", "No. of bags", "Quantity of drums" */
/** a count with the kind of its packages at the start of a run ("5,400 cartons Frozen whole broiler chickens") */
const COUNTED = new RegExp(`^(\\d[\\d,.]*)\\s*(?:${KIND_WORDS})(?![\\p{L}\\p{N}])`, "iu");
/** an exporter's statement on its invoice that the goods are of a named origin: "We hereby certify that the goods are
 *  of Chinese origin", "We declare that the products are manufactured in Turkey", and the Arabic forms */
const ORIGIN_STATED = /\b(certify|certifies|declare|declares|confirm|confirms)\s+that\s+(all\s+)?(the\s+)?(goods|products|merchandise|items|articles|commodities)\b[^.]{0,120}?\b(origin|originat\w*|made in|manufactured in|produced in)\b|(نشهد|نقر|نصرح|نؤكد)\s+ب?أن\s+(جميع\s+)?(البضائع|البضاعة|المنتجات|السلع)[^.]{0,120}?(منشأ|صنع في|صُنعت في|إنتاج)/iu;
/** a value that is a figure first ("5,400 cartons", "56,700 kg"): not a heading's neighbour that only holds one ("CS"
 * over a logo's address, "Crescent Star House, 22 Marina Walk") */
const figureFirst = (x: string) => /^\d/.test(x.trim());
const KIND_LABEL = new RegExp(`^(total |no\\.? of |number of |total number of |quantity of |qty of )?(${KIND_WORDS})$`);
const either = (a: RegExp, b: RegExp) => new RegExp(`(?:${a.source})|(?:${b.source})`);
// The labels documents print, in the wordings suppliers, carriers and chambers use (English first, then the French,
// German, Spanish, Turkish and Arabic forms common on invoices to the Gulf). A label is matched whole, ignoring case,
// a trailing colon, and "No." written as "#" or "N°".
const LABEL: Partial<Record<Scalar, RegExp>> = {
  date: /^(date|dated|date of issue|issue date|issued|issued on|date issued|issuing date|date of renewal|renewal date|renewed|renewed on|date renewed|تاريخ التجديد|invoice date|date of invoice|billing date|bill date|document date|shipped on board|shipped on board on|on board date|shipped on board date|laden on board|laden on board date|on board|date of shipment|flight \/ date|place and date of issue|date de facture|date d'émission|datum|rechnungsdatum|ausstellungsdatum|fecha|fecha de factura|fecha de emisión|tarih|fatura tarihi|düzenleme tarihi|التاريخ|تاريخ الفاتورة|تاريخ الإصدار|تاريخ الشحن|تاريخ الشحن على متن السفينة)$/,
  currency: /^(currency|curr\.?|currency code|invoice currency|devise|währung|moneda|döviz|para birimi|العملة)$/,
  incoterm: /^(terms|incoterms?( 20(10|20))?|delivery terms|terms of delivery|trade terms|price terms|terms of sale|terms of sale \(incoterms?\)|shipping terms|price basis|delivery basis|conditions de livraison|lieferbedingungen|condiciones de entrega|teslim şekli|شروط التسليم|شرط التسليم|شروط البيع|شرط البيع)$/,
  // (a charges document's row naming what it totals: "Total freight 21,500.00"; manual run 7, M111)
  total: /^(total amount|invoice total|total freight|total freight charges|freight total|total charges|total ocean freight|total sea freight|total air freight|total for this invoice|total facture|somme à payer|total à payer|invoice total amount|total invoice amount|total invoice value|grand total|total value|total due|amount due|total amount due|balance due|total payable|amount payable|net amount payable|total \(incl\.? vat\)|total incl\.? vat|total ttc|montant total|montant ttc|net à payer|gesamtbetrag|rechnungsbetrag|endbetrag|gesamtsumme|importe total|total a pagar|genel toplam|toplam tutar|الإجمالي|المجموع|المبلغ الإجمالي|الإجمالي المستحق)$/,
  packages: either(/^(packages|total packages|no\.? of packages|number of packages|total number of packages|pieces|no\.? of pieces|number of pieces|cartons|total cartons|pkgs|no\.? of pkgs|colis|nombre de colis|packstücke|anzahl packstücke|bultos|koli|kap adedi|عدد الطرود|الطرود|عدد الكراتين|الكراتين|عدد الكرتون|عدد الصناديق|عدد العبوات|عدد القطع|عدد الطرود \/ الكراتين)$/, KIND_LABEL),
  grossKg: /^(gross ?kgs?|gross weight|gross weight \(kgs?\)|gross wt\.?|g\.? ?w\.?|total gross weight|gross weight kgs|poids brut|bruttogewicht|peso bruto|brüt ağırlık|الوزن القائم|الوزن القائم \(كغ\)|الوزن القائم \(كجم\)|الوزن القائم بالكيلوغرام|الوزن الإجمالي|الوزن الاجمالي|إجمالي الوزن|الوزن الكلي|الوزن الإجمالي \(كغ\)|الوزن الإجمالي \(كجم\))$/,
  netKg: /^(net ?kgs?|net weight|net weight \(kgs?\)|net wt\.?|n\.? ?w\.?|total net weight|poids net|nettogewicht|peso neto|net ağırlık|الوزن الصافي)$/,
  vessel: /^(vessel|vessel name|ocean vessel|vessel \/ voyage|vessel and voyage|vessel voy\.? no\.?|vessel \/ voy\.?|navire|schiff|buque|gemi|السفينة|اسم السفينة|السفينة \/ الرحلة|السفينة والرحلة|الباخرة|اسم الباخرة|الباخرة \/ الرحلة|اسم الباخرة \/ الرحلة|الناقلة|اسم الناقلة)$/,
  voyage: /^(voyage|voyage no\.?|voy\.? no\.?|voy\.?|voyage number|رقم الرحلة)$/,
  flight: /^(flights?|flight no\.?|flight number|flight \/ date|requested flight|routing \/ flights?|routing and flights?)$/,
  plate: /^(truck|truck no\.?|truck plate( no\.?)?|plate|plate no\.?|plate number|vehicle|vehicle no\.?|vehicle plate|vehicle registration|registration no\.?|registration plate|trailer no\.?|رقم اللوحة|رقم الشاحنة)$/,
  pol: /^(port of loading|airport of departure|place of loading|place of receipt|place of taking over|place and date of taking over|taking over|taken over|goods taken over|place of taking over of the goods|loading port|pol|port de chargement|verladehafen|puerto de carga|yükleme limanı|ميناء الشحن|ميناء التحميل|ميناء القيام|ميناء المغادرة|مكان الاستلام)$/,
  pod: /^(port of discharge|airport of destination|place of discharge|place of delivery|place designated for delivery|place of delivery of the goods|discharge port|destination|pod|port of destination|port de déchargement|löschhafen|puerto de descarga|boşaltma limanı|ميناء التفريغ|ميناء الوصول)$/,
  // (a block for both: "Exporter / producer", "Producer & exporter", "Exporter and manufacturer"; run D on Test, 10 November)
  producerName: /^(producer|(?:exporter|shipper)\s*(?:\/|&|and)\s*(?:producer|manufacturer)|(?:producer|manufacturer)\s*(?:\/|&|and)\s*(?:exporter|shipper)|name of producer|producer's name|producer's name and address|name and address of producer|manufacturer|manufacturer's name|name of manufacturer|name and address of manufacturer|fabricant|hersteller|productor|fabricante|üretici|المنتج|المنتِج|اسم المنتج|اسم المنتج وعنوانه|المنتج والمصدر|المصنع|الشركة المصنعة)$/,
  // (the local agent or distributor a medical or cosmetic invoice names, MOH 340/2025 Art. 3(1); audit DOC-009)
  agentName: /^(local agent|agent in kuwait|local agent in kuwait|local agent \/ distributor|local distributor|distributor|authori[sz]ed (?:agent|distributor)|sole agent|الوكيل|الوكيل المحلي|الموزع|الموزع المحلي|الوكيل المعتمد)$/,
  // (a bill of lading's notify party: audit 228 KDT-01)
  notifyName: /^(notify|notify party|notify address|notify party \(name and address\)|notify party name|المخطر|جهة الإخطار|الطرف المخطر)$/,
  consigneeName: /^(consignee|buyer \/ consignee|consigned to|consigned to (the )?order of|(to )?(the )?order of|consignee \(name and address\)|consignee name|destinataire|empfänger|consignatario|alıcı|المرسل إليه|المرسل اليه|المستلم|اسم المستلم|إلى أمر|لأمر)$/,
  issuingBody: /^(issued by|issuing authority|issuing body|issuer|certifying authority|carrier|name of carrier|issuing carrier|issuing carrier'?s name|issuing bank|issuing bank name|الناقل|اسم الناقل|الخط الملاحي|الجهة المصدرة|صادرة عن|صادر عن)$/,
  // (a TIR carnet's cover and voucher boxes: TIR Convention 1975, Annex 1)
  haulier: /^(holder|holder of the carnet|carnet holder|tir holder|name of holder|holder \(name, address\)|titulaire|titulaire du carnet|صاحب الدفتر)$/,
  seals: /^(seals|seals affixed|customs seals|number and identification marks of seals|seals or identification marks|seal no\.?|seals no\.?|scellements|الأختام|أختام الجمارك)$/,
  // (a transit declaration's office where the goods entered and their transit began: "Office of entry"; run C27)
  customsOffice: /^(customs office|customs post|port of entry|point of entry|office of entry|customs office of entry|المركز الجمركي|المنفذ الجمركي|منفذ الدخول)$/,
  // (the transport document a delivery order releases the goods under, by its own number: "HAWB no.", "B/L no."; never
  // the master's, which a house order prints beside it; run C5, 14 December)
  releases: /^(b\/l|b\/l no\.?|bl no\.?|bill of lading( no\.?| number)?|hbl no\.?|house b\/l( no\.?)?|house bill( of lading)?( no\.?)?|sea waybill( no\.?)?|swb no\.?|hawb|hawb no\.?|house air ?waybill( no\.?)?|awb|awb no\.?|air ?waybill( no\.?| number)?|cmr( no\.?)?|consignment note( no\.?)?)$/,
  // (a house air waybill's master, the airline's own waybill it travels under: IATA Resolution 600a; run C5, 14 December)
  masterNo: /^(mawb|mawb no\.?|mawb number|m\/awb( no\.?)?|master awb( no\.?)?|master air ?waybill( no\.?| number)?|master waybill( no\.?)?)$/,
  // (whether the carriage is paid: a bill's or air waybill's own box, "Freight: prepaid", "Charges: collect"; UCP 600
  // Art. 26(c), ISBP 821 E26; run C5, 14 December)
  freight: /^(freight|freight terms|freight payment|freight payable|freight and charges|charges|charges code|payment of freight|fret|fracht|flete|navlun|أجور الشحن|الشحن)$/,
  entitlement: /^(entitlement no\.?|entitlement number|رقم الاستحقاق)$/,
  validUntil: /^(valid until|valid to|valid thru|validity|expiry|expiry date|expires|date of expiry|expiration date|(31d:?\s*)?date and place of expiry)$/,
  issuedIn: /^(issued in|country of issue|place of issue)$/,
  latestShipment: /^(latest shipment|latest date of shipment|latest shipment date)$/,
  creditBy: /^((the )?(l\/c|lc|letter of credit|credit) (to be|must be|shall be) (opened|established|issued)( by| before| not later than)?|latest date (for|of) (opening|issuance of) (the )?(l\/c|lc|letter of credit|credit)|(l\/c|lc) opening date)$/,
  freeUntil: /^(free time (ends|ends on|expires|expiry|expiry date|until|till|up to)|free (until|till|up to)|free storage (until|till|up to)|storage free (until|till|up to)|free days (until|till|up to)|last free day|free time last day|demurrage (starts|from)|detention (starts|from)|آخر يوم مجاني|اخر يوم مجاني|آخر يوم للتخزين المجاني|نهاية المهلة المجانية|نهاية فترة السماح|نهاية المدة المجانية|بداية الأرضيات|بداية غرامة التأخير)$/,
  // (or by the port it is expected at, a carrier's own heading: "Expected at Shuwaikh", D442)
  eta: /^(eta|expected arrival|expected arrival date|expected date of arrival|estimated arrival|estimated time of arrival|estimated date of arrival|arrival date|date of arrival|due to arrive|(expected|eta|due) (at|in) [a-z][a-z .'-]{1,30}|الوصول المتوقع|تاريخ الوصول المتوقع)$/,
  bic: /^(bic|bic \(swift\)|swift|swift code|swift \/ bic|bic \/ swift|bic code|swift bic)$/,
  payBank: /^(bank|bank name|bank details|banking details|bank information|beneficiary bank details|beneficiary's bank details|name of bank|beneficiary bank|beneficiary's bank|beneficiary bank name|seller's bank|our bank|banker|bankers|advising bank|بنك المستفيد|اسم البنك|البنك)$/,
  payAccount: /^(iban|iban no\.?|account|account no\.?|account number|a\/c|a\/c no\.?|beneficiary account|beneficiary account no\.?|bank account|bank account no\.?|رقم الحساب|الآيبان|الحساب)$/,
  // (a freight invoice's charges in the country of import after arrival, as forwarders bill them: the destination's
  // terminal handling, the delivery order, delivery and haulage there, clearance, storage; never the freight or the
  // origin's handling, which are the freight to the port; audit 228 KDL-01)
  afterImport: /^(dthc|d thc|thc (at )?(destination|pod|kuwait)|destination thc|destination (terminal )?handling( charges?)?|terminal handling( charges?)? (at )?(destination|pod|kuwait)|destination charges|delivery order( fee| fees| charges?)?|d[./]?o\.? (fee|fees|charges?)|local delivery( charges?)?|delivery( charges?)? (in|to|within) kuwait|inland (delivery|haulage|trucking|transport)( charges?)?|(destination|local) (trucking|haulage|transport|delivery)( charges?)?|customs clearance( charges?| fees?)?|clearance (charges?|fees?)|port (charges|dues) (at )?(destination|pod|kuwait)|(destination )?storage( charges?)?|demurrage( charges?)?|detention( charges?)?|رسوم المناولة في ميناء الوصول|رسوم إذن التسليم|رسوم التسليم|رسوم التوصيل|رسوم التخليص( الجمركي)?|رسوم التخزين)$/,
  // (as insurers print it: "Premium paid", "Premium amount", "Net premium"; R19, D257)
  premium: /^(premium|insurance premium|premium paid|premium amount|premium charged|net premium|total premium|قسط التأمين|القسط)$/,
  verifyRef: /^(verification code|verification no\.?|security code)$/,
  // (the day an inspection report's goods were inspected: KUCAS)
  inspectedAt: /^(date of inspection|inspection date|inspected on|date inspected|inspection carried out on|date of examination|تاريخ الفحص|تاريخ المعاينة)$/,
  produced: /^(produced|production|date produced|prod\.? date|production date|date of production|produced on|manufactured on|manufacturing date|date of manufacture|slaughter date|date of slaughter|slaughtered on|latest production|latest production date|latest date of production|produced up to)$/,
  effective: /^(effective (date|from)|cover (effective|commences)( from)?|insurance effective( from)?|attachment date|risk attaches( from)?|date cover attaches|period of cover from)$/,
  buyerName: /^(sold to|bill to|billed to|invoice to|invoiced to|buyer|the buyer|buyer \/ consignee|buyer and consignee|buyer \/ applicant|messrs\.?|customer|importer|acheteur|käufer|comprador|alıcı|المشتري|المستورد|اسم المستورد|العميل|السادة)$/,
  creditRef: /^((documentary )?credit (no|number|ref)\.?|l\/c (no|number|ref)\.?|lc (no|number)\.?|letter of credit (no|number)\.?|documentary credit|l\/c|credit ref(erence)?\.?)$/,
  originals: /^(originals issued|originals|no\.? of originals?( issued)?|number of originals?( issued)?|no\.? of original (b\/?ls?|bs\/l|bills?( of lading)?)( issued)?|number of original (b\/?ls?|bs\/l|bills?( of lading)?)( issued)?|original (b\/?ls?|bills? of lading) issued|عدد الأصول|عدد النسخ الأصلية|عدد السندات الأصلية)$/,
  marks: /^(marks|shipping marks|marks (&|and) (nos?\.?|numbers)|marks ?\/ ?nos?\.?|marks & no\.?|marques|marques et numéros|markierungen?|marcas|العلامات|علامات الشحن)$/,
};
/** The voyage an insurance document covers, as it words it: "Voyage: from Ningbo to Shuwaikh", "From", "To". */
/** A port or airport of loading by its own name, read before a place of receipt or of taking over where both are printed. */
const POL_PORT = /^(port of loading|loading port|pol|airport of departure|port de chargement|verladehafen|puerto de carga|yükleme limanı|ميناء الشحن)$/;
/** Where a multimodal bill's carriage ends, the place its form asks ("Place of delivery", entry.tsx, by land): read before
 *  the port of discharge its sea leg ends at where both are printed (a FIATA multimodal bill to a border post through a
 *  GCC port; manual run 8, M121: "Dammam (King Abdulaziz Port)" was read for "Nuwaiseeb border post"). */
const POD_DELIVERY = /^(place of delivery|place designated for delivery|place of delivery of the goods|final place of delivery|مكان التسليم)$/;
/** The types whose carriage ends at their place of delivery, the place their form asks (catalog.ts M-FBL: by land only). */
const ENDS_AT_DELIVERY: DocType[] = ["FBL"];
/** the bill's box for the port of transhipment, as bills of lading print it */
const TRANSHIP = /^(port of trans{1,2}hipment|trans{1,2}hipment port|place of trans{1,2}hipment|ميناء المسافنة)$/;
const VOYAGE: Record<"pol" | "pod", RegExp> = {
  pol: /^(from|voyage from|sailing from|shipped from|conveyance from|voyage at and from|at and from|place of loading|port of loading)$/,
  pod: /^(to|voyage to|destination|final destination|place of destination|port of discharge|port of destination)$/,
};
/** The voyage in one box: "Voyage: Nansha, Guangzhou, China to Shuwaikh Port, Kuwait" ("from" before it, "via" after) */
/** A voyage written into the vessel's box: its name, then "voyage", "voy." or "V." and the voyage's number. */
const VOYAGE_IN = /^(.*?\p{L}.*?)[,;]?\s+(?:voyage|voy\.?|v\.)\s*(?:no\.?\s*)?([A-Z0-9][A-Z0-9/-]{1,11})$/iu;
const VOYAGE_ONE = /^(voyage|voyage covered|voyage insured|transit|route|journey|from \/ to|from - to|conveyance|conveyance and voyage|vessel and voyage|per conveyance)$/;
// (a voyage in legs, "Duisburg by road to Hamburg, by sea to Dammam, by road to Nuwaiseeb border, Kuwait": from its first
// place to its last, each without the way it goes; manual run M11 F107 read "Duisburg by road")
const voyageSplit = (s: string) => {
  const m = /^(?:(?:at and )?from\s+)?(.+?)\s+to\s+(.+?)(?:,?\s+via\s+.*)?[.,;]?$/i.exec(s.replace(/\s+/g, " ").trim());
  if (!m) return undefined;
  const legs = m[2].split(/,?\s+(?:by\s+(?:road|sea|air|rail|truck|vessel)\s+)?to\s+/i), way = /,?\s+by\s+(?:road|sea|air|rail|truck|vessel)$/i;
  // (the conveyance a certificate names with its voyage is no place: "PEARL CANTON V.046W, Nansha to Shuwaikh Port",
  // "Busan to Shuwaikh Port, Kuwait, per HMM PROMISE 0126W"; manual run M2 F31)
  return { pol: m[1].replace(way, "").replace(/^[A-Z0-9 .'-]*\d[A-Z0-9 .'-]*,\s*/, "").replace(/,$/, ""), pod: legs[legs.length - 1].replace(way, "").replace(/,?\s+per\s+.*$/i, "") };
};
const NUMBER: Record<EntryKind, RegExp> = {
  invoice: /^((commercial |tax |export |proforma |pro forma )?invoice ?(no|nr|num|number|#|ref|reference|id)\.?|(pro ?forma|p\/?i) ?(no|nr|number|#)\.?|inv\.? ?(no|#)\.?|facture no|no de facture|numéro de facture|rechnung no|rechnung nr\.?|rechnungsnr\.?|rechnungsnummer|rechnungs-nr\.?|factura no|número de factura|fatura no|fatura numarası|رقم الفاتورة)$/,
  // (and a weight certificate's or weight list's own number: in bulk it stands for the packing list)
  packing: /^(packing list (no|nr|number)\.?|p\/l no\.?|packing list ref\.?|(weight (certificate|list|note) |certificate )(no|nr|number)\.?|رقم قائمة التعبئة|رقم القائمة|رقم الشهادة)$/,
  origin: /^((certificate|reference) (no|number)\.?|no\.?|certificate no|رقم الشهادة)$/,
  transport: /^((b\/l|bl|bill of lading|house b\/l|house bill of lading|hb\/l|hbl|awb|air waybill|house air waybill|house awb|waybill|cmr|(cmr |international |road )?consignment note|sea waybill|hawb|mawb|fbl|mtd|multimodal (transport )?(bill of lading|document)) ?(no|nr|number|#)\.?|b\/l|awb|mawb|hawb|رقم البوليصة|رقم بوليصة الشحن|رقم سند الشحن|رقم السند|رقم سند النقل)$/,
  transit: /^((tir )?carnet (no|nr|number)\.?|tir (no|number)\.?|no\.?|رقم الدفتر)$/,
  certificate: /^((certificate|report|permit|licence|license|approval|authori[sz]ation|consent) (no|number)\.?|no\.?|number|رقم الشهادة|رقم التصريح|رقم الإذن|رقم التقرير|الرقم)$/,
  paper: /^((licence|license|registration|certificate|membership) (no|number)\.?|no\.?|number|الرقم)$/,
  credit: /^((documentary )?credit (no|number)\.?|l\/c (no|number)\.?|lc (no|number)\.?)$/,
  charges: /^((invoice|policy|certificate|debit note) (no|number)\.?)$/,
};
/** A type's own number label, where its form's kind reads another's (an export declaration reads its goods as an invoice
 * does, but its number is the declaration's, printed as the authority's form prints it, never the invoice's it lists:
 * "Certificate no." on R19's, D257). */
const TYPE_NO: Partial<Record<DocType, RegExp>> = {
  // (the bank's request, or what it sends in its place where it finances the goods, as catalog.ts names it: its trust
  // receipt, its Murabaha contract; beside the labels any document prints its number under, GENERIC_NO)
  BANKADV: /^((trust receipt|murabaha contract|contract|advice|request|collection|bill) (no|nr|number|#)\.?)$/,
  // (a safety data sheet carries no number of its own: it is named by its revision, beside its date, as REACH Annex II
  // section 0 and GHS Annex 4 have it; run C9)
  SDS: /^((m?sds) (no|nr|number|#)\.?|revision( (no|nr|number))?\.?|rev\.?( no\.?)?|version( (no|nr|number))?\.?|رقم الإصدار|رقم المراجعة|الإصدار)$/,
  // (a foreign company's registry extract: its number as its registry prints it, under the registry's own label; Italy's
  // Registro delle Imprese numbers a company by its codice fiscale, never by the chamber's REA, which is a second
  // register's: run C10)
  // (never the extract's own certificate number, its serial: the company is numbered by its register, run C15)
  EXTRACT: /^((licence|license|registration|membership|company|registry|register|commercial registration|cr) (no|nr|number)\.?|no\.?|number|company registration number|codice fiscale( \/ partita iva)?|partita iva( \/ codice fiscale)?|c\.?f\.?|numero (di )?iscrizione( al registro( delle)? imprese)?|n\.? iscrizione|handelsregister(nummer)?|registernummer|hr[ab]( nr\.?)?|siren|(n° |numéro )?siren|rcs|(n° |numéro )?rcs|numéro d'immatriculation|immatriculation|cif|nif|número de registro|kvk[- ]nummer|ticaret sicil (no|numarası)|mersis no|unified social credit code|cin|corporate identity number|nire|cnpj|رقم السجل التجاري|رقم القيد|الرقم)$/,
  EXPORTDECL: /^((export |customs |shipping )?(declaration|certificate|bill|entry|permit) (no|nr|num|number|#)\.?|declaration ref(erence)?\.?|shipping bill|رقم البيان|رقم بيان التصدير|رقم الشهادة)$/,
};
/** a table's total row, as it starts: "Total", "الإجمالي", "المجموع" */
const TOTAL_ROW = /^(total\b|الإجمالي|المجموع)/i;
const ORIGIN_LABEL = /^(country of origin|origin|made in|origin of goods|pays d'origine|ursprungsland|país de origen|menşe ülkesi|بلد المنشأ)$/;
/** the headings of a document's parties and blocks, which are labels too (a value is never one) */
const BLOCK = /^(shipper|exporter|seller|seller \/ exporter|shipper \/ exporter|consignee|buyer|sold to|bill to|ship to|notify|notify party|also notify|applicant|beneficiary|advising bank|issuing bank|carrier|agent|marks|shipping marks|marks and numbers|transport|invoice|freight|payment|payment terms|containers|models|result|terms of payment|purchase order no\.?|po no\.?|order no\.?|customer no\.?|tax id|vat no\.?|tax id\/vat no\.?|reason for export|booking no\.?|export references|contact name|telephone no\.?|e-mail|email|iban|swift|bank|الشاحن|المصدر|البائع|المرسل إليه|المرسل اليه|المستلم|المشتري|المستورد|الطرف المخطر|جهة الإخطار|الناقل|الوكيل|الوكيل الملاحي|العلامات|علامات الشحن|الحاويات)$/;
const ALL = [...Object.values(LABEL), ...Object.values(NUMBER), ...Object.values(TYPE_NO), ORIGIN_LABEL, BLOCK];
/** a label Sila knows (not just any words before a colon) */
const known = (s: string) => ALL.some((re) => fits(re!, s)) || !!columnOf(s);
const labelish = (s: string) => ALL.some((re) => fits(re!, s)) || /:\s*$/.test(s);
/** a row of headings: two or more of its cells are labels */
const heading = (r: Row) => r.cells.filter((c) => labelish(c.s) || columnOf(c.s)).length >= 2;

/** The cell under a heading, in the rows that follow it on the page, and (with `more`) the lines it runs on to. */
/** The cell under a heading, in the rows that follow it on the page, and (with `more`) the lines it runs on to. */
function under(rows: Row[], at: number, h: Cell, more: boolean): { s: string; c: number; x0: number; ran: boolean; first: string; list?: boolean } | undefined {
  for (let r = at + 1; r < Math.min(rows.length, at + 4) && rows[r].page === rows[at].page; r++) {
    if (heading(rows[r])) return undefined;
    const c = rows[r].cells.filter((x) => overlap(x, h) > 0 || Math.abs(x.x0 - h.x0) < 12).sort((x, y) => overlap(y, h) - overlap(x, h))[0];
    if (!c) continue;
    if (labelish(c.s)) return undefined;
    let s = c.s, sure = c.c;
    if (more) for (let n = r + 1; n < Math.min(rows.length, r + 6) && rows[n].page === rows[r].page && !heading(rows[n]); n++) {
      // (two lines more, or as long as the value hangs on a word that joins it to the next: a voyage in legs, "Duisburg by
      // road to" / "Hamburg, by sea to" / "Dammam, by road to" / "Nuwaiseeb border, Kuwait"; manual run M11 F107)
      if (n >= r + 3 && !/(\b(to|and|of|via|per)|,)$/i.test(s.trim())) break;
      // (it runs on right below: a line after a gap is the next block's)
      if (Math.abs(rows[n].y - rows[n - 1].y) > 1.8 * rows[n - 1].h) break;
      // a line that runs on: its cells all sit under the value row's cells, and one under this heading
      const next = rows[n].cells.find((x) => overlap(x, c) > 0 || Math.abs(x.x0 - c.x0) < 4);
      // (another field's label under it ends it: "Place of delivery" under the place of taking over)
      if (!next || labelish(next.s) || rows[n].cells.length > rows[r].cells.length || !rows[n].cells.every((x) => rows[r].cells.some((y) => overlap(x, y) > 0))) break;
      // (a reference broken at its hyphen or slash joins up; a spaced slash keeps its space: "AL-SANABEL / KUWAIT /" over "CHICKEN")
      s = /\S[-/]$/.test(s) ? s + next.s : `${s} ${next.s}`;
      sure = Math.min(sure, next.c);
    }
    // a reference with two more under it in its column is one of a list (a table's "Number" column, the documents a
    // trust receipt releases, each with its own), not its label's one value: read as found by its place, for the sender
    // to confirm (manual run E7: a trust receipt's number read, as sure, as the invoice's under "Number")
    const list = s === c.s && reference(s) && [1, 2].every((k) => {
      const n = rows[r + k];
      return !!n && n.page === rows[r].page && n.cells.some((x) => Math.abs(x.x0 - c.x0) < 4 && reference(x.s) && !labelish(x.s));
    });
    return { s, c: sure, x0: c.x0, ran: s !== c.s, first: c.s, ...(list ? { list } : {}) };
  }
  return undefined;
}

/**
 * The value printed with a label: "Label: value" in one cell, the cell beside it, or the cell under it in a row of
 * headings; the first that passes `ok` (a document's number has a figure in it, say). No surer than the text it was
 * read from: a value an OCR read from a scan carries the OCR's own score.
 */
/** the words of a street address after its house number ("No. 7 Lecong Furniture Avenue, Shunde District") */
const ADDRESS = /\b(avenue|ave|street|str|st|road|rd|lane|ln|boulevard|blvd|way|drive|building|bldg|block|floor|district|industrial|estate|zone|park|plaza|tower|village|town)\b\.?/i;
function* everyLabeled(rows: Row[], re: RegExp, more = false, ok: (s: string) => boolean = () => true): Generator<Found> {
  for (const [r, row] of rows.entries()) for (const [i, cell] of row.cells.entries()) {
    const m = /^(.{2,45}?)\s*[:：]\s*(.+)$/.exec(cell.s);
    if (m && fits(re, m[1])) { if (ok(m[2].trim())) yield { s: m[2].trim(), conf: Math.min(0.95, cell.c), way: "box", label: m[1], rest: row.cells.slice(i + 1).map((c) => c.s) }; continue; }
    if (!fits(re, cell.s)) {
      // (a sentence is no label and value: "Our bank details are given only on this proforma and never change by
      // e-mail. Please call us…" names no bank; manual run 9, M131)
      if (/\p{Ll}{3,}[.!?]\s+\p{Lu}\p{Ll}/u.test(cell.s)) continue;
      // "Vessel voy no. 52W": a label and its value in one run without a colon (as an OCR often reads it)
      const words = cell.s.split(/\s+/);
      for (let n = Math.min(5, words.length - 1); n >= 1; n--) {
        const lab = words.slice(0, n).join(" "), val = words.slice(n).join(" ");
        if (!fits(re, lab) || known(val)) continue;
        // "Date of inspection": a longer label its first word starts, not that word's label and value; the value under it
        // is the longer label's (an inspection report's issue date read as the day it inspected)
        if (!/\d/.test(val) && /^(of|for|and|in|on|at|from|to|by)\s/i.test(val)) break;
        // "No. 7 Lecong Furniture Avenue": a house number and its street, an address line, not a label and its value (R22c)
        if (/^\d+[a-z]?,?\s+\S/i.test(val) && ADDRESS.test(val)) break;
        const below = under(rows, r, cell, more);
        // "Buyer / consignee": two labels joined, not a label and its value; the value is under them
        if (/^[/&]/.test(val)) { if (below && ok(below.s)) yield { s: below.s, conf: Math.min(0.85, below.c), way: below.ran ? "runOn" : "box", label: cell.s }; break; }
        // a reference broken at its hyphen runs on under it ("Documentary credit STB-" over "ILC-26-007402")
        if (/-$/.test(val) && below && ok(val + below.s)) { yield { s: val + below.s, conf: Math.min(0.85, cell.c, below.c), way: "runOn", label: lab, inRun: true }; break; }
        if (ok(val)) yield { s: val, conf: Math.min(0.85, cell.c), way: "runOn", label: lab, inRun: true, read: cell.c };
        // (a bare preposition whose words aren't its value, "to the order of the buyer", labels nothing under it either:
        // manual run M11 F107 took the next box, "Claims payable at", for the voyage's end)
        // (nor one whose words are a label and value of their own, "Issued by agent: Emilia Air Cargo Srl": the line under
        // it, "IATA 38-4 3116/0042", is no value of its label: manual run M7 F73)
        else if (/^(to|from|at|by)$/i.test(lab) || /^[^:：]{2,30}[:：]\s*\S/.test(val)) break;
        // the value under it, too ("Vessel voy no. 52W" over the vessel's name)
        if (below && ok(below.s)) yield { s: below.s, conf: Math.min(0.85, below.c), way: "runOn", label: lab, inRun: true };
        break;
      }
      continue;
    }
    // in a row of headings, the value is under its heading; in a row of label and value, beside it
    const next = row.cells[i + 1], beside = next && !labelish(next.s) && !columnOf(next.s) && !/^.{2,45}?\s*[:：]\s*\S/.test(next.s) ? { s: next.s, c: next.c } : undefined;
    const below = under(rows, r, cell, more);
    // the cell beside it in another block of the page ("Invoice number:" on the left, an address line on the right)
    // is the other block's: the value is the one under the label
    const far = !!next && next.x0 - cell.x1 > 8 * row.h && /[:：]\s*$/.test(cell.s);
    // a form of boxes (a bill of lading's): the label at the top of its box, the value starting under it
    // (not a credit's table of fields, each row its SWIFT tag, its label and its value: the value is beside it, and the
    // cell under it the next field's label, "Partial shipments" under "Available with"; audit DR-07)
    const tagged = i > 0 && /^:?\d{2}[A-Z]?:?$/.test(row.cells[i - 1].s.trim());
    const boxed = !tagged && !!below && !/[:：]\s*$/.test(cell.s) && Math.abs(below.x0 - cell.x0) < 12 && !!next && next.x0 - cell.x1 > 3 * row.h;
    const v = (heading(row) || far || boxed ? [below, beside] : [beside, below]).find((x) => x && ok(x.s));
    if (v) yield { s: v.s, conf: Math.min(heading(row) || v !== beside ? 0.95 : 0.92, v.c), way: v !== beside && below?.ran ? "runOn" : v !== beside && below?.list ? "place" : "box", ...(v !== beside && below?.ran ? { first: below.first } : {}), label: cell.s, rest: v === beside ? row.cells.slice(i + 2).map((c) => c.s) : [] };
  }
}
const labeled = (rows: Row[], re: RegExp, more = false, ok?: (s: string) => boolean): Found | undefined => everyLabeled(rows, re, more, ok).next().value ?? undefined;
/** The way a value taken from what was found came: one cut back to its box's first line was printed there whole. */
const wayOf = (f: Found, v: string): Way => (f.first !== undefined && v.trim() === f.first.trim() ? "box" : f.way);
/** how sure the words a phrase found in the text were read (an OCR's; a PDF's own text is sure): its line's least sure */
const sureOf = (rows: Row[], phrase: string) => {
  const row = rows.find((x) => x.text.replace(/\s+/g, " ").includes(phrase.replace(/\s+/g, " ").trim()));
  return row ? Math.min(...row.cells.map((c) => c.c)) : 1;
};
/** A company's name the line broke before its legal form ("Al-Kharj Dairy Industries" over "Co."): the form runs on. */
/** a name's last line, run on from the line above: its legal form, with at most two capitalised words before it
 * ("Cosmétiques SAS" under "Maison Lumière") */
const formLine = (x: string) => { const w = x.trim().split(/\s+/); return w.length <= 3 && endsInForm(x) && w.slice(0, -1).every((y) => /^\p{Lu}/u.test(y)); };
/** what a run-on added is only a legal form ("W.L.L."): the name is as sure as the line it ran on from */
const formOnly = (was: string, now: string) => { const more = now.trim().slice(was.trim().length).trim(); return !!more && !/\s/.test(more) && endsInForm(more); };
// (a name that ends in a legal form takes a second one the line broke before: "Gulf Horizon Trading Co." over "W.L.L.",
// as Kuwaiti names carry both; run C11)
// (and a name whose second line ends it in a word only a firm's name ends in, "Al-Yamamah Plastic" over "Industries
// Factory": capitalised words, no figure or comma, as an address line has; simulation SIM-S2-204)
const FIRM_END = /^(factory|factories|industries|industry|company|establishment|est\.?|trading|group|mills?|works|plant|corporation|manufacturing|enterprises?|industrial)$/i;
const nameLine = (x: string) => { const w = x.trim().split(/\s+/); return w.length <= 3 && !/[\d,;:@]/.test(x) && w.every((y) => /^\p{Lu}/u.test(y)) && FIRM_END.test(w[w.length - 1]); };
function formRunOn(rows: Row[], s: string): string {
  const formed = endsInForm(s);
  for (const [r, row] of rows.entries()) {
    const c = row.cells.find((x) => x.s.trim() === s.trim());
    if (!c) continue;
    const n = rows[r + 1]?.page === row.page ? rows[r + 1].cells.find((x) => Math.abs(x.x0 - c.x0) < 4) : undefined;
    if (n && !formed && nameLine(n.s)) {
      // (the name's second line, then its legal form on a third where the line broke again)
      const m = rows[r + 2]?.page === row.page ? rows[r + 2].cells.find((x) => Math.abs(x.x0 - c.x0) < 4) : undefined;
      return m && formLine(m.s) && !endsInForm(n.s) ? `${s.trim()} ${n.s.trim()} ${m.s.trim()}` : `${s.trim()} ${n.s.trim()}`;
    }
    return n && (formed ? !/\s/.test(n.s.trim()) && endsInForm(n.s) : formLine(n.s)) ? `${s.trim()} ${n.s.trim()}` : s;
  }
  return s;
}
/** a document's own number or reference: a short run with a figure in it (not a sentence that mentions one) */
/** the words that name a government office or a chamber, the issuer of a licence or a certificate */
/** a document's title, not a name: "Marine Cargo Insurance Certificate", "Certificate of Insurance", "Open Cover Policy" */
const titleCell = (s: string) => /^([\p{L}-]+\s+){0,5}(certificate|policy|cover note)$/iu.test(s.trim()) || /^(certificate|policy) of\b/i.test(s.trim());
/** A line of an address: a street, a building or a box (ADDRESS), or a number among its words. */
const addressLine = (s: string) => ADDRESS.test(s) || /\bp\.?\s?o\.?\s*box\b/i.test(s) || /\p{L}.*\b\d+\b/u.test(s);
/** A carrier's or forwarder's name, as its letterhead prints it. */
const CARRIER = /\b(lines?|shipping|maritime|marine|container|navigation|logistics|freight|forwarding|express|airways|airlines?|air cargo|cargo|transport|carriers?|haulage|hauliers?|trucking|chartering|charterers?|shipbrokers?|shipbroking|shipowners?|tankers?)\b/i;
const AUTHORITY = /\b(ministry|authority|administration|chamber|council|directorate|department|customs|municipality|agency|bureau|commission|central bank|court|registry|registrar|ihk|handelskammer|kammer|chambre|c[aá]mara|camera|odas[ıi]|cci)\b/i;
/** a certifying body by its name ("Gulf Halal Certification Centre", "Halal Development Corporation", "Bureau of
 * Inspection Services"): a letterhead's issuer as a ministry or a chamber is; the producer named lower down never is
 * (manual run 6, M90: a halal certificate read as issued by its producer) */
const CERTIFIER = /\b(certification|accreditation|inspection|testing)\s+(centre|center|body|bureau|services?|council|company|authority|institute|agency|board|department|division|corporation)\b|\bhalal\s+(\w+\s+)?(centre|center|council|authority|institute|agency|board|department|division|services?|committee|foundation|association|corporation)\b/i;
/** a statement, not a name: "This certifies that…", "We hereby declare…", "The goods were inspected…" */
const SENTENCE = /^(this|these|we|it is|the undersigned|hereby)\b|\b(is|are|was|were|has been|have been|certif(y|ies)|declare[sd]?)\b.*\.$/i;
/** a certificate's certification box, by its heading ("13. Certification", "Certification by the issuing authority") */
const CERTIFIED = /^(certification|certification by the issuing authority|certificate of the issuing authority|certified by|visa of the issuing authority|attestation)( \(.*\))?$/;
/**
 * A certificate of origin's certification box, lower down than the exporter at its head: the chamber or office it
 * names, and the date it was certified on, from the lines under its heading on its side of the page (up to the next
 * numbered box).
 */
function certification(rows: Row[]): { by?: Cell; date?: Parsed } | undefined {
  const at = rows.findIndex((x) => x.cells.some((c) => fits(CERTIFIED, c.s)));
  if (at < 0) return undefined;
  const h = rows[at].cells.find((c) => fits(CERTIFIED, c.s))!, box: Cell[] = [];
  for (const row of rows.slice(at + 1, at + 10)) {
    if (row.page !== rows[at].page) break;
    const c = row.cells.find((x) => Math.abs(x.x0 - h.x0) < 6);
    if (!c) continue;
    if (/^\d{1,2}[.)]\s+\p{L}/u.test(c.s)) break;
    box.push(c);
  }
  // (its name, not the sentence that certifies: "It is certified that the declaration of the exporter is correct")
  const by = box.find((c) => AUTHORITY.test(c.s) && !/^(it is|we|the undersigned|certified|hereby|stamp|signature)\b/i.test(c.s.trim()) && !/[:：]/.test(c.s));
  const dated = box.map((c) => ({ c, d: dateIn(c.s) })).find((x) => x.d);
  return { by, date: dated ? { s: dated.d!.s, conf: Math.min(dated.d!.conf, dated.c.c) } : undefined };
}

const reference = (s: string) => /\d/.test(s) && s.length <= 40 && s.trim().split(/\s+/).length <= 4;

// ---------------------------------------------------------------- values with their own checks

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** month names in the languages invoices to the Gulf are printed in (English by their first three letters) */
const MONTH_NAMES: Record<string, number> = Object.fromEntries(([
  ["janvier", "januar", "enero", "ocak", "يناير", "كانون الثاني"], ["février", "fevrier", "februar", "febrero", "şubat", "subat", "فبراير", "شباط"],
  ["mars", "märz", "maerz", "marzo", "mart", "مارس", "آذار"], ["avril", "abril", "nisan", "أبريل", "ابريل", "نيسان"],
  ["mai", "mayo", "mayıs", "mayis", "مايو", "أيار"], ["juin", "juni", "junio", "haziran", "يونيو", "حزيران"],
  ["juillet", "juli", "julio", "temmuz", "يوليو", "تموز"], ["août", "aout", "agosto", "ağustos", "agustos", "أغسطس", "آب"],
  ["septembre", "septiembre", "eylül", "eylul", "سبتمبر", "أيلول"], ["octobre", "oktober", "octubre", "ekim", "أكتوبر", "اكتوبر", "تشرين الأول"],
  ["novembre", "noviembre", "kasım", "kasim", "نوفمبر", "تشرين الثاني"], ["décembre", "decembre", "dezember", "diciembre", "aralık", "aralik", "ديسمبر", "كانون الأول"],
] as string[][]).flatMap((names, i) => names.map((n) => [n, i + 1])));
const monthOf = (w: string) => { const t = w.toLowerCase().replace(/\.$/, ""); return MONTH_NAMES[t] ?? (MONTHS.indexOf(t.slice(0, 3)) + 1 || undefined); };
/** A real calendar day only: "31/02/2026" or "29/02/2027" is no date (audit CR4-005). */
const iso = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && new Date(Date.UTC(y, m - 1, d)).getUTCDate() === d ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : undefined);
/** A date as printed, in the forms documents use: sure unless its day and month could be read either way. */
/**
 * A batch's date printed by its month alone ("Mar 2027", "03/2027", "2027-03"), as medicines print theirs: an expiry is
 * the month's last day (the pharmacopoeias' rule for a month-year expiry), a manufacture its first; a full date is read
 * as it is (run C11: "mfd. Mar 2027, exp. Feb 2030" left for the supplier to type).
 */
export function batchDateIn(text: string, end: boolean): Parsed | undefined {
  const day = dateIn(text);
  if (day) return day;
  const at = (y: number, m: number) => (m >= 1 && m <= 12 ? iso(y, m, end ? new Date(Date.UTC(y, m, 0)).getUTCDate() : 1) : undefined);
  const named = /(?<![\p{L}\d])([\p{L}]{3,10})\.?[\s,-]+(\d{4})\b/u.exec(text), num = /(?<![\d./-])(\d{1,2})[./-](\d{4})\b|\b(\d{4})-(\d{1,2})(?![\d./-])/.exec(text);
  const v = named && monthOf(named[1]) ? at(+named[2], monthOf(named[1])!) : num ? (num[1] ? at(+num[2], +num[1]) : at(+num[3], +num[4])) : undefined;
  return v ? { s: v, conf: 0.9 } : undefined;
}
export function dateIn(text: string): Parsed | undefined {
  const s = text.replace(/\s+,/g, ",");
  // (a Hijri date is no Gregorian day: a year before 1900, or one marked هـ, H or AH, is passed over for the next date
  // in the text, the Gregorian one Gulf papers print beside it; audit DR-09; with none beside it, read last below)
  const hijri = (y: number, m: RegExpExecArray) => y < 1900 || /^\s*(هـ|ه(?!\p{L})|H\b|AH\b|A\.H\.)/u.test(s.slice(m.index + m[0].length));
  const each = (re: RegExp, read: (m: RegExpExecArray) => Parsed | undefined) => {
    for (const m of s.matchAll(new RegExp(re.source, `${re.flags}g`))) { const v = read(m as RegExpExecArray); if (v) return v; }
    return undefined;
  };
  return each(/\b(\d{4})[-./](\d{1,2})[-./](\d{1,2})\b/, (m) => { const v = hijri(+m[1], m) ? undefined : iso(+m[1], +m[2], +m[3]); return v ? { s: v, conf: 1 } : undefined; })
    // "08 Oct 2026", "7. Mai 2014", "02 Juillet 2015", "12 مارس 2026"
    ?? each(/(?<![\d.])(\d{1,2})\.?[\s-]+([\p{L}]{3,10})\.?[\s,-]+(\d{4})\b/u, (m) => { const v = monthOf(m[2]) && !hijri(+m[3], m) ? iso(+m[3], monthOf(m[2])!, +m[1]) : undefined; return v ? { s: v, conf: 1 } : undefined; })
    // "October 8, 2026", "August 3 , 2014"
    ?? each(/(?<![\p{L}])([\p{L}]{3,10})\.?\s+(\d{1,2}),?\s+(\d{4})\b/u, (m) => { const v = monthOf(m[1]) && !hijri(+m[3], m) ? iso(+m[3], monthOf(m[1])!, +m[2]) : undefined; return v ? { s: v, conf: 1 } : undefined; })
    ?? each(/\b(\d{1,2})([./-])(\d{1,2})\2(\d{4})\b/, (m) => {
      const a = +m[1], b = +m[3], y = +m[4];
      if (hijri(y, m)) return undefined;
      // day first, as most of the world writes it; sure only when one of the two can't be a month
      if (a > 12) { const v = iso(y, b, a); return v ? { s: v, conf: 1 } : undefined; }
      if (b > 12) { const v = iso(y, a, b); return v ? { s: v, conf: 1 } : undefined; }
      const v = iso(y, b, a); return v ? { s: v, conf: a === b ? 1 : 0.6 } : undefined;
    })
    // a two-digit year ("19/07/00"): read day first, and always for the sender to check
    ?? each(/\b(\d{1,2})([./-])(\d{1,2})\2(\d{2})\b/, (m) => {
      const a = +m[1], b = +m[3], y = +m[4] + (+m[4] < 70 ? 2000 : 1900);
      const v = b > 12 ? iso(y, a, b) : iso(y, b, a);
      return v ? { s: v, conf: 0.6 } : undefined;
    })
    // a paper dated in the Hijri calendar only (Saudi and Gulf certificates and registrations): its Gregorian day by Umm
    // al-Qura, for the sender to check, never left unread nor read 578 years back (audit 228 KDR-09)
    ?? each(/\b(\d{4})[-./](\d{1,2})[-./](\d{1,2})\b/, (m) => { const v = fromHijri(+m[1], +m[2], +m[3]); return v ? { s: v, conf: 0.6 } : undefined; })
    ?? each(/\b(\d{1,2})([./-])(\d{1,2})\2(\d{4})\b/, (m) => { const v = fromHijri(+m[4], +m[3], +m[1]); return v ? { s: v, conf: 0.6 } : undefined; });
}
/** An amount as printed: "24,400.00", "15.960,50", "80 040". */
const POUNDS_ANY = /\d\s*(?:lbs?|pounds?)\.?(?![\p{L}\d])(?!\s*sterling)/iu;
const POUNDS = /\d[\d,. ]*?\s*(?:lbs?|pounds?)\.?(?![\p{L}\d])/iu, KILOS = /\d[\d,. ]*?\s*(?:kgs?|kilos?|kilograms?|kilogrammes?)\.?(?![\p{L}\d])/iu;
/** A weight in kilograms: a figure printed in tonnes ("5,000.000 t", "5,000 MT", "metric tonnes") is a thousand each. */
export function kgIn(s: string): number | undefined {
  // a figure in pounds is converted (1 lb = 0.45359237 kg); one printed in both units is read in kilograms ("11,000 KGS /
  // 24,251 LBS"); a weight from a document in pounds is never read as sure (readWithRules: audit DR-06)
  const lb = POUNDS.exec(s);
  if (lb) {
    const kg = KILOS.exec(s);
    if (kg) return amountIn(kg[0]);
    const n = amountIn(lb[0]);
    return n === undefined ? undefined : Math.round(n * 0.45359237 * 1000) / 1000;
  }
  const n = amountIn(s);
  return n !== undefined && /^[^\d]*\d[\d,. ]*?\s*(?:t|mt|tonnes?|tons?|metric (?:tonnes?|tons?))\.?(?![\p{L}\d])/iu.test(s) ? Math.round(n * 1e6) / 1e3 : n;
}
/**
 * How a document writes its thousands, read once from all its text (audit DR-02): "dot" where it writes "1.234,50" and
 * never "1,234.50", "comma" the other way, undefined where it shows neither. readWithRules sets it while it reads the
 * document's rows (synchronously), so a weight "21.610" on a page that writes its thousands with a dot is 21,610.
 */
export function thousandsWay(text: string): "dot" | "comma" | undefined {
  const dot = /\d{1,3}(?:\.\d{3})+,\d{1,2}(?!\d)/.test(text), comma = /\d{1,3}(?:,\d{3})+\.\d{1,2}(?!\d)/.test(text);
  return dot && !comma ? "dot" : comma && !dot ? "comma" : undefined;
}
let thousandsDot = false;
/** A figure "21.610": a dot and three digits, read as a decimal unless the document writes its thousands with a dot. */
export const AMBIGUOUS = /(?<![\d.,'’])\d{1,3}\.\d{3}(?![\d.,'’])/g;
/** A labelled value that is an amount, never the line of prose under its label ("Total freight" over "Freight as per
 * charter party, payable within 5 banking days" read 5; manual run 7, M111), nor the next heading beside it ("Insured
 * value | Cover": run C25). Every amount read by its label takes it. */
const isAmount = (x: string) => amountIn(x) !== undefined && /^\s*(?:[A-Z]{3}\s*)?[\d][\d,.\s']*(?:\s*[A-Z]{3})?\s*$/.test(x);
export function amountIn(s: string): number | undefined {
  // a scan's figures as an OCR may misread them: a letter O for a zero, an l or I for a one, inside a number ("3,2O0")
  s = s.replace(/(?<=\d[,.]?)[Oo]+(?=[\d,.\s]|$)/g, (m) => "0".repeat(m.length)).replace(/(?<=\d[,.]?)[lI|]+(?=[\d,.\s]|$)/g, (m) => "1".repeat(m.length));
  // amounts grouped the Indian way (lakh and crore: "1,50,000.00", "12,34,567.89") and the Swiss way ("1'234.50"): their
  // separators dropped, so the figure isn't read as a fraction of itself (audit DR-01)
  s = s.replace(/(?<![\d,])-?\d{1,3}(?:,\d{2})+,\d{3}(?![\d,])/g, (m) => m.replace(/,/g, "")).replace(/(?<![\d'’])\d{1,3}(?:['’]\d{3})+(?![\d'’])/g, (m) => m.replace(/['’]/g, ""));
  // (a dot between thousands, on a document that writes them so: "21.610" is 21,610)
  if (thousandsDot) s = s.replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?![\d.])/g, (m) => m.replace(/\./g, ""));
  // (a group of three is a whole group, never the start of four decimals: "0.0425" is 0.0425, audit CR4-006; the decimals
  // run to the figure's end)
  const m = /-?\d{1,3}(?:[ ,.  ]\d{3}(?!\d))+(?:[.,]\d+)?|-?\d+(?:[.,]\d+)?/.exec(s.replace(/(?<=\d) (?=\d{3}\b)/g, " "));
  if (!m) return undefined;
  let x = m[0].replace(/[   ]/g, "");
  const dot = x.lastIndexOf("."), comma = x.lastIndexOf(",");
  if (dot >= 0 && comma >= 0) x = dot > comma ? x.replace(/,/g, "") : x.replace(/\./g, "").replace(",", ".");
  // (a comma is a thousands separator only where it groups the figure in threes from one to three digits: "10310,840"
  // and "1250,375" are decimals, audit PST-002)
  else if (comma >= 0) x = /^-?\d{1,3}(?:,\d{3})+$/.test(x) && !/^-?0,/.test(x) ? x.replace(/,/g, "") : x.replace(",", ".");
  else if (/\.\d{3}$/.test(x) && (x.match(/\./g) ?? []).length > 1) x = x.replace(/\./g, "");
  const n = Number(x);
  return Number.isFinite(n) ? n : undefined;
}
/** A count of packages, a whole number: "1.600" is a thousand six hundred, as much of Europe writes it. */
/** a count of inner packages on outer ones, "800 bags on 40 pallets": the outer, which the bill of lading and the
 * declaration count (run C9: the invoice's 800 read against the bill's 40 pallets) */
const OUTER = /^\s*\d[\d.,]*\s+\p{L}[\p{L} -]{0,30}?\s+(?:on|in|packed (?:on|in)|loaded on|palleti[sz]ed on)\s+(\d[\d.,]*\s+(?:pallets?|skids?|crates?|wooden cases?|cases?|cartons?|drums?|bundles?))\b/iu;
export function countIn(s: string): number | undefined {
  const outer = OUTER.exec(s);
  if (outer) return countIn(outer[1]);
  const n = amountIn(s);
  if (n === undefined || Number.isInteger(n)) return n;
  const t = /\d{1,3}(?:[.,]\d{3})+(?!\d)/.exec(s);
  return t ? Number(t[0].replace(/[.,]/g, "")) : n;
}
/**
 * An amount in a SWIFT message's field (an MT103's 32A, a credit's 32B), in its currency. SWIFT writes it as digits and
 * a comma before its decimals, never a thousands separator, with no more decimals than the currency has ("KWD1250,375" is
 * 1,250.375, audit CR11-001; "USD51,300" is no SWIFT amount): read in that form it is sure. In any other ("51300.00",
 * "51,300.00", "51300", as a bank's copy may print it, or as a scan reads it), it is read as an amount and left for its
 * sender to confirm: its separators are the print's, which the field's form doesn't prove (audit FH-109: "51300.00" was
 * read as 5,130,000, sure). Spaces between its figures are the print's alone.
 */
export function swiftAmount(x: string, currency: string): { n: number; conf: number } | undefined {
  const t = x.replace(/\s+/g, ""), swift = /^\d+,(\d*)$/.exec(t);
  if (swift && swift[1].length <= minorUnits(currency)) return { n: Number(t.replace(",", ".")), conf: 1 };
  const n = amountIn(t);
  return n === undefined ? undefined : { n, conf: Math.min(WAY.prose, 0.85) };
}
/** the decimals a currency has (ISO 4217's minor units: KWD 3, USD 2, JPY 0) */
const minorUnits = (currency: string) => { try { return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2; } catch { return 2; } };
const CURRENCIES = new Set(Intl.supportedValuesOf("currency"));
/** a currency as documents name it in words, in Arabic or English ("ريال سعودي", "Kuwaiti dinars"); a dollar or a
 * riyal not said whose is no currency */
const CURRENCY_NAMES: [RegExp, string][] = [
  [/(?:ريال|ريالات) (?:سعودي|سعودية)|saudi riyals?/u, "SAR"], [/(?:دينار|دنانير) (?:كويتي|كويتية)|kuwaiti dinars?/u, "KWD"],
  [/(?:درهم|دراهم) (?:إماراتي|إماراتية)|uae dirhams?|emirati dirhams?/u, "AED"], [/(?:ريال|ريالات) (?:قطري|قطرية)|qatari riy?als?/u, "QAR"],
  [/(?:ريال|ريالات) (?:عماني|عمانية)|omani rials?/u, "OMR"], [/(?:دينار|دنانير) (?:بحريني|بحرينية)|bahraini dinars?/u, "BHD"],
  [/(?:دولار|دولارات) (?:أمريكي|أمريكية|امريكي)|us dollars?|u\.s\. dollars?/u, "USD"], [/يورو|\beuros?\b/u, "EUR"],
  [/جنيه (?:إسترليني|استرليني)|pounds? sterling/u, "GBP"], [/يوان(?: صيني)?|renminbi|chinese yuan/u, "CNY"], [/ين ياباني|japanese yen/u, "JPY"],
  [/روبية هندية|indian rupees?/u, "INR"], [/ليرة تركية|turkish lira/u, "TRY"], [/جنيه مصري|egyptian pounds?/u, "EGP"], [/دينار أردني|jordanian dinars?/u, "JOD"],
];
const currencyNamed = (s: string) => CURRENCY_NAMES.find(([re]) => new RegExp(`^(?:${re.source})$`, "iu").test(s.trim().replace(/[()]/g, "")))?.[1];
// (the place named in any script: "DAP منفذ السالمي")
const INCOTERMS = /\b(EXW|FCA|FAS|FOB|CFR|CIF|CPT|CIP|DAP|DPU|DDP)\b[ ,]*([A-Za-zÀ-ÿĀ-ž\u0621-\u064A][^\t\n]{1,60})?/;
/** the named place after an Incoterms rule, up to the next label printed after it ("CIF  Telephone no.: …" names none) */
/** An Incoterms rule's version printed after its place, "(Incoterms 2020)": no part of the place. */
const VERSION_TAG = /\s*[([]?\s*incoterms?\s*®?\s*20(?:00|10|20)\s*[)\]]?\s*$/i;
const placeOf = (s?: string) => (s ?? "").replace(VERSION_TAG, "").split(/\s*[^\s:：]+(?:\s[^\s:：]+){0,2}\s*[:：]/)[0].split(/[.;]/)[0].trim();
// (ISO 6346's container check digit and IATA's air waybill one: the file's check's own, engine.ts)
export { awbOk, containerOk };
const COUNTRY_BY_NAME = new Map<string, string>([...Object.entries(COUNTRY).flatMap(([code, n]) => [[n.en.toLowerCase(), code], [n.ar, code]] as [string, string][]),
  ["turkey", "TR"], ["türkiye", "TR"], ["turkiye", "TR"], ["usa", "US"], ["united states of america", "US"], ["uk", "GB"], ["great britain", "GB"], ["uae", "AE"], ["prc", "CN"],
  ["people's republic of china", "CN"], ["korea", "KR"], ["south korea", "KR"], ["republic of korea", "KR"], ["viet nam", "VN"], ["holland", "NL"]]);
/** A country by its people's word, as an invoice certifies its goods' origin: "of Spanish origin" (run C8). */
const DEMONYM: Record<string, string> = {
  spanish: "ES", chinese: "CN", indian: "IN", italian: "IT", german: "DE", french: "FR", turkish: "TR", egyptian: "EG", saudi: "SA", "saudi arabian": "SA",
  emirati: "AE", japanese: "JP", korean: "KR", "south korean": "KR", american: "US", british: "GB", australian: "AU", brazilian: "BR", vietnamese: "VN",
  thai: "TH", malaysian: "MY", indonesian: "ID", pakistani: "PK", dutch: "NL", belgian: "BE", portuguese: "PT", greek: "GR", polish: "PL", czech: "CZ",
  swiss: "CH", austrian: "AT", swedish: "SE", danish: "DK", norwegian: "NO", finnish: "FI", irish: "IE", canadian: "CA", mexican: "MX", argentine: "AR",
  argentinian: "AR", chilean: "CL", "south african": "ZA", kenyan: "KE", ethiopian: "ET", jordanian: "JO", lebanese: "LB", syrian: "SY", iraqi: "IQ",
  iranian: "IR", omani: "OM", qatari: "QA", bahraini: "BH", kuwaiti: "KW", "sri lankan": "LK", bangladeshi: "BD", filipino: "PH", philippine: "PH",
  taiwanese: "TW", singaporean: "SG", ukrainian: "UA", russian: "RU", romanian: "RO", moroccan: "MA", tunisian: "TN",
};
/** A country, as a name or its code. */
export function countryIn(s: string): string | undefined {
  const t = s.trim().toLowerCase().replace(/[.,]$/, "");
  if (/^[a-z]{2}$/.test(t) && COUNTRY[t.toUpperCase()]) return t.toUpperCase();
  const own = COUNTRY_BY_NAME.get(t);
  if (own) return own;
  // (the name the phrase gives first; where two start together, the longer: "Papua New Guinea", never "Guinea")
  let best: { at: number; len: number; code: string } | undefined;
  for (const [re, code, len] of NAMES_IN_PHRASE) {
    const m = re.exec(s);
    if (m && (!best || m.index < best.at || (m.index === best.at && len > best.len))) best = { at: m.index, len, code };
  }
  return best?.code;
}
/** Each country name as a phrase may print it ("Made in Papua New Guinea", "صنع في الصين"), bounded by letters in any
 * script, Arabic too (audit CR4-004: \b knows only Latin letters, and "South Sudan" was read as Sudan). */
const NAMES_IN_PHRASE: [RegExp, string, number][] = [...COUNTRY_BY_NAME.entries()].filter(([n]) => n.length > 3)
  .map(([n, code]) => [new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "iu"), code, n.length]);

// ---------------------------------------------------------------- the goods table

/** a line naming where the goods originate, never where the document was issued (audit 228 KRD-04) */
const ORIGIN_LINE = /country of origin|origin of (?:the )?goods|made in|بلد المنشأ|منشأ البضا[ئع]/i;
const COLUMNS: [keyof ReadLine, RegExp][] = [
  ["hs", /^(hs|hs code|h\.s\.? code|hs-code|hs code no\.?|hts|hts code|hs no\.?|tariff|tariff (code|no\.?)|customs tariff( no\.?)?|commodity code|harmonized code|gtip|code sh|zolltarifnummer|رمز النظام المنسق|البند الجمركي|رقم البند الجمركي|البند التعريفي|رمز البند)$/],
  ["unitPrice", /^(unit price|price|unit cost|rate|unit value|net price|price per unit|u\/price|unit rate|prix unitaire|prix|einzelpreis|preis|precio unitario|precio|birim fiyat|fiyat|سعر الوحدة|السعر)( \([^()]{1,20}\)| \w{3})?$/],
  ["value", /^(amount|total|value|line total|total price|total value|net worth|net value|net amount|extended price|ext\.? price|total amount|montant|montant total|betrag|gesamtpreis|gesamt|importe|tutar|toplam|القيمة|المبلغ|الإجمالي|المجموع|القيمة الإجمالية)( \([^()]{1,20}\)| \w{3})?$/],
  ["qty", /^(qty|quantity|qty\.|quantities|no\.? units|no\.? of units|number of units|quantité|qté|menge|anzahl|cantidad|miktar|adet|الكمية|العدد)$/],
  ["unit", /^(unit|uom|u\/m|units|unit of measure|unité|einheit|unidad|birim|الوحدة)$/],
  ["packages", /^(packages|pkgs|cartons|ctns|pieces|no\.? of packages|number of packages|no\.? of pkgs|colis|packstücke|bultos|koli|الطرود|عدد الطرود)$/],
  ["netKg", /^(net|net ?kgs?|net weight|net weight loaded|weight loaded|net wt\.?|n\.? ?w\.?|poids net|nettogewicht|peso neto|net ağırlık|الوزن الصافي|الصافي)( \((kgs?|كغ|كجم)\)| (kgs?|كغ|كجم))?$/],
  ["grossKg", /^(gross|gross ?kgs?|gross weight|gross weight in kg|gross wt\.?|g\.? ?w\.?|poids brut|bruttogewicht|peso bruto|brüt ağırlık|الوزن القائم|القائم|الوزن الإجمالي)( \((kgs?|كغ|كجم)\)| (kgs?|كغ|كجم))?$/],
  ["origin", /^(origin|country of origin|coo|c\/o|origin country|made in|pays d'origine|origine|ursprung|ursprungsland|origen|país de origen|menşe|المنشأ|بلد المنشأ)$/],
  ["kind", /^(kind|kind of packages?|type of packages?|package type|packing|packaging|type of packing|pkg\.? type|nature of packages|emballage|verpackung|embalaje|ambalaj|نوع الطرود|نوع التعبئة|التعبئة)$/],
  ["batch", /^(batch|lot|batch no\.?|lot no\.?|lot number|batch number|التشغيلة|رقم التشغيلة|الدفعة|رقم الدفعة|اللوط)$/],
  // (a food packing list's size of packages and the container each item is in: PAFN Resolution 6/2023 Art. 15, 18(6))
  ["packSize", /^(pack size|package size|packing size|unit size|size of packages?|net contents?|حجم العبوة|حجم العبوات)$/],
  ["container", /^(container|container no\.?|container number|cntr\.?|cntr\.? no\.?|رقم الحاوية|الحاوية)$/],
  ["model", /^(model|model no\.?|model number|type|type no\.?|article no\.?|art\.? no\.?|الطراز|الموديل)$/],
  ["year", /^(year|model year|year of manufacture|year of make|manufacturing year|make year|yom|سنة الصنع|سنة الصنع\/الموديل)$/],
  ["produced", /^(produced|production|production date|date of production|prod\.? date|manufactured|manufacturing date|mfg\.? date|mfd\.?|date of manufacture|slaughtered|slaughter date|date of slaughter|packed on|packing date|تاريخ الإنتاج|تاريخ التصنيع|تاريخ الذبح)$/],
  ["expires", /^(expires|expiry|expiry date|exp\.? date|exp\.?|best before|best before date|bbd|use by|use-by date|date of expiry|shelf life until|تاريخ الانتهاء|تاريخ انتهاء الصلاحية|ينتهي في)$/],
  ["desc", /^(description|descr\.?|description of goods|(number and kind of packages[;,]? |packages and )description( of goods)?|goods|item|items|product|products|commodity|cargo|description of cargo|cargo description|goods description|item description|product description|nature and quantity of goods|nature of goods|nature of the goods|equipment|equipment type|type of equipment|device|devices|designation|désignation|bezeichnung|beschreibung|warenbezeichnung|descripción|açıklama|mal cinsi|الوصف|البيان|وصف البضاعة)$/],
];
/** the goods table column a heading names (a note in brackets after it, like "(include HS code if known)", aside) */
export function columnOf(s: string): keyof ReadLine | undefined {
  const k = key(s), bare = k.replace(/\s*[([].*$/, "").trim();
  // ("Unit USD", "Unit (EUR)": the price of a unit in that currency, never the unit of measure; run C6, 14 December)
  const priced = /^unit\s*\(?([a-z]{3})\)?$/.exec(k);
  if (priced && CURRENCIES.has(priced[1].toUpperCase())) return "unitPrice";
  const hit = COLUMNS.find(([, re]) => [k, bare, plain(k), plain(bare)].some((x) => x && re.test(x)))?.[0];
  if (hit) return hit;
  // a heading that names a kind of package ("Cases", "No. of bags", "Pallets") counts the packages, in that kind
  if (KIND_LABEL.test(k) || (bare && KIND_LABEL.test(bare))) return "packages";
  // a heading in two languages, one beside or over the other ("Quantity / الكمية", "Net Weight | الوزن الصافي",
  // "Description الوصف"): either half, as a field's two labels are (audit 228 KRD-04)
  const halves = s.split(/\s*[/|\n]\s*|(?<=[\u0600-\u06FF])\s+(?=[A-Za-z])|(?<=[A-Za-z.)])\s+(?=[\u0600-\u06FF])/).map((x) => x.trim()).filter(Boolean);
  return halves.length > 1 ? halves.map(columnOf).find(Boolean) : undefined;
}

type Col = { k: keyof ReadLine; cell: Cell };
/** a cell that is a figure alone, with its unit if it prints one ("900", "11,700 kg", "45 CTNS", "10.33 M3") */
const FIGURE = /^\d[\d.,\s]*(\s*[a-z³]{1,8}\.?)?$/i;
/**
 * A heading cell as the headings it holds: itself where it names a column or no cut of its words names one each; else
 * its words cut into the fewest runs that each name a column ("Packages Net weight (kg)": packages, net weight in kg).
 */
function headingsIn(c: Cell): Cell[] {
  // (its words where they stand: a piece of a PDF's text holding several, "Packages Net weight", each by its letters'
  // share of the piece)
  const ws = (c.ws ?? []).flatMap((w) => {
    const per = (w.x1 - w.x0) / Math.max(1, w.s.length), out: { s: string; x0: number; x1: number; c?: number }[] = [];
    for (const m of w.s.matchAll(/\S+/g)) out.push({ s: m[0], x0: w.x0 + m.index! * per, x1: w.x0 + (m.index! + m[0].length) * per, c: w.c });
    return out;
  });
  if (ws.length < 2 || columnOf(c.s)) return [c];
  const text = (a: number, b: number) => ws.slice(a, b).map((w) => w.s).join(" ");
  // best[b]: the fewest runs naming a column each that cover the first b words
  const best: (number[] | undefined)[] = [[]];
  for (let b = 1; b <= ws.length; b++) for (let a = 0; a < b; a++) {
    if (!best[a] || !columnOf(text(a, b))) continue;
    const cut = [...best[a]!, b];
    if (!best[b] || cut.length < best[b]!.length) best[b] = cut;
  }
  const cuts = best[ws.length];
  if (!cuts || cuts.length < 2) return [c];
  return cuts.map((b, n) => { const a = n ? cuts[n - 1] : 0, part = ws.slice(a, b);
    return { s: text(a, b), x0: part[0].x0, x1: part[part.length - 1].x1, c: Math.min(c.c, ...part.map((w) => w.c ?? 1)), ws: part }; });
}
/** The goods table: its headings (a heading split over two lines taken whole), its rows, and its total row. */
function table(rows: Row[]): { cols: Col[]; body: Row[]; total?: Row; unread: Cell[] } | undefined {
  let cols: Col[] = [], best = -1, unknown: Cell[] = [];
  for (let i = 0; i < rows.length && best < 0; i++) {
    if (!rows[i].cells.some((c) => columnOf(c.s))) continue;
    // the headings: this line and those close under it that hold headings or carry no figures (a heading set over two
    // lines, like "Unit price" over "(USD)", "HS" over "code" or "Country" over "of origin"); a line with figures is a
    // goods row, even one whose unit names a heading ("60,000 pack")
    let j = i + 1;
    while (j < rows.length && rows[j].page === rows[i].page && rows[j - 1].y - rows[j].y < 2.2 * Math.max(rows[j].h, rows[j - 1].h)
      && !rows[j].cells.some((c) => FIGURE.test(c.s))
      && (rows[j].cells.some((c) => columnOf(c.s)) || rows[j].cells.every((c) => !/\d/.test(c.s) && c.s.split(" ").length <= 3))) j++;
    // (two headings set close, read as one cell, "Packages Net weight": cut where its words name a column each, before
    // they are stacked, so "(kg)" under the second goes with it; audit 228 KRD-11)
    const head = rows.slice(i, j).map((r) => ({ ...r, cells: r.cells.flatMap(headingsIn) })), found: Col[] = [], used = new Set<Cell>();
    const add = (k: keyof ReadLine, cell: Cell) => { if (!found.some((c) => c.k === k || overlap(c.cell, cell) > 0)) found.push({ k, cell }); };
    // each heading read top to bottom with the cells under it, as one; a cell that names a column alone, as itself
    head.forEach((r, at) => r.cells.forEach((top) => {
      if (used.has(top)) return;
      const stack = [top];
      // (a heading set over lines may skip the line between: "Best" over "before" with the other headings on the line in the middle)
      for (const below of head.slice(at + 1)) { const c = below.cells.find((x) => !used.has(x) && overlap(x, stack[stack.length - 1]) > 0); if (c) stack.push(c); else if (below.cells.some((x) => overlap(x, stack[stack.length - 1]) > 0)) break; }
      const whole = stack.map((c) => c.s).join(" "), k = columnOf(whole);
      if (stack.length > 1 && k) { stack.forEach((c) => used.add(c)); add(k, { s: whole, x0: Math.min(...stack.map((c) => c.x0)), x1: Math.max(...stack.map((c) => c.x1)), c: Math.min(...stack.map((c) => c.c)) }); return; }
      const alone = columnOf(top.s);
      // "Gross" over "worth" is an amount, not a weight
      if (alone && !((alone === "grossKg" || alone === "netKg") && /worth|value|amount|price/i.test(whole))) { used.add(top); add(alone, top); }
    }));
    // (the headings that name no column, for the figures under them: KRD-11)
    if (found.length >= 2 && found.some((c) => c.k === "desc" || c.k === "hs")) { cols = found; best = j - 1; unknown = head[0].cells.filter((c) => !used.has(c) && !columnOf(c.s) && /\p{L}/u.test(c.s)); }
  }
  if (best < 0) return undefined;
  const body: Row[] = [];
  let total: Row | undefined;
  const desc = cols.find((c) => c.k === "desc")?.cell;
  // the heading to the right of the description: a line running past it is prose under the table, not a description
  const edge = desc ? Math.min(...cols.map((c) => c.cell.x0).filter((x) => x > desc.x0 + 4), Infinity) : Infinity;
  const left = Math.min(...cols.map((c) => c.cell.x0));
  // a cell running on under the next heading is two: split where a word starts under that heading, as a scan's words
  // set close join ("12,000 kg QVM-FQ-2611-07" under Quantity and Batch: the batch column lost; manual run 6, M89)
  const starts = cols.map((c) => c.cell.x0), split = new Map<Row, Row>();
  const apart = (row: Row): Row => {
    // (a goods row's cells only: a line of prose under the table, one run from under the description, stays whole)
    if (!split.has(row)) split.set(row, { ...row, cells: row.cells.length < 2 ? row.cells : row.cells.flatMap((c) => {
      const ws = desc && c.x0 <= desc.x0 + 6 ? [] : c.ws ?? [];
      const cuts = ws.slice(1).map((w, i) => (starts.some((h) => h > c.x0 + 4 && h < c.x1 && ws[i].x1 <= h + 2 && w.x0 >= h - 4) ? i + 1 : -1)).filter((i) => i > 0);
      if (!cuts.length) return [c];
      return [0, ...cuts].map((from, k) => { const part = ws.slice(from, cuts[k] ?? ws.length);
        return { s: part.map((w) => w.s).join(" "), x0: part[0].x0, x1: part[part.length - 1].x1, c: c.c, ws: part }; });
    }) });
    return split.get(row)!;
  };
  // a goods row: a figure under one of the table's figure headings, beside a cell under the description or the code
  const FIGURES: (keyof ReadLine)[] = ["qty", "unitPrice", "value", "packages", "netKg", "grossKg"];
  const goodsRow = (row: Row) => row.cells.some((c) => FIGURE.test(c.s.trim()) && FIGURES.includes(colOf(cols, c)?.k as keyof ReadLine))
    && row.cells.some((c) => ["desc", "hs"].includes(colOf(cols, c)?.k ?? ""));
  // a page's number, at its foot or its head ("Page 1 of 3", "2/3")
  const pageNo = (row: Row) => row.cells.length === 1 && /^(page|p\.|صفحة)\s*\d+(\s*(of|\/|من)\s*\d+)?$|^\d+\s*\/\s*\d+$/i.test(row.cells[0].s.trim());
  for (let r = best + 1, broke = false; r < rows.length; r++, broke = false) {
    // the table runs on over the page: on the next page, after its headings repeated, or from its first goods row,
    // whatever its head says first (the seller's name, the page's number); a page with neither ends it (audit DR-04)
    if (rows[r].page !== rows[r - 1].page) {
      if (!body.length) break;
      const page = rows[r].page;
      let on = -1;
      for (let k = r; k < rows.length && rows[k].page === page; k++) {
        if (rows[k].cells.filter((c) => columnOf(c.s)).length >= 2) {
          let j = k + 1;
          while (j < rows.length && rows[j].page === page && !rows[j].cells.some((c) => FIGURE.test(c.s)) && rows[j].cells.every((c) => !/\d/.test(c.s) && c.s.split(" ").length <= 3)) j++;
          on = j; break;
        }
        if (goodsRow(apart(rows[k]))) { on = k; break; }
      }
      if (on < 0 || on >= rows.length || rows[on].page !== page) break;
      r = on; broke = true;
    }
    const row = apart(rows[r]);
    if (pageNo(row)) continue;
    // the rest of a heading set over lines ("HS" over "code"): its second line carries no figures
    if (!body.length && row.cells.every((c) => !/\d/.test(c.s) && c.s.split(" ").length <= 2)) continue;
    // a wide gap after the rows ends the table
    if (!broke && body.length && rows[r - 1].y - row.y > 5 * Math.max(row.h, rows[r - 1].h)) break;
    // a row that wraps the line above it, right under it: each of its cells continues a cell of that line, the
    // description's words under the description ("…12 per" over "case", even a word that names a kind of package), a
    // unit or kind under its figure ("1,100" over "boxes"), shipping marks under no heading left of the table; and no
    // figure of its own under a heading. One rule for every cell a row can wrap (B4 by hand on Test, 8 Nov, units under
    // figures; manual run 2, 15 November: "1400" under the marks, "carton" under the description and "cartons" under the
    // packages on one row ended the table, and every line after the first was lost)
    const last = body[body.length - 1];
    if (!broke && last && last === apart(rows[r - 1]) && wraps(cols, last, row, left)) { body.push(row); continue; }
    // prose under the table: one run of words from the description's side across the next heading
    if (row.cells.length === 1 && row.cells[0].x0 < edge - 6 && row.cells[0].x1 > edge + 6 && !TOTAL_ROW.test(row.cells[0].s)) break;
    // or a sentence of its own after a gap, figure-less and ending on its full stop ("Goods exported from the Kingdom of
    // Saudi Arabia to the State of Kuwait by road."), however far it runs: manual run M5 F58 took it into the line
    // (its figures are no goods row's: "Loaded at Kwinana Grain Terminal 3 to 6 Jan 2027. Gross weight equals net weight."
    // under a weight certificate's one line; run C7, 14 December, read as the wheat's description)
    if (body.length && row.cells.length === 1 && rows[r - 1].y - row.y > 2.2 * Math.max(row.h, rows[r - 1].h)
      && /\.$/.test(row.cells[0].s.trim()) && row.cells[0].s.trim().split(/\s+/).length >= 6) break;
    // or a field of its own after a gap, its label and its value ("Marks: GHT/C17/1-1600. Ambient storage." under a
    // packing list's one line; run C17, read into the milk's description)
    if (body.length && row.cells.length === 1 && rows[r - 1].y - row.y > 2.2 * Math.max(row.h, rows[r - 1].h) && /^[^:：\d]{2,30}[:：]\s*\S/.test(row.cells[0].s.trim())) break;
    // or one starting under a heading left of the description and running across it (a certificate's attestation under
    // its goods: "The undersigned authority certifies…" from under Marks)
    if (row.cells.length === 1 && desc && row.cells[0].x0 < desc.x0 - 6 && row.cells[0].x1 > desc.x1 + 6 && !TOTAL_ROW.test(row.cells[0].s)) break;
    if (/^\(?[A-Z]{3}\)?$/.test(row.cells[0]?.s ?? "") && row.cells.every((c) => /^\(?[A-Z]{3}\)?$|^\(kg\)$/i.test(c.s))) continue;
    if (TOTAL_ROW.test(row.cells[0]?.s ?? "")) { total = row; break; }
    // a group's subtotal inside the table: neither a line nor part of one
    if (/^sub-?total\b/i.test(row.cells[0]?.s ?? "")) continue;
    // the next section ("Summary", "Remarks"), or a second row of headings with no figures (a summary table's)
    if ((/^(summary|totals|remarks|notes|terms and conditions|bank details|payment terms)\b/i.test(row.cells[0]?.s ?? "") && row.cells.length === 1)
      || (body.length && row.cells.some((c) => columnOf(c.s)) && row.cells.every((c) => !/\d/.test(c.s) || /^[^\d]*\[?%\]?$/.test(c.s)))) {
      // the goods' total may still follow in that section ("Total  $ 2 053,73  $ 205,37  $ 2 259,10")
      total = rows.slice(r + 1, r + 8).find((x) => x.page === row.page && TOTAL_ROW.test(x.cells[0]?.s ?? ""));
      break;
    }
    if (heading(row)) break;
    if (!row.cells.some((c) => cols.some((x) => overlap(x.cell, c) > -8))) {
      // shipping marks running on under their first line, left of every heading ("AL-RIMAL / KUWAIT /" over "SHEEP"),
      // with goods rows after them: the table goes on
      if (body.length && row.cells.every((c) => c.x1 < left - 4) && rows[r + 1]?.page === row.page) continue;
      break;
    }
    body.push(row);
  }
  // a column of figures under a heading Sila doesn't know: said on the form, its sender checking the lines against it
  // (audit 228 KRD-11), never read into a field it may not be
  const unread = unknown.filter((u) => !cols.some((c) => overlap(c.cell, u) > 0) && body.some((row) => row.cells.some((c) => FIGURE.test(c.s.trim()) && overlap(u, c) > 0 && cols.every((k) => overlap(k.cell, c) < overlap(u, c)))));
  return { cols, body, total, unread };
}
/** Which heading a cell stands under: the one it overlaps most, else the nearest within a short way (a cell under no
 * heading, like shipping marks beside the goods, is none's). */
const mid = (c: Cell) => (c.x0 + c.x1) / 2;
function colOf(cols: Col[], c: Cell): Col | undefined {
  const best = [...cols].sort((a, b) => overlap(b.cell, c) - overlap(a.cell, c) || Math.abs(mid(a.cell) - mid(c)) - Math.abs(mid(b.cell) - mid(c)))[0];
  return best && (overlap(best.cell, c) > 0 || Math.abs(mid(best.cell) - mid(c)) < 40) ? best : undefined;
}
/** Whether a row wraps the goods row right above it (table): see there. */
function wraps(cols: Col[], last: Row, row: Row, left: number): boolean {
  if (last.y - row.y > 1.6 * Math.max(row.h, last.h)) return false;
  // (a total or a subtotal under the description is never the line's: "Subtotal 65,00")
  if (TOTAL_ROW.test(row.cells[0]?.s ?? "") || /^sub-?total\b/i.test(row.cells[0]?.s ?? "")) return false;
  let goes = false;
  for (const c of row.cells) {
    const col = colOf(cols, c);
    // shipping marks running on, left of every heading
    if (c.x1 < left - 4 && (!col || col.k !== "desc")) continue;
    // a column the reader names no field for, its words running on under its own word above ("Solanum" over
    // "lycopersicum" under "Botanical name": manual run 3, 15 November, a phytosanitary certificate read one line of two)
    if (!col && !/\d/.test(c.s) && last.cells.some((p) => Math.abs(p.x0 - c.x0) < 4 && !colOf(cols, p) && !/\d/.test(p.s))) continue;
    if (!col) return false;
    // the description's words, under the description's cell above
    // (its figures are its words: "600 x 600 mm, polished, 4" over "tiles per box")
    if (col.k === "desc" && last.cells.some((p) => Math.abs(p.x0 - c.x0) < 4 && colOf(cols, p)?.k === "desc")) { goes = true; continue; }
    // a country's name broken over two lines, under the origin above it ("Saudi" over "Arabia": audit DR-05)
    if (col.k === "origin" && !/\d/.test(c.s) && last.cells.some((p) => Math.abs(p.x0 - c.x0) < 4 && colOf(cols, p)?.k === "origin" && !/\d/.test(p.s))) { goes = true; continue; }
    // a unit or kind of package under a figure
    if (["qty", "unit", "packages", "kind", "netKg", "grossKg"].includes(col.k) && /^[A-Za-z]{2,10}\.?$/.test(c.s.trim())) { goes = true; continue; }
    return false;
  }
  return goes;
}
const rv = <T>(value: T, confidence: number): ReadValue<T> => ({ value, confidence });
/** A quantity with its unit ("24,000 kg", "1,200 cartons"): never part of a batch or lot number. */
const QTY_IN = /(?<![\p{L}\d])\d[\d,.]*\s*(?:kgs?|kgm|kilos?|mt|tne|tonnes?|tons?|g|l|ltrs?|litres?|liters?|cartons?|ctns?|cases?|bags?|boxes|pcs|pieces|units?|packages?|pkgs?|pallets?|drums?)\.?(?![\p{L}\d])/giu;
/** A batch or lot number as printed, without a quantity its cell ran into: what's left is the sender's to confirm. */
function batchOf(s: string, conf: number): ReadValue<string> | undefined {
  const t = s.replace(QTY_IN, " ").replace(/\s{2,}/g, " ").replace(/^[\s,;]+|[\s,;]+$/g, "");
  return t ? rv(t, t === s.trim() ? conf : Math.min(conf, 0.6)) : undefined;
}

/** The kind of package words name ("900 CTNS", "No. of cartons"): not "packages" alone, which doesn't say what they are. */
function kindIn(s?: string): string | undefined {
  s = (s && OUTER.exec(s)?.[1]) || s;
  const k = s ? packageKindOf(s.replace(/\s*[([].*$/, "").replace(/^[\d.,\s]+/, "").replace(/^(total |no\.? of |number of )/i, "")) : undefined;
  return k === "PK" ? undefined : k;
}

/** a unit that has a figure in its name: square and cubic metres ("m2", "m³", "sqm", "cbm") */
const UNIT_FIGURE = /^(m2|m3|m²|m³|sq\.?\s?m|sqm|cbm)$/i;
/** A line's description as printed, where the reader took the model it names into the model's own field (goodsLines):
 *  given back whole to a type that keeps no model (readWithRules, ONLY). */
const PRINTED = new WeakMap<ReadLine, string>();
/** The table's rows as goods lines; a row with only a description runs the line above on. */
function goodsLines(t: NonNullable<ReturnType<typeof table>>, origin?: string): ReadLine[] {
  const out: ReadLine[] = [];
  // the kind the packages' heading names: "Cartons", "No. of cartons", "Ctns"
  const headKind = kindIn(t.cols.find((c) => c.k === "packages")?.cell.s);
  // the unit the quantity's heading names: "Qty (pcs)", "Quantity (kg)"
  // (every unit as the document prints it, "TNE", "PCS", "kg": manual run M6 F6 showed "64 TNE" changed to "64 tne")
  const headUnit = /\(([a-z]{1,8})\.?\)$/i.exec(t.cols.find((c) => c.k === "qty")?.cell.s.trim() ?? "")?.[1];
  // a line's batch and dates as printed, which a wrapped cell continues on the row under it, read once the rows are in
  const raw = new Map<ReadLine, Partial<Record<"batch" | "produced" | "expires" | "origin", string>>>(), conf = new Map<ReadLine, (k: keyof ReadLine) => number>();
  // (each line's description words read with doubt: a batch its description names is as sure as its own words, never
  // doubted for another word of the line; run C17, "12 per case" read otherwise by the OCR left the batch unsure)
  const doubtedIn = new Map<ReadLine, Set<string>>();
  for (const row of t.body) {
    const by = new Map<keyof ReadLine, string>(), sure = new Map<keyof ReadLine, number>(), doubted = new Set<string>();
    for (const c of row.cells) { const col = colOf(t.cols, c); if (col) { by.set(col.k, by.has(col.k) ? `${by.get(col.k)} ${c.s}` : c.s); sure.set(col.k, Math.min(sure.get(col.k) ?? 1, c.c));
      if (col.k === "desc") for (const w of c.ws ?? [{ s: c.s, c: c.c }]) if ((w.c ?? 1) < 0.9) doubted.add(w.s); } }
    const rvc = <T>(k: keyof ReadLine, v: T, conf: number) => rv(v, Math.min(conf, sure.get(k) ?? 1));
    // "400 pcs" across the quantity and unit headings: the figure is the quantity
    if (!by.has("qty") && by.has("unit") && amountIn(by.get("unit")!) !== undefined) { by.set("qty", by.get("unit")!); by.delete("unit"); }
    // a row with no figures runs the line above on: its description, and a unit printed under the quantity (a unit that
    // has a figure in its name, "m2" under "3,000", is the unit still, not a quantity of 2 on a line of its own)
    // (a model code of its own, letters and digits, under the model heading is a line of its own too, as on an approval
    // listing equipment with no quantities: "NL-AX3000" then "NL-AP650", manual run 4, M51; one the line above left
    // broken, "NL-" over "AP650", runs it on)
    const model = by.get("model")?.trim() ?? "", prevModel = out[out.length - 1]?.model?.value;
    const ownModel = /[A-Za-z]/.test(model) && /\d/.test(model) && !(typeof prevModel === "string" && /[-/.]$/.test(prevModel));
    // (so is a product with a batch of its own beside its description, on a certificate whose table has no figures to
    // tell its lines apart: a laboratory's analysis listing each product and its batch, manual run 5, M63; never a batch
    // the line above left broken, "RS35-2610-" over "A", which runs it on)
    const prevBatch = out.length ? raw.get(out[out.length - 1])?.batch : undefined;
    const ownBatch = !!by.get("batch")?.trim() && !!by.get("desc")?.trim() && prevBatch !== undefined && !/[-/.]$/.test(prevBatch.trim());
    // (a quantity in brackets under the line's own, "1,000 bags" over "(20,000 kg)", is that line's second quantity, its
    // price per that unit, "1.25" over "/kg": run C13 read the rice's weight as a line of its own)
    const alt = /^\(\s*(\d[\d,.]*)\s*([A-Za-z]{1,8})\.?\s*\)$/.exec(by.get("qty")?.trim() ?? "");
    const figures = ownModel || ownBatch || (["hs", "qty", "unitPrice", "value", "packages", "kind", "netKg", "grossKg"] as const).some((k) => /\d/.test(by.get(k) ?? "") && !(k === "qty" && (UNIT_FIGURE.test(by.get(k)!.trim()) || !!alt)));
    // a row of measures alone (packages, weights) with no goods, code, quantity or price of its own, under a line that
    // gives none of them, is that line's, its cells fallen a row on a page read crooked (a phone's photograph of an
    // invoice: the router's 150 cartons and 1,050 kg read as a line of their own, sure, then laid over the access
    // point's row; audit r2 FH-106): put on the line above, each for the sender to confirm, as their row is read from
    // their place alone
    const MEASURES = ["packages", "netKg", "grossKg"] as const;
    const measured = MEASURES.filter((k) => /\d/.test(by.get(k) ?? ""));
    const above = out[out.length - 1];
    if (above?.desc && measured.length && !by.get("desc")?.trim() && !by.has("hs") && !by.has("qty") && !by.has("unitPrice") && !by.has("value") && !ownModel && !ownBatch
      && !by.get("container")?.trim() && !by.get("batch")?.trim() && measured.every((k) => !above[k])) {
      for (const k of measured) { const n = (k === "packages" ? countIn : kgIn)(by.get(k)!); if (n !== undefined) above[k] = rv(n, Math.min(0.6, sure.get(k) ?? 1)); }
      const kd = kindIn(by.get("kind") ?? by.get("packages"));
      if (kd && !above.kind) above.kind = rv(kd, 0.6);
      continue;
    }
    if (out.length && !figures) {
      const prev = out[out.length - 1];
      // an HS code on the line under the description ("8512.40.4000.8") is the line's code
      const code = by.get("desc")?.trim().match(/^(?:hs(?: code)?[:\s]*)?(\d{4}\.?\d{2}(?:\.?\d{2,4}){0,2}(?:\.\d)?)$/i)?.[1];
      if (code && !prev.hs) { const d = code.replace(/\D/g, ""); if (d.length >= 6 && d.length <= 12) prev.hs = rv(d, Math.min(0.85, sure.get("desc") ?? 1)); }
      else if (by.has("desc") && prev.desc) {
        for (const w of doubted) (doubtedIn.get(prev) ?? doubtedIn.set(prev, new Set()).get(prev)!).add(w);
        prev.desc.value = String(prev.desc.value).endsWith("-") ? `${prev.desc.value}${by.get("desc")}` : `${prev.desc.value} ${by.get("desc")}`;
        // (as sure as its least sure part)
        prev.desc.confidence = Math.min(prev.desc.confidence, sure.get("desc") ?? 1);
      }
      // a batch or a date the cell wrapped ("FWZ-SL-" over "2610-07", "2026-10-" over "02") runs on under it
      for (const k of ["batch", "produced", "expires"] as const) {
        const more = by.get(k), was = raw.get(prev)?.[k];
        if (more && was !== undefined) raw.get(prev)![k] = /[-/.]$/.test(was) ? `${was}${more}` : `${was} ${more}`;
      }
      // a model the cell broke after its hyphen ("JD-" over "AX5400") runs on under it, as a batch does: read "JD-" and
      // sure, it named no model (pack 53 on Test, 21 December)
      const moreModel = by.get("model")?.trim(), wasModel = prev.model?.value;
      if (moreModel && typeof wasModel === "string" && /[-/.]$/.test(wasModel)) prev.model = rv(`${wasModel}${moreModel}`, Math.min(prev.model!.confidence, sure.get("model") ?? 1));
      // a country's name the cell wrapped ("Saudi" over "Arabia", run D on Test, 10 November) is read whole
      const moreOrigin = by.get("origin"), wasOrigin = raw.get(prev)?.origin;
      if (moreOrigin && wasOrigin !== undefined) {
        const joined = `${wasOrigin} ${moreOrigin}`, c = countryIn(joined);
        raw.get(prev)!.origin = joined;
        if (c && (!prev.origin || prev.origin.confidence < 0.95)) prev.origin = rv(c, Math.min(0.95, sure.get("origin") ?? 1));
      }
      const u = by.get("unit") ?? by.get("qty");
      if (u && (/^[A-Za-z]{1,8}$/.test(u) || UNIT_FIGURE.test(u.trim())) && prev.qty && !prev.unit) prev.unit = rv(u.trim(), 0.9);
      // (the second quantity the price is for, where it times the price makes the amount: the line is counted in it, the
      // first count its packages; proved by its own sum)
      const n2 = alt ? amountIn(alt[1]) : undefined;
      if (alt && n2 && prev.qty && prev.unitPrice && prev.value && Math.abs(n2 * Number(prev.unitPrice.value) - Number(prev.value.value)) <= Math.max(0.01, Number(prev.value.value) * 0.001)) {
        const k1 = prev.unit && kindIn(String(prev.unit.value));
        if (k1 && !prev.packages) { prev.packages = rv(Number(prev.qty.value), 0.9); prev.kind ??= rv(k1, 0.9); }
        prev.qty = rv(n2, 1); prev.unit = rv(alt[2], 0.95); prev.unitPrice.confidence = 1; prev.value.confidence = 1;
      }
      // (the word under the count, "1,600" over "cases", is its kind: before what the description counts in, "12 per case")
      const k = kindIn(by.get("kind") ?? by.get("packages"));
      if (k && prev.packages && (!prev.kind || prev.kind.confidence < 0.9)) prev.kind = rv(k, Math.min(0.9, sure.get(by.has("kind") ? "kind" : "packages") ?? 1));
      continue;
    }
    const l: ReadLine = {};
    // an HS code printed in the description ("Wiper blades - 8512.40.4000"), where the table has no column for it
    let descText = by.get("desc");
    const hsIn = !by.has("hs") && descText ? /\b(\d{4}\.\d{2}(?:\.\d{2,4}){0,2}(?:\.\d)?)\s*$/.exec(descText) : null;
    if (hsIn && descText) { by.set("hs", hsIn[1]); sure.set("hs", Math.min(sure.get("desc") ?? 1, 0.85)); descText = descText.slice(0, hsIn.index).replace(/[\s,;:–-]+$/, ""); }
    // the row's own number printed before the description ("1.", "2)") isn't part of it
    if (descText) descText = descText.replace(/^\d{1,3}[.)]\s+(?=\S)/, "").replace(/\s+[-–]$/, "");
    if (by.has("model")) l.model = rvc("model", by.get("model")!.trim(), 0.95);
    if (by.get("packSize")?.trim()) l.packSize = rvc("packSize", by.get("packSize")!.trim(), 0.9);
    if (by.get("container")?.trim()) l.container = rvc("container", by.get("container")!.replace(/[\s-]+/g, "").toUpperCase(), 0.9);
    const yr = /\b(19|20)\d\d\b/.exec(by.get("year") ?? "");
    if (yr) l.year = rvc("year", Number(yr[0]), 0.95);
    if (descText) { l.desc = rvc("desc", descText, 0.95); doubtedIn.set(l, doubted); }
    const hs = by.get("hs")?.replace(/\D/g, "");
    if (hs && hs.length >= 6 && hs.length <= 12) l.hs = rvc("hs", hs, 0.95);
    const q = by.get("qty");
    if (q !== undefined) {
      const n = amountIn(q);
      if (n !== undefined) l.qty = rvc("qty", n, 0.9);
      const unit = /\d[\d,.\s]*\s*([A-Za-z]{1,8}[23²³]?)(?![\p{L}\d])/u.exec(q)?.[1];
      if (unit && !by.has("unit")) l.unit = rvc("qty", unit, 0.9);
    }
    if (by.has("unit")) l.unit = rvc("unit", by.get("unit")!.replace(/\.$/, ""), 0.95);
    else if (l.qty && !l.unit && headUnit) l.unit = rv(headUnit, 0.9);
    for (const k of ["unitPrice", "value", "packages", "netKg", "grossKg"] as const) {
      const n = by.has(k) ? (k === "packages" ? countIn : k === "netKg" || k === "grossKg" ? kgIn : amountIn)(by.get(k)!) : undefined;
      if (n !== undefined) l[k] = rvc(k, n, 0.9);
    }
    // the kind of its packages: its own column, the word printed with their count ("900 CTNS"), or the count's heading
    // ("Cartons"); a count printed only in the kind's column ("900 CTNS" under "Packing") is the packages too
    const kindText = by.get("kind");
    if (kindText && !l.packages && /^\d/.test(kindText.trim())) { const n = countIn(kindText); if (n !== undefined) l.packages = rvc("kind", n, 0.9); }
    const kindOf = kindIn(kindText) ?? kindIn(by.get("packages"));
    if (kindOf) l.kind = rvc(kindText ? "kind" : "packages", kindOf, 0.95);
    else if (l.packages && headKind) l.kind = rv(headKind, 0.9);
    // a quantity counted in packages ("3,200 CTNS", or "cases" as its unit) is the packages too, where no column says them
    const qtyKind = l.unit && kindIn(String(l.unit.value));
    if (!l.packages && l.qty && qtyKind) { l.packages = rv(Number(l.qty.value), l.qty.confidence); l.kind ??= rv(qtyKind, 0.9); }
    // nothing else names the kind: the package the description counts its units in ("8 cartons per case") is the outer one
    const per = !l.kind && l.packages && descText ? /\bper\s+([a-z]+)\b/i.exec(descText)?.[1] : undefined;
    const perKind = per ? kindIn(per) : undefined;
    if (perKind) l.kind = rv(perKind, 0.8);
    // (a cell that names no country it reads, as one wrapped over two lines, "People's Republic of" / "China": the
    // country the document states for all its goods, a little less sure)
    const own = by.has("origin") ? countryIn(by.get("origin")!) : undefined;
    if (own) l.origin = rvc("origin", own, 0.95);
    else if (origin) l.origin = rv(origin, by.has("origin") ? 0.8 : 0.9);
    raw.set(l, { batch: by.get("batch"), produced: by.get("produced"), expires: by.get("expires"), origin: by.get("origin") });
    for (const k of ["batch", "produced", "expires"] as const) if (by.has(k)) sure.set(k, sure.get(k) ?? 1);
    conf.set(l, (k) => Math.min(0.9, sure.get(k) ?? 1));
    // the line's own sum checks its quantity, price and amount: sure when they agree, to check when they don't
    if (l.qty && l.unitPrice && l.value) {
      const agree = Math.abs(Number(l.qty.value) * Number(l.unitPrice.value) - Number(l.value.value)) <= Math.max(0.01, Number(l.value.value) * 0.001);
      for (const v of [l.qty, l.unitPrice, l.value]) v.confidence = agree ? 1 : Math.min(v.confidence, 0.6);
    }
    if (Object.keys(l).length >= 1) out.push(l);
  }
  for (const l of out) {
    // a vehicle's year as its description gives it, its wrapped rows included ("…, year of manufacture 2014", "model
    // year 2019"), where no column of its own gave it (or the year ran into another cell): the sender confirms it (a car
    // invoice left Kuwait's required year empty, 9 November)
    const said = l.desc && !l.year ? /\b(?:year of (?:manufacture|make)|manufacturing year|model year|make year|yom)\s*[:.-]?\s*((?:19|20)\d\d)\b|سنة الصنع\s*[:.-]?\s*((?:19|20)\d\d)/i.exec(String(l.desc.value)) : null;
    if (said) l.year = rv(Number(said[1] ?? said[2]), Math.min(0.85, l.desc!.confidence));
    const r = raw.get(l), c = conf.get(l);
    if (!r || !c) continue;
    const bt = r.batch ? batchOf(r.batch, c("batch")) : undefined;
    if (bt) l.batch = bt;
    // the model the description names ("… · model HX-AC-18R32", "Model No.: KX-200"), its wrapped rows included: its
    // own field, as conformity certificates list models
    const d = l.desc && !l.model ? /(?:^|[\s·,;(–-])\s*model(?:\s+no\.?)?\s*[:#]?\s*([A-Z0-9][A-Z0-9./-]{2,}[A-Z0-9])\)?\s*$/i.exec(String(l.desc.value)) : null;
    if (d && l.desc && /\d/.test(d[1])) { PRINTED.set(l, String(l.desc.value)); l.model = rv(d[1], Math.min(0.9, l.desc.confidence)); l.desc.value = String(l.desc.value).slice(0, d.index).replace(/[\s·,;(–-]+$/, ""); }
    for (const k of ["produced", "expires"] as const) { const d = r[k] && batchDateIn(r[k]!, k === "expires"); if (d) l[k] = rv(d.s, Math.min(c(k), d.conf)); }
  }
  // a line's batch and its dates said in its description, where no column of its own gave them: "…, batch NJ-CB-261220,
  // produced 20 Dec 2026, expires 19 Dec 2027" (run C6, 14 December: a food packing list's batch and dates, which PAFN
  // releases on, left for the supplier to type)
  for (const l of out) {
    const desc = l.desc ? String(l.desc.value) : "", sure = Math.min(0.9, l.desc?.confidence ?? 0);
    if (!desc) continue;
    const bt = !l.batch ? /\b(?:batch|lot)(?:\s*(?:no\.?|number|#))?\s*[:#]?\s*([A-Z0-9][A-Z0-9./-]{2,}[A-Z0-9])/i.exec(desc) : null;
    const bare = (x: string) => x.replace(/[^A-Za-z0-9]/g, "");
    const own = !!bt && ![...(doubtedIn.get(l) ?? [])].some((w) => bare(w).length > 0 && (bare(bt[1]).includes(bare(w)) || bare(w).includes(bare(bt[1]))));
    if (bt && /\d/.test(bt[1])) l.batch = rv(bt[1], own ? 0.9 : sure);
    const said = (re: RegExp, end = false) => { const m = re.exec(desc); return m ? batchDateIn(m[1], end) : undefined; };
    const made = !l.produced ? said(/\b(?:produced|production date|date of production|manufactured|mfd\.?|mfg\.? date|slaughtered|packed)(?:\s+on)?\s*[:]?\s*(\d[^,;)]{5,18}|[A-Z][a-z]{2,8}\.? \d[^,;)]{3,14})/i) : undefined;
    if (made) l.produced = rv(made.s, Math.min(sure, made.conf));
    const ends = !l.expires ? said(/\b(?:expires|expiry(?: date)?|exp\.?(?: date)?|best before|use by)(?:\s+on)?\s*[:]?\s*(\d[^,;)]{5,18}|[A-Z][a-z]{2,8}\.? \d[^,;)]{3,14})/i, true) : undefined;
    if (ends) l.expires = rv(ends.s, Math.min(sure, ends.conf));
  }
  return out.filter((l) => Object.keys(l).length >= 2);
}

// ---------------------------------------------------------------- the document

/** Read what a PDF's text states, as the form of its type asks; throws Unreadable for a file with no text to read. */
/**
 * How the OCR of a file is had (audit 228 KRD-17): the reader keeps a file's OCR, so a file is scanned once whatever it
 * is read as next, and counts the pages against the sender's day (reader.ts scanOnce). Without one, the OCR runs.
 */
export type Scanning = (pages: number, run: () => Promise<PdfText | null>) => Promise<PdfText | null>;

export async function readWithRules(type: DocType, bytes: Buffer, ocr?: OcrConfig, fetcher?: typeof fetch, scanning: Scanning = (_, run) => run()): Promise<{ reading: Reading; ms: number } & ReturnType<typeof howRead>> {
  const started = Date.now();
  // a type with no form of its own (a delivery order, a release note): its number and date, as any paper prints them
  const kind = entryKind(type) ?? "paper", generic = !entryKind(type);
  const t = await pdfText(bytes);
  let lines = t?.lines ?? [];
  // a scan, a photo, or the pages of a PDF that carry no text of their own (a scanned invoice with a printed annex) or
  // text that can't be read as written (letters without their dots): their text by OCR, when Sila runs it, read by the
  // same rules
  const own = (p: number) => lines.filter((l) => l.page === p);
  const pages = t ? Array.from({ length: Math.min(t.pages, 12) }, (_, i) => i + 1) : [];
  const bare = t ? pages.filter((p) => own(p).reduce((n, l) => n + l.text.replace(/\s+/g, "").length, 0) < 40 || garbled(own(p).map((l) => l.text).join("\n"))) : undefined;
  // pages whose own text has figures among Arabic words: a word processor can store those other than as they print
  // ("2018م" kept as "8112م"), so the OCR reads them off the page too, and only the figures it sees there are read
  const mixed = pages.filter((p) => !bare!.includes(p) && own(p).some((l) => ARABIC.test(l.text) && /\d/.test(l.text)));
  let shown: Set<string> | undefined, turned = false;
  if (ocr && "local" in ocr) {
    // Sila's own OCR (reader/engine.ts) reads a page with Arabic on it in both scripts, the PDF's own text checking it,
    // and takes the page's place: a PDF's Arabic is stored in as many ways as there are programs that make PDFs
    const arabic = pages.filter((p) => !bare!.includes(p) && own(p).some((l) => ARABIC.test(l.text)));
    if (!t || bare!.length || arabic.length) {
      const which = t ? [...bare!, ...arabic].sort((a, b) => a - b) : undefined;
      const o = await scanning(which?.length ?? 1, () => engineText(bytes, which, t?.raw && t.sizes ? { raw: t.raw, sizes: t.sizes } : undefined));
      if (o?.turned) turned = true;
      if (o) {
        lines = [...lines.filter((l) => !o.lines.some((x) => x.page === l.page)), ...o.lines].sort((a, b) => a.page - b.page || b.y - a.y);
        // (a page the OCR could not read keeps its own text, its figures as below)
        shown = new Set();
      }
    }
  } else if (ocr && (!t || bare!.length || mixed.length)) {
    const which = t ? [...bare!, ...mixed].sort((a, b) => a - b) : undefined;
    const o = await scanning(which?.length ?? 1, () => ocrText(ocr, bytes, which, fetcher));
    if (o?.turned) turned = true;
    if (o) {
      const read = o.lines.filter((l) => !mixed.includes(l.page));
      lines = [...lines.filter((l) => !read.some((x) => x.page === l.page)), ...read].sort((a, b) => a.page - b.page || b.y - a.y);
      shown = figuresIn(o.lines.filter((l) => mixed.includes(l.page)).map((l) => l.text).join("\n"));
    }
  }
  if (mixed.length) lines = lines.map((l) => (mixed.includes(l.page) ? asShown(l, shown) : l));
  // (figures on its Arabic pages no OCR read, so none is filled in: the form tells the sender to type them; audit 228 KRD-05)
  const figuresUnread = !shown && lines.some((l) => mixed.includes(l.page) && l.text.includes("\u2026"));
  if (!hasText({ pages: 0, lines, text: lines.map((l) => l.text).join("\n") })) throw new Unreadable(turned ? TURNED : ocr ? "no text could be read" : "no text to read (a scan or a photo)");
  // one file holding several documents (an invoice, its packing list, the bill of lading): only the pages of the one this
  // row is for are read; where none of them is, every value is for the sender to check, as it may be another document's
  // (audit 228 KRD-01)
  const parts = documentsIn(lines, Math.max(pages.length, ...lines.map((l) => l.page))), mine = parts.filter((p) => p.type === type);
  // (the title its first page prints, from the text read here, a scan's by the OCR: the form says when it names another
  // document, never reading the file again; audit 228 KRD-10)
  const title = titleOf(lines);
  const foreign = parts.length > 1 && !mine.length;
  if (parts.length > 1 && mine.length) lines = lines.filter((l) => mine.some((p) => l.page >= p.from && l.page <= p.to));
  // (what the type states beyond its kind's usual fields, read where asked: a transfer's account, a delivery order's free time)
  // (how the document writes its thousands, read once: audit DR-02)
  const all = lines.map((l) => l.text).join("\n"), way = thousandsWay(all);
  thousandsDot = way === "dot";
  let reading: Reading;
  try { reading = readRows(kind, lines, generic ? (TYPE_NO[type] ? either(TYPE_NO[type]!, GENERIC_NO) : GENERIC_NO) : TYPE_NO[type], scalarsOf(type).filter((k) => !SCALARS[kind].includes(k)), ENDS_AT_DELIVERY.includes(type), type === "AWB" || type === "HAWB"); }
  finally { thousandsDot = false; }
  // a weight printed "21.610" on a document that doesn't show how it writes its thousands: 21.61 kg or 21,610 kg, the
  // sender says which (never filled as sure: audit DR-02)
  if (!way) {
    const odd = new Set((all.match(AMBIGUOUS) ?? []).map(Number));
    const doubt = (f: ReadValue | undefined) => { if (f && typeof f.value === "number" && odd.has(f.value)) f.confidence = Math.min(f.confidence, 0.6); };
    doubt(reading.grossKg); doubt(reading.netKg);
    for (const l of reading.lines ?? []) for (const k of ["grossKg", "netKg"] as const) doubt(l[k]);
  }
  // a document longer than Sila reads (its first 12 pages): its goods lines may go on past them, each for the sender to
  // check against the document (audit DR-04)
  if (t && t.pages > 12) for (const l of reading.lines ?? []) for (const v of Object.values(l)) if (v && typeof v === "object" && "confidence" in v) v.confidence = Math.min(v.confidence, 0.6);
  // a document giving its weights in pounds: each weight read from it converted, for the sender to confirm (audit DR-06)
  if (POUNDS_ANY.test(all)) {
    const sure = (f: ReadValue | undefined) => { if (f) f.confidence = Math.min(f.confidence, 0.85); };
    sure(reading.grossKg); sure(reading.netKg);
    for (const l of reading.lines ?? []) { sure(l.grossKg); sure(l.netKg); }
  }
  // a bank's request for payment says in its text by when it is to be paid (or its draft accepted)
  if (type === "BANKADV" && !reading.validUntil) { const v = payByIn(lines.map((l) => l.text).join(" ")); if (v) reading.validUntil = rv(v.s, Math.min(WAY.prose, 0.8, v.conf)); }
  // an air waybill's flights printed in a box a sea form calls "Vessel / voyage" ("QR 128 / QR 1076 13 Nov") are its
  // flights: an aircraft has no vessel (manual run M7 F73 left the flight empty and the vessel holding them)
  if ((type === "AWB" || type === "HAWB") && reading.vessel && !reading.flight) {
    const v = [reading.vessel.value, reading.voyage?.value].filter(Boolean).join(" "), fl = flightsIn(String(v));
    if (fl !== String(v).trim()) { reading.flight = rv(fl, Math.min(WAY.runOn, reading.vessel.confidence)); delete reading.vessel; delete reading.voyage; }
  }
  // (only what the type's table reads, web/src/lib/sila/doc-fields.ts: what a document states that its form has no field
  // for is never kept, so nothing read reaches the file unseen by its sender)
  const reads = new Set<string>(scalarsOf(type));
  if (figuresUnread) reading.unreadFigures = true;
  const kept = Object.fromEntries(Object.entries(reading).filter(([k]) => k === "lines" || k === "covers" || k === "unreadColumns" || k === "unreadFigures" || reads.has(k))) as Reading;
  // (a type whose form asks less of its lines, a proforma: only those)
  const only = ONLY[type];
  // (the model its description named stays in the description there, never cut and dropped: "Electric kettle, …, 230 V,
  // model KX-K17" on a proforma read without its model; run C13)
  if (only && kept.lines) kept.lines = kept.lines.map((l) => {
    const back = l.model && l.desc && PRINTED.has(l) && !only.lines.includes("model") ? { ...l, desc: rv(PRINTED.get(l)!, l.desc.confidence) } : l;
    return Object.fromEntries(Object.entries(back).filter(([k]) => only.lines.includes(k as keyof ReadLine))) as typeof l;
  });
  // (what a certificate covers, only as its form asks it: an approval naming a model in its text has no box for it)
  if (kept.covers) {
    const on = coversOn(type) as string[], cov = Object.fromEntries(Object.entries(kept.covers).filter(([k]) => on.includes(k)));
    if (Object.keys(cov).length) kept.covers = cov; else delete kept.covers;
  }
  confusables(kept);
  if (kind === "invoice") proven(kept);
  const out = unreadOutOf(kept, lines.map((l) => l.text).join("\n"));
  if (foreign) doubtAll(out);
  if (parts.length > 1) out.parts = parts;
  if (title) out.title = title;
  // (a file is a scan where any page of it had no text of its own: a PDF's text the OCR only checked is its text)
  return { reading: out, ms: Date.now() - started, ...howRead(lines, !t || !!bare?.length) };
}

/**
 * A goods document's figures proven by its own arithmetic (Mihak's reader method, research of 8 December; audit DOC-012):
 * a line whose quantity times its unit price is its amount, to the cent, holds all three, whatever the recogniser's
 * score; one that doesn't is for its sender to check, whatever the score. The same for the total against its lines
 * added up, where every line states its amount. A figure outside a sum keeps the score it was read with.
 */
export function proven(r: Reading) {
  const n = (v?: ReadValue) => (v && typeof v.value === "number" && Number.isFinite(v.value) ? v.value : undefined);
  const lines = r.lines ?? [];
  for (const l of lines) {
    const q = n(l.qty), p = n(l.unitPrice), v = n(l.value);
    if (q === undefined || p === undefined || v === undefined || !(q > 0) || !(v > 0)) continue;
    const ok = Math.abs(q * p - v) <= 0.01 + v * 1e-6;
    for (const f of [l.qty, l.unitPrice, l.value]) f!.confidence = ok ? Math.max(f!.confidence, 0.95) : Math.min(f!.confidence, 0.6);
  }
  const values = lines.map((l) => n(l.value)), total = n(r.total);
  if (total !== undefined && lines.length && values.every((v) => v !== undefined)) {
    const sum = values.reduce((a, b) => a! + b!, 0)!;
    r.total!.confidence = Math.abs(sum - total) <= 0.01 * lines.length ? Math.max(r.total!.confidence, 0.95) : Math.min(r.total!.confidence, 0.6);
  }
}

/** The fields that hold a code: letters in capitals and figures, as printed. */
const CODE_FIELDS = ["number", "verifyRef", "creditRef", "entitlement", "masterNo"] as const;
/**
 * Letters a recogniser confuses, put right by a fixed rule where the page leaves one reading (audit DOC-012, on the
 * measured set): a capital I read as a small l inside a code otherwise in capitals and figures ("ElA-40915-RX" is
 * "EIA-40915-RX": a code mixes no small letter in), and a lumen after its figure read as "Im" ("806 Im" is "806 lm": no
 * unit is written so). Each keeps the confidence it was read with: a field the sender confirms stays one.
 */
export function confusables(r: Reading) {
  for (const k of CODE_FIELDS) {
    const v = r[k];
    if (v && typeof v.value === "string") v.value = v.value.split(/(\s+)/).map((w) => (/^[A-Z0-9\-/.l]+$/.test(w) && (w.match(/[A-Z]/g)?.length ?? 0) >= 2 && /l/.test(w) ? w.replace(/l/g, "I") : w)).join("");
  }
  for (const l of r.lines ?? []) if (l.desc && typeof l.desc.value === "string") l.desc.value = l.desc.value.replace(/(\d\s?)Im\b/g, "$1lm");
}

/**
 * The document's own title, read against the trade's document names (English and Arabic): a short line near the top of
 * its first page that is the title, with at most its number after it. Used only to tell the sender, before signing,
 * that the file it chose names another document (the owner, 7 November: W5, a bill of lading uploaded as a proforma was
 * filled in without a word). The names are the catalogue's own, every document Sila knows (library.ts LIBRARY), with
 * the variants practice writes besides; the longer names first: "proforma invoice" before "invoice". (Manual run E5: a
 * list of nine names written here let an inspection certificate into the certificate of origin's row without a word.)
 */
const titleText = (x: string) => x.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^\p{L}\p{N}\s-]+/gu, " ").replace(/\s+/g, " ").trim();
const bare = (ar: string) => ar.split(" ").map((w) => (/^ال.{3,}/.test(w) ? w.slice(2) : w)).join(" ");
const VARIANTS: [string, DocType][] = [["pro forma invoice", "PROFORMA"], ["pro-forma invoice", "PROFORMA"], ["فاتورة أولية", "PROFORMA"], ["فاتورة شكلية", "PROFORMA"],
  ["invoice", "INV"], ["بوليصة الشحن", "BL"], ["بوليصة شحن", "BL"], ["سند شحن", "BL"], ["insurance policy", "INSCERT"], ["marine insurance certificate", "INSCERT"],
  ["marine cargo insurance certificate", "INSCERT"], ["قائمة تعبئة", "PL"], ["شهادة منشأ", "COO"], ["إذن تسليم", "DO"], ["وثيقة تأمين", "INSCERT"]];
const TITLES: [string, DocType][] = [...new Map<string, DocType>([
  // (an Arabic name as a title often writes it without the article: "فاتورة مبدئية" for "الفاتورة المبدئية")
  ...LIBRARY.filter((e) => !GENERAL.includes(e.type)).flatMap((e) => [e.name.en, e.short.en, e.name.ar, e.short.ar, bare(e.name.ar), bare(e.short.ar)].map((n) => [titleText(n), e.type] as [string, DocType])),
  ...VARIANTS.map(([n, t]) => [titleText(n), t] as [string, DocType]),
].filter(([n]) => n.length > 2)).entries()].sort((a, b) => b[0].length - a[0].length);
export function titleOf(lines: (Pick<TextLine, "text" | "page"> & { words?: Pick<TextLine["words"][number], "h">[] })[], page = 1): DocType | undefined {
  const first = lines.filter((l) => l.page === page).slice(0, 15);
  // (a title is set in the page's large type: a document a table names in body type is no title, as the invoice a
  // bank's trust receipt lists among the documents it releases; B6, 8 November)
  const size = (l: (typeof first)[number]) => (l.words?.length ? Math.max(...l.words.map((w) => w.h)) : undefined);
  const top = Math.max(0, ...first.map((l) => size(l) ?? 0));
  for (const l of first) {
    const t = titleText(l.text);
    if (!t || t.split(" ").length > 7) continue;
    const h = size(l);
    if (h !== undefined && top > 0 && h < 0.8 * top) continue;
    const hit = TITLES.find(([n]) => t === n || t.startsWith(`${n} `));
    // (a title naming the document's terms, its instructions or an application for it is the title of another paper:
    // a line's "Bill of lading terms and conditions" are its terms of carriage, manual run 4, M40)
    if (hit) return ABOUT.test(t) ? undefined : hit[1];
  }
  return undefined;
}
/**
 * The documents one file holds, by their pages (audit 228 KRD-01): each page's own title, as the first page's is read; a
 * page with none, or the same, goes on with the document before it. A file whose titles name one document at most is that
 * document, every page of it (a title Sila misses on its first page splits nothing); one naming two or more is cut where
 * each title begins, the pages before the first title a part of their own.
 */
export type Part = { type?: DocType; from: number; to: number };
export function documentsIn(lines: Parameters<typeof titleOf>[0], pages: number): Part[] {
  const out: Part[] = [];
  for (let p = 1; p <= pages; p++) {
    const t = titleOf(lines, p), last = out[out.length - 1];
    if (last && (!t || t === last.type)) last.to = p;
    else out.push({ ...(t ? { type: t } : {}), from: p, to: p });
  }
  const named = [...new Set(out.map((x) => x.type).filter((x): x is DocType => !!x))];
  return named.length < 2 ? [{ ...(named[0] ? { type: named[0] } : {}), from: 1, to: Math.max(1, pages) }] : out;
}
/** Every value read below what fills a form as sure: the sender checks each (a file whose pages are other documents'). */
function doubtAll(r: Reading) {
  const cap = (v: unknown) => { if (v && typeof v === "object" && "confidence" in v) (v as ReadValue).confidence = Math.min((v as ReadValue).confidence, 0.6); };
  for (const [k, v] of Object.entries(r)) if (k === "lines") for (const l of r.lines ?? []) Object.values(l).forEach(cap); else if (k === "covers") Object.values(r.covers ?? {}).forEach(cap); else cap(v);
}
const ABOUT = /\b(?:terms|conditions|clauses|instructions?|application|request)\b|(?:^|\s)(?:ال)?(?:شروط|أحكام|تعليمات|طلب)(?:\s|$)/;
/** The title of a file Sila holds, from its own text (a scan without text has none read). */
export async function titleIn(bytes: Buffer): Promise<DocType | undefined> {
  const t = await pdfText(bytes).catch(() => null);
  return t?.lines?.length ? titleOf(t.lines) : undefined;
}

/** The figures a text shows, each run of digits (its thousands separators aside: "12,500.00" shows 12500 and 00). */
const figuresIn = (text: string) => new Set(text.replace(/(?<=\d)[,\u066C](?=\d{3})/g, "").match(/\d+/g) ?? []);
/**
 * A PDF's own line among Arabic words with only the figures its page shows (as the OCR reads them, `shown`): any other
 * figure, or every one when no OCR read the page, is taken out, so no rule reads it and the field is left for the sender.
 */
function asShown(l: TextLine, shown?: Set<string>): TextLine {
  if (!ARABIC.test(l.text) || l.words.some((w) => w.c !== undefined)) return l;
  const keep = (s: string) => s.replace(/\d(?:[\d,./-\u066C]*\d)?/g, (n) => ([...figuresIn(n)].every((f) => shown?.has(f)) ? n : "\u2026"));
  const words = l.words.map((w) => ({ ...w, s: keep(w.s) }));
  return { ...l, words, text: keep(l.text) };
}

/** Arabic script, as a PDF's text or the OCR gives it. */
const ARABIC = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
/**
 * Arabic that reads back to front: a PDF that keeps its letters in the order they print, which no rule can read as
 * written. Its words then end where Arabic words begin (the article "ال" last) and begin where they end ("ة" first)
 * more often than the other way round.
 */
export function backToFront(text: string): boolean {
  let ahead = 0, behind = 0;
  for (const w of text.match(/[ء-ي]{3,}/g) ?? []) {
    if (w.startsWith("ال")) ahead++; else if (w.endsWith("لا")) behind++;
    if (w.endsWith("ة")) ahead++; else if (w.startsWith("ة")) behind++;
  }
  return behind >= 3 && behind > ahead;
}
/**
 * What Sila can't read as written is never filled in: on a document whose Arabic reads back to front, or whose letters
 * lost their dots (and no OCR read it again), a value in Arabic script is left for the sender to type, and so is a goods
 * line whose description is; a goods line's other values each on their own.
 */
function unreadOutOf(r: Reading, text: string): Reading {
  // (and a value with a figure in it its page doesn't show, asShown: "AR…R")
  const unread = (v: unknown) => JSON.stringify(v).includes("\u2026") || ((backToFront(text) || garbled(text)) && ARABIC.test(JSON.stringify(v)));
  const out = Object.fromEntries(Object.entries(r).filter(([k, v]) => k === "lines" || !unread(v))) as Reading;
  if (r.lines) {
    const lines = r.lines.filter((l) => !(l.desc && unread(l.desc))).map((l) => Object.fromEntries(Object.entries(l).filter(([, v]) => !unread(v))) as typeof l).filter((l) => Object.keys(l).length);
    if (lines.length) out.lines = lines; else delete out.lines;
  }
  return out;
}

/** The day a bank's request asks to be paid (or its draft accepted) by, as its text states it: "Please arrange payment of
 * USD 58,960.00 plus our charges by 25 Oct 2026". (A period within days, "within 3 working days", the bank confirms.) */
export function payByIn(text: string): Parsed | undefined {
  const m = /\b(?:pay|payment|settle|settlement|remit|accept|acceptance)\b(?:[^.]|\.(?=\d)){0,160}?\b(?:by|before|not later than|no later than|on or before)\s+([^;\n]{6,30})/i.exec(text.replace(/\s+/g, " "));
  return m ? dateIn(m[1]) : undefined;
}

/** The labels any document prints its own number under: "D/O no.", "Reference no.", "Order number", a bank's "Our
 * reference" (its request for payment) and an MT103's "Sender's reference" (field 20). */
// (a customs declaration's own number, a GCC country's import or exit declaration at the first point of entry: "Declaration
// no.", "Bill of entry no.", «رقم البيان»)
/** first words many firms' names share, never alone a firm's own domain */
const COMMON_FIRST = /^(global|trading|general|international|national|united|company|universal|premier|standard|central|eastern|western|northern|southern|oriental|continental|express|logistics|shipping|industries|industrial|services|holding|holdings|group|kuwait|gulf|arabian|emirates)$/;
const GENERIC_NO = /^((d\/o|delivery order|release order|release|order|document|reference|ref\.?|permit|approval|authori[sz]ation|certificate|licence|license|report|record|receipt|notice|letter|registration|bill of exchange|draft|(customs |import |export |exit )?declaration|bill of entry)\s?(no|nr|number|#)\.?|no\.?|number|ref\.?|reference|(our|sender's|transaction) (ref\.?|reference)|رقم الإذن|رقم إذن التسليم|رقم المرجع|المرجع|رقم البيان( الجمركي)?)$/;

/** The rules on a document's lines. */

/** "To r der", "TO 0RDER", "T0 ORDER": the words "to order" as an OCR garbles them, not a name (two letters off at most, no "of") */
function nearOrder(x: string) {
  const m = /^t[o0]\s+(.+)$/i.exec(x.trim());
  if (!m || / of /i.test(x) || /^to (the )?order\b/i.test(x.trim())) return false;
  const rest = m[1].replace(/[^a-z0-9]/gi, "").toLowerCase().replace(/0/g, "o");
  if (rest.length < 3 || rest.length > 7) return false;
  // the edit distance to "order"
  let row = Array.from({ length: 6 }, (_, j) => j);
  for (let i = 1; i <= rest.length; i++) {
    const next = [i];
    for (let j = 1; j <= 5; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (rest[i - 1] === "order"[j - 1] ? 0 : 1));
    row = next;
  }
  return row[5] <= 2;
}
/** A SWIFT field's tag at a line's start (":20:", "31C:", ":41D:"), and what follows it on that line. */
const SWIFT_TAG = /^\s*:?(\d{2}[A-Za-z]?):\s*(.*)$/;
/** the field's name a print may give after its tag ("31C: Date of issue"), before its value */
// (MT700's, MT707's and MT103's field names as SWIFT prints them, "Available With ... By ..." with its dots)
const SWIFT_NAME = /^(documentary credit number|sender'?s? reference|bank operation code|value date,? currency( code)?,? (interbank settled )?amount|currency\/instructed amount|instructed amount|ordering (customer|institution)|account with institution|beneficiary customer|remittance information|details of charges|sender'?s charges|receiver'?s charges|exchange rate|intermediary( institution)?|sender'?s correspondent|receiver'?s correspondent|instruction code|regulatory reporting|receiver'?s reference|reference to pre-advice|date of issue|date of amendment|date and place of expiry|new date of expiry|currency code,? amount|available with( \.{3})? by( \.{3})?|latest date of shipment|shipment period|documents required|number of amendment|applicable rules|form of documentary credit|sequence of total|applicant( bank)?|beneficiary|percentage credit amount tolerance|additional amounts covered|drafts at( \.{3})?|drawee|mixed payment details|negotiation\/deferred payment details|partial shipments|transhipment|place of taking in charge\/dispatch from( \.{3})?\/place of receipt|port of loading\/airport of departure|port of discharge\/airport of destination|place of final destination\/for transportation to( \.{3})?\/place of delivery|description of goods and\/or services|additional conditions|special payment conditions for (beneficiary|bank only)|charges|period for presentation( in days)?|confirmation instructions|requested confirmation party|reimbursing bank|instructions to the paying\/accepting\/negotiating bank|"?advise through"? bank|sender to receiver information)(?![\p{L}\d])\s*:?\s*/iu;
/**
 * A credit as its bank's system prints the SWIFT message (an MT700, or its amendment, an MT707): each field by its tag,
 * its value on the tag's line or under it, through the lines up to the next tag. Only a credit's own message: its
 * reference (:20:) with its form (:40A:), its sequence (:27:) or its amendment's number (:26E:).
 */
/** a page's running head in a SWIFT print, the message type repeated at the top of the next page ("MT 700") or its page
 * number: no part of the field the page break falls in (manual run M6 F61 read ":44C:" as "MT 700", its date lost) */
// (and the message's table heading a print repeats on each page, "Tag  Field  Content": run C13 read it into the documents)
const PAGE_HEAD = /^\s*(MT\s?-?\d{3}|page\s+\d+(\s+of\s+\d+)?|tag\s+(field(\s+name)?|name)\s+(content|value|details))\s*$/i;
/**
 * A credit's fields that say how it is available (41a: the bank, and the manner), whether partial shipments and
 * transhipment are allowed (43P, 43T) and the days to present in (48), from their text as the message prints it, in
 * English or in Arabic, as banks in Kuwait print them ("ANY BANK BY NEGOTIATION"; "أي بنك، بالدفع", "غير مسموح", "21 يوماً من
 * تاريخ الشحن"). The text is the reader's, the Arabic comma already a Latin one (text.ts). Simulation SIM-S2-202: the
 * Arabic words were read by their English ones only, 41A put sure with its manner in it.
 */
export function creditFields(at: Partial<Record<"41A" | "43P" | "43T" | "48", string>>) {
  const out: { availableWith?: string; availableBy?: "sight" | "deferred" | "acceptance" | "negotiation" | "mixed"; partials?: "allowed" | "not allowed"; tranship?: "allowed" | "not allowed"; presentationDays?: number } = {};
  const f41 = at["41A"] ?? "";
  // the manner, in English ("by negotiation") or in Arabic ("بالدفع", "بالدفع المؤجل", "بالقبول", "بالتداول", "بالدفع المختلط")
  const MANNER = /\bby\s+(sight payment|payment|def(?:erred)?\.?\s*payment|acceptance|negotiation|mixed\s*p(?:ay)?me?nt)\b|(?<![\p{L}])(بالدفع\s+المؤجل|بالدفع\s+المختلط|بالدفع\s+بالاطلاع|بالدفع|بالقبول|بالتداول|بالتفاوض)(?![\p{L}])/iu;
  const bank = f41.split("\n")[0].split(MANNER)[0].trim().replace(/[,;،؛]$/, "").trim();
  if (bank) out.availableWith = /^(?:with\s+)?any bank\b/i.test(bank) || /^(?:لدى\s+)?(?:أي|اي|أيّ)\s+(?:بنك|مصرف)(?![\p{L}])/u.test(bank) ? "Any bank" : bank;
  const m = MANNER.exec(f41), by = (m?.[1] ?? m?.[2])?.toLowerCase().replace(/\s+/g, " ");
  if (by) out.availableBy = /^def|المؤجل/.test(by) ? "deferred" : /^mixed|المختلط/.test(by) ? "mixed" : /^(payment|sight payment)$|^بالدفع/.test(by) ? "sight"
    : by === "acceptance" || by === "بالقبول" ? "acceptance" : "negotiation";
  // allowed, or not allowed or prohibited ("غير مسموح", "ممنوع"); conditional is the bank's to read
  const allowed = (t?: string) => {
    const x = t?.split("\n")[0].trim().toUpperCase();
    if (!x) return undefined;
    if (/^(NOT ALLOWED|PROHIBITED)\b/.test(x) || /^(غير\s+مسموح|ممنوع|لا\s+يسمح|غير\s+مسموحة)/.test(x)) return "not allowed" as const;
    return /^ALLOWED\b/.test(x) || /^(مسموح|مسموحة|يسمح)/.test(x) ? "allowed" as const : undefined;
  };
  out.partials = allowed(at["43P"]); out.tranship = allowed(at["43T"]);
  // ("21 DAYS AFTER …", or as the field is written since 2018, the days alone: "21", "21/FROM THE DATE OF SHIPMENT"; in
  // Arabic "21 يوماً من تاريخ الشحن")
  const days = /^\s*(\d{1,3})(?:\s*DAYS?\b|\s*(?:يوماً|يوما|أيام|يوم)(?![\p{L}])|\s*\/|\s*(?:\n|$))/iu.exec(at["48"] ?? "");
  if (days) out.presentationDays = Number(days[1]);
  return out;
}
export function swiftFields(texts: string[]): Map<string, string> | undefined {
  const out = swiftRead(texts);
  return out.has("20") && (out.has("40A") || out.has("27") || out.has("26E")) ? out : undefined;
}
/**
 * Each field of a SWIFT message as printed, by its tag, with the lines under it. The field's name its print gives after
 * the tag is no part of its value: whole on the tag's line (":20: Sender's Reference"), or in a column of its own and
 * wrapped there ("Documentary credit" beside the value, "number" under it: run C13 read the credit's number as
 * "Documentary", sure).
 */
/** The start of a SWIFT field's name as prints give it ("Documentary credit" of "Documentary credit number"): never a
 *  value of words, "GULF HORIZON" beside "KUWAIT". */
const SWIFT_NAMES = ["documentary credit number", "sender's reference", "senders reference", "bank operation code", "value date, currency, amount", "value date currency amount",
  "currency/instructed amount", "instructed amount", "ordering customer", "ordering institution", "account with institution", "beneficiary customer", "remittance information",
  "details of charges", "sender's charges", "receiver's charges", "exchange rate", "intermediary institution", "date of issue", "date of amendment", "date and place of expiry",
  "new date of expiry", "currency code, amount", "currency code amount", "available with ... by ...", "available with by", "latest date of shipment", "shipment period",
  "documents required", "number of amendment", "applicable rules", "form of documentary credit", "sequence of total", "applicant bank", "applicant", "beneficiary",
  "percentage credit amount tolerance", "additional amounts covered", "drafts at ...", "drafts at", "drawee", "mixed payment details", "negotiation/deferred payment details",
  "partial shipments", "transhipment", "port of loading", "port of discharge", "port of loading/airport of departure", "port of discharge/airport of destination",
  "description of goods and/or services", "description of goods", "additional conditions", "charges", "period for presentation in days", "period for presentation",
  "confirmation instructions", "requested confirmation party", "reimbursing bank", "advise through bank", "sender to receiver information"];
const nameStart = (head: string) => { const h = head.toLowerCase().replace(/\s+/g, " ").trim(); return h.length >= 4 && /\p{L}/u.test(h) && SWIFT_NAMES.some((n) => n.startsWith(h)); };
function swiftRead(texts: string[]): Map<string, string> {
  const out = new Map<string, string>();
  let tag: string | undefined, name = "";
  for (const t of texts) {
    const m = SWIFT_TAG.exec(t);
    if (m) {
      tag = m[1].toUpperCase();
      const cells = m[2].split("\t"), head = cells[0].trim();
      const named = cells.length > 1 && nameStart(head);
      name = named ? head : "";
      out.set(tag, (named ? cells.slice(1).join("\t") : m[2]).replace(SWIFT_NAME, "").trim());
      continue;
    }
    if (!tag || !t.trim() || PAGE_HEAD.test(t)) continue;
    // (the rest of a name its column wrapped: the name whole is a field's name)
    const first = t.split("\t")[0].trim();
    if (name && /^[\p{L} ,.'/()-]+$/u.test(first) && nameStart(`${name} ${first}`)) {
      name = `${name} ${first}`;
      const rest = t.split("\t").slice(1).join("\t").trim();
      if (rest) out.set(tag, `${out.get(tag)}\n${rest}`.trim());
      continue;
    }
    out.set(tag, `${out.get(tag)}\n${t.trim()}`.trim());
  }
  return out;
}
/** Any SWIFT message as printed: each field by its tag (":20:", ":59:"), with the lines under it, when it carries the
 * tags asked for (an MT103's reference and value). */
export function swiftMessage(texts: string[], needs: string[]): Map<string, string> | undefined {
  // (the field's name a print gives after its tag, ":20: Sender's Reference", is no part of its value: run H,
  // 10 November, read the transfer's number as "Sender's" and found no amount: D378)
  const out = swiftRead(texts);
  return needs.every((x) => out.has(x)) ? out : undefined;
}
/**
 * A SWIFT message printed as boxes side by side, each headed by its tag (":20: Sender reference" over its value, ":32A:
 * Value date, currency," over "amount" over "261113USD1150000,00"): each box's lines in order, its tag first, for
 * swiftMessage (manual run M10 F103 read the value date, 261113, as the amount from such a print).
 */
function swiftColumns(rows: Row[]): string[] {
  const out: string[] = [];
  for (const [r, row] of rows.entries()) for (const c of row.cells) {
    if (!/^\s*:\d{2}[A-Za-z]?:/.test(c.s)) continue;
    out.push(c.s);
    for (let n = r + 1; n < Math.min(rows.length, r + 7) && rows[n].page === row.page; n++) {
      if (rows[n].y !== undefined && Math.abs(rows[n].y - rows[n - 1].y) > 2.2 * rows[n - 1].h) break;
      const x = rows[n].cells.find((y) => overlap(y, c) > 0 || Math.abs(y.x0 - c.x0) < 12);
      if (!x || /^\s*:\d{2}[A-Za-z]?:/.test(x.s)) break;
      out.push(x.s);
    }
  }
  return out;
}
/** A SWIFT date (YYMMDD, as "261103"), as the date it is. */
const swiftDate = (s?: string) => { const m = /^\s*(\d{2})(\d{2})(\d{2})(?!\d)/.exec(s ?? ""); return m ? iso(2000 + +m[1], +m[2], +m[3]) : undefined; };
/** A credit field's day: as SWIFT writes it (YYMMDD), or as a bank's own print of the message writes a date ("2026-12-15,
 * Kuwait", "15 Dec 2026"), the first one in the field ("2026-11-20 (was 2026-11-06)"). */
const fieldDay = (s?: string): Parsed | undefined => { const d = swiftDate(s); return d ? { s: d, conf: 1 } : s ? dateIn(s) : undefined; };
/** The tags of an MT700 (a credit) and an MT707 (its amendment) a bank's print may give without their colons. */
const TABLE_TAG = /^(20|23|26E|27|30|31C|31D|31E|32B|33B|34B|39A|40A|40E|41A|41D|42C|42P|43P|43T|44A|44B|44C|44D|44E|44F|45A|46A|47A|48|49|50|59|71B|78|79Z)(?:\s+(.*))?$/;
/**
 * A credit printed as a table of its SWIFT fields, a row each: the tag without its colons, the field's name (in the tag's
 * cell or the next), then its value ("31D | Date and place of | 2026-12-15, Kuwait"). A name that wraps puts its last word
 * on the next row, left of the value ("expiry"); a value that wraps runs on at or right of where it starts. Given back as
 * SWIFT's own lines (":31D: 2026-12-15, Kuwait"), for swiftFields (audit FD-02: Sila's own pack credits were read without
 * their expiry, latest day to ship, days to present and documents, and an amendment without its numbers).
 */
function swiftTable(rows: Row[]): string[] {
  const out: string[] = [];
  let at: { x: number; page: number; y?: number; h: number } | undefined;
  for (const row of rows) {
    const [first, ...rest] = row.cells;
    const m = first ? TABLE_TAG.exec(first.s.trim()) : null;
    if (m) {
      const value = m[2] ? rest : rest.slice(1);
      at = value.length ? { x: value[0].x0, page: row.page, y: row.y, h: row.h } : undefined;
      if (value.length) out.push(`:${m[1]}: ${value.map((c) => c.s.trim()).join(" ")}`);
      continue;
    }
    // (a row past a gap, or on another page, is no part of the field above it)
    if (!at || row.page !== at.page || (row.y !== undefined && at.y !== undefined && Math.abs(at.y - row.y) > 2.2 * at.h)) { at = undefined; continue; }
    const value = row.cells.filter((c) => c.x0 >= at!.x - 4);
    if (value.length) out.push(value.map((c) => c.s.trim()).join(" "));
    at = { ...at, y: row.y, h: row.h };
  }
  return out;
}

/** A field's name with its SWIFT tag in brackets, as a bank's printed credit heads its boxes ("Credit no. (20)") */
const GRID_HEAD = /^\S.{0,58}?\s*\((\d{2}[A-Z]?)\)$/;
/** a heading naming several tags at once ("Shipment (44E, 44F, 44C)"): its words are no one field's */
const GRID_MANY = /\(\d{2}[A-Z]?(?:\s*,\s*\d{2}[A-Z]?)+\)$/;
/**
 * A credit printed as boxes headed by each field's name and tag ("Credit no. (20)" over "QB-ILC-26-0958", four to a row;
 * "Documents required (46A)" over its clauses, a heading alone on its row): given back as SWIFT's own lines (":20:
 * QB-ILC-26-0958"), for swiftFields. A value stands in its heading's column, below it, and may wrap onto more rows; a
 * heading alone runs on to the next heading or a gap (pack 58 on Test, 20 December: Qibla Bank's credit read with the
 * tag "(20)" as its number, and without its rules, its availability or its documents).
 */
function swiftGrid(rows: Row[]): string[] {
  const out: string[] = [];
  let cols: { x: number; tag: string; lines: string[] }[] = [], last: Row | undefined;
  // (a box beside others holds one value, wrapped: its lines are one; a heading alone over its clauses keeps them apart)
  const flush = () => { for (const c of cols) if (c.lines.length) out.push(...(cols.length > 1 ? [`:${c.tag}: ${c.lines.join(" ")}`] : [`:${c.tag}: ${c.lines[0]}`, ...c.lines.slice(1)])); cols = []; };
  for (const row of rows) {
    const heads = row.cells.map((c) => GRID_HEAD.exec(c.s.trim()));
    const gap = !last || row.page !== last.page || Math.abs(last.y - row.y) > 2.2 * Math.max(row.h, last.h);
    if (heads.every(Boolean) && row.cells.length) {
      flush();
      cols = row.cells.map((c, i) => ({ x: c.x0, tag: heads[i]![1], lines: [] }));
      last = row; continue;
    }
    if (row.cells.length === 1 && GRID_MANY.test(row.cells[0].s.trim())) { flush(); last = row; continue; }
    if (!cols.length || (gap && cols.some((c) => c.lines.length))) { flush(); last = row; continue; }
    if (cols.length === 1) cols[0].lines.push(row.cells.map((c) => c.s.trim()).join(" "));
    else for (const cell of row.cells) {
      const col = [...cols].reverse().find((c) => c.x <= cell.x0 + 4);
      if (col) col.lines.push(cell.s.trim());
    }
    last = row;
  }
  flush();
  return out;
}

/**
 * A table's heading printed on two lines beside headings on one ("Gross" over "kg", with "Marks", "Packages" set between
 * them): read as one cell of the heading row, where the two lines together are a label Sila knows and nothing else of
 * the row stands where they do (run C10: a delivery order's "Gross kg" read as no label, its weight left unread).
 */
function stackedHeadings(rows: Row[]): Row[] {
  const out = rows.map((r) => ({ ...r, cells: [...r.cells] }));
  // (an amount's heading naming its currency, "Unit" over "USD", "Amount" over "USD": run C11; in brackets, and a price's
  // per unit, "Amount" over "(USD)", "Unit price" over "(USD/kg)": pack 58's proforma on Test, 20 December)
  const amountHead = /^(?:amount|total|unit price|unit|price|value)\s+\(?[A-Z]{3}(?:\/[a-z]{1,5})?\)?$/i;
  for (let i = 1; i < out.length - 1; i++) {
    const up = out[i - 1], row = out[i], down = out[i + 1];
    if (row.cells.length < 2 || !up.cells.length || !down.cells.length || up.page !== row.page || down.page !== row.page) continue;
    const h = Math.max(row.h, up.h, down.h);
    if (Math.abs(row.y - up.y) > 1.6 * h || Math.abs(down.y - row.y) > 1.6 * h) continue;
    // each part above has its other part right under it, in a gap of the row
    const pairs = up.cells.map((a) => [a, down.cells.find((z) => Math.min(a.x1, z.x1) > Math.max(a.x0, z.x0))] as const);
    if (pairs.some(([, z]) => !z) || new Set(pairs.map(([, z]) => z)).size !== down.cells.length) continue;
    const joined = pairs.map(([a, z]) => ({ s: `${a.s.trim()} ${z!.s.trim()}`, x0: Math.min(a.x0, z!.x0), x1: Math.max(a.x1, z!.x1), c: Math.min(a.c, z!.c) }));
    if (joined.some((j) => row.cells.some((c) => c.x0 < j.x1 && c.x1 > j.x0) || !(ALL.some((re) => fits(re!, j.s)) || amountHead.test(j.s)))) continue;
    row.cells = [...row.cells, ...joined].sort((p, q) => p.x0 - q.x0);
    row.text = row.cells.map((c) => c.s).join("\t");
    up.cells = []; up.text = ""; down.cells = []; down.text = "";
  }
  return out.filter((r) => r.cells.length > 0);
}

export function readRows(kind: EntryKind, lines: TextLine[], numberLabel = NUMBER[kind], extra: Scalar[] = [], delivery = false, air = false): Reading {
  const rows: Row[] = stackedHeadings(lines.map((l) => ({ page: l.page, y: l.y, h: Math.max(...l.words.map((w) => w.h)), cells: cellsOf(l), text: l.text })));
  const text = lines.map((l) => l.text).join("\n");
  const r: Reading = {};
  // (a document's title, "بوليصة شحن", "إذن تسليم", "Bill of lading", names no one: never read as who issued it or as a
  // party; audit 228 KRD-13)
  const titled = (k: Scalar, v: unknown) => (k === "issuingBody" || k.endsWith("Name")) && typeof v === "string" && TITLES.some(([n]) => n === titleText(v));
  const put = (k: Scalar, v: unknown, way: Way, conf: number) => { if (v !== undefined && v !== "" && !(k in r) && !titled(k, v)) (r as Record<string, ReadValue>)[k] = rv(v, Math.min(WAY[way], conf)); };

  // a transfer printed as its SWIFT message (an MT103: the importer's bank's confirmation of an advance): the sender's
  // reference (:20:), the value date, currency and amount (:32A:, "261105EUR13000,00") and the beneficiary's account
  // (:59:, after its slash), which the transfer check compares with the proforma's
  const mt = extra.includes("payAccount") ? swiftMessage(lines.map((l) => l.text), ["20", "32A"]) ?? swiftMessage(swiftColumns(rows), ["20", "32A"]) : undefined;
  if (mt) {
    // (the reference: its first word with a figure, never a word of the field's name left before it)
    put("number", (mt.get("20") ?? "").split(/\s+/).find((w) => /\d/.test(w)), "box", 1);
    // (the date, currency and amount wherever in the field, after what's left of its name: "amount 261113USD1150000,00")
    const v = /(\d{6})([A-Z]{3})([\d.,]+)/.exec(mt.get("32A")?.replace(/\s+/g, "") ?? "");
    if (v && CURRENCIES.has(v[2])) {
      put("date", swiftDate(v[1]), "box", 1); put("currency", v[2], "box", 1);
      const amount = swiftAmount(v[3], v[2]);
      if (amount) put("total", amount.n, "box", amount.conf);
    }
    // (the account on the field's first line that is one: a print's box may hold the field's name above it)
    const acct = (mt.get("59") ?? mt.get("59A") ?? "").split("\n").map((x) => /^\/?([A-Z]{2}\d{2}[A-Z0-9]{10,30}|\d{6,30})$/.exec(x.replace(/\s+/g, ""))).find(Boolean);
    if (acct) put("payAccount", acct[1], "box", /^[A-Z]{2}\d{2}/.test(acct[1]) && !validIban(acct[1]) ? 0.5 : 1);
  }
  // a credit printed as its SWIFT message: its fields by their tags, before any label is looked for (each tag says
  // which field it is; the documents and the bank it is available with are its own words, for the bank to check)
  // (as the message prints, tags in colons, or as a table of its fields: swiftTable)
  const sw = kind === "credit" ? swiftFields(lines.map((l) => l.text)) ?? swiftFields(swiftTable(rows)) ?? swiftFields(swiftGrid(rows)) : undefined;
  if (sw) {
    const at = (t: string) => sw.get(t);
    const day = (k: Scalar, ...tags: string[]) => { const d = tags.map((x) => fieldDay(at(x))).find(Boolean); if (d) put(k, d.s, "box", d.conf); };
    put("number", at("20")?.split(/\s+/)[0], "box", 1);
    // the date it was issued, or an amendment's own date (:30:); its expiry, or an amendment's new one (:31E:)
    day("date", "30", "31C");
    day("validUntil", "31E", "31D");
    day("latestShipment", "44C");
    // the ports it names (:44E:, :44F:), as it words them (KDT-03)
    for (const [k, tag] of [["pol", "44E"], ["pod", "44F"]] as const) { const v = at(tag)?.split("\n")[0].trim(); if (v) put(k, v, "box", 1); }
    // its own words, for its sender to confirm (the owner, audit 228 KTF-15): the goods (:45A:), the additional conditions
    // (:47A:), the confirmation instructions (:49:: CONFIRM, MAY ADD, WITHOUT), the places of taking in charge or receipt
    // and of final destination (:44A:, :44B:), and "about" or "approximately" with its amount or the goods' quantity,
    // which allows 10% either way (UCP 600 Art. 30(a))
    const words = (tag: string) => at(tag)?.split("\n").map((x) => x.trim()).filter(Boolean).join("\n").slice(0, 2000);
    put("creditGoods", words("45A"), "prose", 0.8);
    put("creditConditions", words("47A"), "prose", 0.8);
    const conf = (at("49") ?? "").trim().toUpperCase();
    put("confirmation", /^CONFIRM/.test(conf) ? "confirm" : /^MAY\s*ADD/.test(conf) ? "may_add" : /^WITHOUT/.test(conf) ? "without" : undefined, "box", 1);
    for (const [k, tag] of [["receiptAt", "44A"], ["finalAt", "44B"]] as const) { const v = at(tag)?.split("\n")[0].trim(); if (v) put(k, v.slice(0, 120), "box", 1); }
    if (/\b(?:ABOUT|APPROXIMATELY|CIRCA)\b/i.test(`${at("32B") ?? ""} ${at("45A") ?? ""}`)) put("about", "yes", "prose", 0.8);
    // its amount, in the credit's own message (an amendment states only an increase or a decrease: 32B, 33B)
    const amt = at("26E") ? undefined : /^([A-Z]{3})\s*(\d[\d.,\s]*)/.exec(at("32B") ?? "");
    const amount = amt ? swiftAmount(amt[2], amt[1]) : undefined;
    if (amt && CURRENCIES.has(amt[1])) { put("currency", amt[1], "box", 1); if (amount) put("total", amount.n, "box", amount.conf); }
    // ("ANY BANK BY NEGOTIATION", or as a bank's print words it, "With any bank, by payment")
    // (as creditFields reads them, in English or in Arabic: 41A, 43P, 43T, 48)
    const cf = creditFields({ "41A": at("41A") ?? at("41D"), "43P": at("43P"), "43T": at("43T"), "48": at("48") });
    if (cf.availableWith) put("availableWith", cf.availableWith, "box", 0.9);
    put("rules", at("40E")?.split("\n")[0].trim().toUpperCase(), "box", 1);
    put("amendment", /^\d{1,3}\b/.exec(at("26E")?.trim() ?? "")?.[0], "box", 1);
    // the days to present in (:48:), partial shipments (:43P:: allowed, or not allowed or prohibited; conditional is the
    // bank's to read) and the tolerance on the amount (:39A:, more and less)
    // ("21 DAYS AFTER …", or as the field is written since 2018, the days alone: "21", "21/FROM THE DATE OF SHIPMENT")
    if (cf.presentationDays) put("presentationDays", cf.presentationDays, "box", 1);
    if (cf.partials) put("partials", cf.partials, "box", 1);
    // transhipment (:43T:), read as partial shipments are
    if (cf.tranship) put("tranship", cf.tranship, "box", 1);
    const tol = /^\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*$/.exec(at("39A") ?? "");
    // how it is available (41a) and, paid later, its tenor (42C draft, 42P deferred payment): "BY ACCEPTANCE",
    // "AT 90 DAYS AFTER B/L DATE", "120 DAYS SIGHT" (audit INT-003)
    if (cf.availableBy) put("availableBy", cf.availableBy, "box", 1);
    const tenorText = `${at("42C") ?? ""} ${at("42P") ?? ""}`.replace(/\s+/g, " ");
    const usance = /(\d{1,3})\s*DAYS?\s*(?:AFTER\s*)?(SIGHT|(?:THE\s*)?(?:B\/?L|BILL OF LADING|SHIPMENT|ON BOARD)\b)/i.exec(tenorText);
    if (usance) { put("usanceDays", Number(usance[1]), "box", 1); put("usanceFrom", /^SIGHT/i.test(usance[2]) ? "sight" : "bl", "box", 0.9); }
    // (more, then less, each as the field states it: "10/05")
    if (tol && (+tol[1] > 0 || +tol[2] > 0)) { put("tolerance", +tol[1], "box", 1); put("toleranceLess", +tol[2], "box", 1); }
    // (each document its own item, as the clause numbers them or marks them "+"; a line it wrapped runs on)
    const docs = at("46A")?.split("\n").map((x) => x.trim()).filter(Boolean)
      // ("+SIGNED COMMERCIAL INVOICE": SWIFT's "+" needs no space after it; a "-" does, a hyphen being part of a word)
      .reduce<string[]>((all, x) => (all.length && !/^(\d{1,2}[.)]\s|\+\s?(?=\S)|-\s)/.test(x) ? [...all.slice(0, -1), `${all[all.length - 1]} ${x}`] : [...all, x]), []);
    if (docs?.length) put("calls", docs.join("; "), "box", 0.9);
    // who the transport document is made out to, as the clause words it (ISBP 821 E5, E6): to the order of, or consigned
    // to, the issuing bank (by that name, or by its own name: a bank's), or the applicant (by that name, or as :50: names
    // it). Read with less than full confidence, so the sender confirms it
    const made = docs?.join(" ").toUpperCase().replace(/\s+/g, " ") ?? "", applicant = at("50")?.split("\n")[0].trim().toUpperCase();
    const end = String.raw`(?=\s+(?:MARKED|NOTIFY|NOTIFYING|SHOWING|AND|FREIGHT|INDICATING|BLANK|ENDORSED)\b|[,;.]|$)`;
    const orderOf = new RegExp(String.raw`\bTO (?:THE )?ORDER OF (?:THE )?(.+?)${end}`).exec(made)?.[1];
    const consigned = new RegExp(String.raw`\b(?:CONSIGNED|MADE OUT) TO (?!(?:THE )?ORDER\b)(?:THE )?(.+?)${end}`).exec(made)?.[1];
    const whom = (t?: string) => (!t ? undefined : /^(?:THE )?SHIPPERS?\b/.test(t) ? "shipper" as const : /\bAPPLICANT\b/.test(t) || (!!applicant && applicant.length > 3 && t.startsWith(applicant.slice(0, 16))) ? "applicant" as const
      : /\b(?:ISSUING|OPENING) BANK\b|\bISSUER\b|\bOURSELVES\b|^US$|\bBANK\b|\bBANCO\b|\bBANQUE\b/.test(t) ? "bank" as const : undefined);
    const o = whom(orderOf), c = whom(consigned), plain = /\b(?:ISSUING|OPENING) BANK\b|\bAPPLICANT\b/.test(orderOf ?? consigned ?? "");
    // (to the shipper's order, or plainly "to order", the shipper endorsing it on: in blank or to the bank, ISBP 821 E5)
    const toOrder = !orderOf && new RegExp(String.raw`\b(?:MADE OUT |ISSUED |CONSIGNED )?TO ORDER${end}`).test(made);
    // what the clause asks the invoice itself to state, read from the invoice's own part of it (a fixed rule on its words,
    // audit 4 FD-04): the goods' origin; their packages, weights or shipping marks
    const inv = docs?.map((x) => x.toUpperCase()).find((x) => /\bINVOICE\b/.test(x) && !/^\W*\d*\W*(?:INSURANCE|PACKING|CERTIFICATE)\b/.test(x));
    if (inv) { const origin = /\bORIGIN\b/.test(inv), packing = /\bPACKAGES?\b|\bPACKING\b|\b(?:NET|GROSS) WEIGHTS?\b|\bWEIGHTS\b|\bSHIPPING MARKS\b|\bMARKS\b/.test(inv);
      put("invoiceStates", origin && packing ? "origin_packing" : origin ? "origin" : packing ? "packing" : "neither", "prose", 0.8); }
    put("consigneeAsked", o === "bank" ? "order_issuing_bank" : o === "shipper" || toOrder ? "order_shipper" : o === "applicant" || c === "applicant" ? "applicant" : c === "bank" ? "issuing_bank" : undefined, "prose", plain || o === "shipper" ? 0.9 : 0.8);
  }

  // a reference (or its first word, when the value runs on: "562044387 du 02 Juillet 2015")
  const refOrFirst = (x: string) => reference(x) || (/\d/.test(x.split(/\s+/)[0]) && reference(x.split(/\s+/)[0]));
  let no = labeled(rows, numberLabel, false, refOrFirst);
  if (no && !reference(no.s)) no = { ...no, s: no.s.split(/\s+/)[0] };
  // (two of the type's number labels printed with different numbers, a registry extract's certificate number beside the
  // company's registration number: which is the document's is no label's to say, so the sender confirms it. Sure only
  // where every number label the document prints gives the same number: run C15, "JUCEPAR-CS-27-4418210" read sure
  // for an extract numbered 41300012345; docs/build/GENERATORS.md G5)
  if (no) {
    const firstOf = (x: string) => (reference(x) ? x : x.split(/\s+/)[0]).trim();
    const others = [...everyLabeled(rows, numberLabel, false, refOrFirst)].map((f) => firstOf(f.s)).filter((x) => x && x !== firstOf(no!.s));
    if (others.length) no = { ...no, conf: Math.min(0.85, no.conf), way: "place" };
  }
  // "Invoice INV/2023/03/0008": the document's own title with its reference, the whole of one cell
  if (!no && kind === "invoice") {
    const c = rows.slice(0, 15).flatMap((x) => x.cells).find((x) => /^(?:commercial |tax |proforma )?invoice\s+[A-Z0-9]*\d[\w/.-]*$/i.test(x.s));
    if (c) no = { s: c.s.replace(/^(?:commercial |tax |proforma )?invoice\s+/i, ""), conf: Math.min(0.85, c.c), way: "place" };
  }
  // "COMMERCIAL INVOICE    No. NTS-INV-2026-0001 · 22 Oct 2026": the number beside the document's title, its date after it
  if (!no && kind === "invoice") {
    const title = rows.slice(0, 4).find((x) => x.cells.some((c) => /^(commercial |tax |export |proforma |pro forma )?invoice$/i.test(c.s.trim())));
    const c = title?.cells.find((x) => /^(?:(?:no|nr)[.:#\s]|#)\s*[:#]?\s*[A-Z0-9][\w/.-]*\d/i.test(x.s.trim()));
    if (c) no = { s: c.s.trim().replace(/^(?:(?:no|nr)\.?\s*[:#]?|#)\s*/i, "").split(/\s+/)[0], conf: Math.min(0.85, c.c), way: "place" };
  }
  // one wrapped before its first figure ("TRANSFORMERS-COO-" over "26-1"): no reference until the line under it joins
  // it, one word with no space in it
  if (!no) {
    const on = labeled(rows, numberLabel, true, (x) => !/\s/.test(x.trim()) && /\p{L}[-/]/u.test(x) && reference(x));
    if (on) no = { ...on, conf: Math.min(0.85, on.conf), way: "runOn" };
  }
  // a reference the line wrapped at a hyphen or a slash runs on to the line under it
  if (no && /[-/]$/.test(no.s.trim())) {
    const on = labeled(rows, numberLabel, true, refOrFirst);
    if (on?.s.startsWith(no.s)) no = { ...no, s: no.s + on.s.slice(no.s.length).split(/\s+/)[0], way: "runOn" };
  }
  // "# BLR-0982590", "No. 30136": the reference without the sign printed before it
  // "No. 123", "Nr: 5", "#123" lose their sign; a number that only starts with those letters ("NRT-CMR-26-55120") keeps them
  if (no) put("number", no.s.split(/\s{2,}|\t/)[0].replace(/^(?:#|n[°º]|(?:no|nr)\.|(?:no|nr)(?=[\s:]))\s*[:.]?\s*/i, "").trim(), no.way, no.conf);
  // a bank's copy of a transfer (an MT103) is dated by its value date, the day the money moved
  const transfer = extra.includes("payAccount");
  const date = (transfer ? labeled(rows, /^(value date|date of value)$/, false, (x) => !!dateIn(x)) : undefined) ?? labeled(rows, LABEL.date!, false, (x) => !!dateIn(x));
  const d = date && dateIn(date.s);
  if (d) put("date", d.s, date!.way, Math.min(d.conf, date!.conf));
  else {
    // a certificate of origin is dated where it is certified: its certification box's date
    const certified = kind === "origin" ? certification(rows)?.date : undefined;
    // "Facture n° 562044387 du 02 Juillet 2015": the first date at the head of the first page, for the sender to check
    // else the place and day it was signed, alone on a line under its signature ("Kuwait, 16 Nov 2026"): a delivery
    // order or a letter dated nowhere else (manual run 5, M71)
    const placeDay = () => [...rows].reverse().map((x) => x.text.trim())
      .filter((t) => t.length <= 48 && /^\p{Lu}[\p{L} .'()-]{1,30},\s*\S/u.test(t)).map((t) => dateIn(t)).find(Boolean);
    // a transport document is dated where it was executed, its place and day at its signature (an air waybill's "executed
    // on … at …", UCP 600 Art. 23(a)(iii)), never a flight's or a sailing's day at its head (run C11)
    const executed = !certified && kind === "transport" ? placeDay() : undefined;
    if (executed) put("date", executed.s, "checked", Math.min(0.9, executed.conf));
    const top = certified || executed ? undefined : rows.slice(0, 12).map((x) => dateIn(x.text)).find(Boolean);
    const signed = certified || top || executed ? undefined : placeDay();
    if (executed) { /* dated above */ }
    else if (certified) put("date", certified.s, "place", Math.min(0.85, certified.conf));
    else if (top) put("date", top.s, "place", Math.min(0.7, top.conf));
    else if (signed) put("date", signed.s, "place", Math.min(0.7, signed.conf));
  }

  const asked = (k: Scalar) => FIELDS[kind].includes(k) || extra.includes(k);
  if (asked("currency")) {
    const c = labeled(rows, LABEL.currency!);
    // the code the amounts' own heading prints: "Amount KWD", "Unit price (USD)", one code in every such heading (run C5,
    // 14 December: a freight invoice's "Amount KWD" read as the code printed most, unsure)
    const heads = !c || (!CURRENCIES.has(c.s.trim().toUpperCase()) && !currencyNamed(c.s)) ? rows.flatMap((x) => x.cells)
      .map((x) => ({ x, m: /^(?:amount|total|unit price|unit|price|value|rate|charges?|montant|prix|betrag|preis|importe|precio|tutar|fiyat|المبلغ|القيمة|السعر)(?!\p{L})[^\d]*?\(?(?<![A-Za-z])([A-Za-z]{3})(?:\/[a-z]{1,5})?\)?\s*$/iu.exec(x.s.trim()) }))
      .filter((h) => h.m && h.m[1] === h.m[1].toUpperCase() && CURRENCIES.has(h.m[1]) && h.m[1] !== "ALL") : [];
    const headed = [...new Set(heads.map((h) => h.m![1]))];
    if (headed.length === 1) put("currency", headed[0], "box", Math.min(0.95, ...heads.map((h) => h.x.c)));
    // a code that is one is sure, unless the OCR wasn't sure it read it
    else if (c && CURRENCIES.has(c.s.trim().toUpperCase())) put("currency", c.s.trim().toUpperCase(), c.way, c.conf >= 0.92 ? 1 : c.conf);
    else if (c && currencyNamed(c.s)) put("currency", currencyNamed(c.s)!, c.way, Math.min(0.95, c.conf));
    else {
      // the code the amounts are in, by how often it is printed
      // (never a unit printed after its figure, "10,000 KGS", nor KGS at all: how documents print kilograms, not the
      // Kyrgyz som, audit CR11-005)
      const seen = [...text.matchAll(/\b([A-Z]{3})\b/g)].filter((m) => !/\d[\d,.]*\s*$/.test(text.slice(Math.max(0, m.index! - 16), m.index)))
        .map((m) => m[1]).filter((x) => CURRENCIES.has(x) && !/^(THE|AND|FOR|ALL|KGS)$/.test(x));
      const top = [...new Set(seen)].sort((a, b) => seen.filter((x) => x === b).length - seen.filter((x) => x === a).length)[0];
      if (top) put("currency", top, "prose", 0.85);
      else {
        // by the sign printed with the amounts: "$" alone could be any dollar, so it is for the sender to check
        const SIGNS: [RegExp, string, number][] = [[/€/g, "EUR", 0.95], [/£/g, "GBP", 0.9], [/₹|\bRs\.?(?=\s?\d)/g, "INR", 0.85], [/\bK\.?D\.?(?=\s?\d)|د\.ك/g, "KWD", 0.85],
          [/\bDhs?\.?(?=\s?\d)|د\.إ/g, "AED", 0.8], [/\bSR(?=\s?\d)|ر\.س/g, "SAR", 0.8], [/\$/g, "USD", 0.6]];
        const sign = SIGNS.map(([re, code, conf]) => ({ code, conf, n: (text.match(re) ?? []).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0];
        // or by its name beside the amounts ("المبلغ (ريال سعودي)"), the one printed most
        const named = CURRENCY_NAMES.map(([re, code]) => ({ code, n: (text.match(new RegExp(re.source, "giu")) ?? []).length })).filter((x) => x.n).sort((a, b) => b.n - a.n)[0];
        if (sign) put("currency", sign.code, "prose", sign.conf);
        else if (named) put("currency", named.code, "prose", 0.85);
      }
    }
  }
  if (asked("incoterm")) {
    // (a rule read without its place, which Incoterms 2020 names with it, is for the sender to complete)
    const lab = labeled(rows, LABEL.incoterm!, true), m = lab && INCOTERMS.exec(lab.s);
    // (its place printed in a box of its own after the rule, as an Arabic form sets them right to left, "FOB" then
    // "جبل علي": the next box of the rule's row, a name with no figure; audit DOC-012, 11 of 34 invoices read without it)
    const own = m && !placeOf(m[2]) ? rows.flatMap((row) => { const i = row.cells.findIndex((c) => c.s.trim() === lab!.s.trim()), c = i >= 0 ? row.cells[i + 1] : undefined;
      return c && !labelish(c.s) && /^[\u0621-\u064AA-Za-z][\u0621-\u064AA-Za-z\s'.-]{1,40}$/.test(c.s.trim()) ? [c] : []; })[0] : undefined;
    if (m && own) put("incoterm", `${m[1]} ${own.s.trim()}`, lab!.way, Math.min(0.85, lab!.conf, own.c));
    // (a box that runs on to its rule's version, "DAP Shuwaikh Industrial," over "Kuwait (Incoterms 2020)", ended where
    // its version is printed: the place read whole; run C6, 14 December. Or to the place's country alone, the line above
    // left on its comma, "DAP Shuwaikh Industrial," over "Kuwait": a country's name ends a place; run C17)
    else if (m) {
      const more = lab!.first !== undefined ? lab!.s.trim().slice(lab!.first.trim().length).trim() : "";
      const whole = VERSION_TAG.test(lab!.s) || (/,$/.test(lab!.first?.trim() ?? "") && COUNTRY_BY_NAME.has(more.toLowerCase()));
      put("incoterm", `${m[1]}${placeOf(m[2]) ? ` ${placeOf(m[2])}` : ""}`, whole && placeOf(m[2]) ? "box" : lab!.way, Math.min(placeOf(m[2]) ? 0.95 : 0.8, lab!.conf));
    }
    else { const any = INCOTERMS.exec(text); if (any) put("incoterm", `${any[1]}${placeOf(any[2]) ? ` ${placeOf(any[2])}` : ""}`, "prose", 0.75); }
  }
  for (const k of ["validUntil", "latestShipment", "creditBy", "freeUntil", "produced", "eta", "effective", "inspectedAt"] as const) if (asked(k)) {
    // (the value that reads as a date: beside its label or under it, whichever a form's boxes put it)
    const f = labeled(rows, LABEL[k]!, false, (x) => !!dateIn(x)), v = f && dateIn(f.s);
    if (v) put(k, v.s, f!.way, Math.min(v.conf, f!.conf));
  }
  // a validity stated in the document's text ("Valid until 19 December 2026."), where no box labels it
  if (asked("validUntil") && !r.validUntil) {
    // ("Valid for one shipment until 6 February 2027.": what it is valid for, then until when)
    const m = /\b(?:valid(?: for [^.;:\n]{1,40}?)? (?:until|to|through|thru)|expires(?: on)?|expiry date)[:\s]+([^.;\n]{6,30})/i.exec(text.replace(/\s+/g, " ")), v = m && dateIn(m[1]);
    if (v) put("validUntil", v.s, "prose", Math.min(0.8, v.conf));
  }
  // the free time a delivery order states in its text ("Free storage until 12 November 2026."), where no box labels it
  if (asked("freeUntil") && !r.freeUntil) {
    const m = /\b(?:free (?:time|storage|days?)(?: ends| expires)?(?: on)? (?:until|till|up to|to|on)|last free day|demurrage (?:starts|from))[:\s]+([^.;\n]{6,30})/i.exec(text.replace(/\s+/g, " ")), v = m && dateIn(m[1]);
    if (v) put("freeUntil", v.s, "prose", Math.min(0.8, v.conf));
  }
  // a bank's BIC: four letters for the bank, two for its country, two for its place, three more for a branch
  for (const k of ["bic", "payBic"] as const) if (asked(k)) {
    const BIC = /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/;
    const f = labeled(rows, LABEL.bic!, false, (x) => BIC.test(x.trim().toUpperCase()));
    // a code its label names and its letters prove (a bank's four, a real country's two: "SWIFT RJHISARI") is sure, as
    // an IBAN its check digits prove is; only the text's own doubt stays (manual run 6, M82)
    const v = f?.s.trim().toUpperCase();
    if (f && v) put(k, v, COUNTRY[v.slice(4, 6)] ? "checked" : f.way, COUNTRY[v.slice(4, 6)] ? Math.max(f.conf, Math.min(0.95, f.read ?? f.conf)) : f.conf);
    // (or in a payment term's words, "…, SWIFT EBILAEAD, IBAN …": its letters prove it as a box's do; run S11)
    else if (!f) {
      const m = /\b(?:SWIFT|BIC|Swift|swift)(?:\s*(?:code|Code|CODE))?\s*[:#]?\s+([A-Z]{4}[A-Z]{2}[A-Z0-9]{2}(?:[A-Z0-9]{3})?)(?![A-Za-z0-9])/.exec(text.replace(/\s+/g, " "));
      if (m) put(k, m[1], COUNTRY[m[1].slice(4, 6)] ? "checked" : "prose", COUNTRY[m[1].slice(4, 6)] ? 0.9 : 0.6);
    }
  }
  // the seller's bank its bank details name, and the account there: an IBAN, or an account number of digits
  // (each as it runs on in its box: a bank's name and branch, or an IBAN printed in groups, often take two lines)
  if (asked("payBank")) {
    // (nor a way of paying a payment term wrapped onto its own line, "by" over "bank transfer": "transfer" is no bank)
    const banks = [...everyLabeled(rows, LABEL.payBank!, true, (x) => /[a-z\u0600-\u06ff]{3}/i.test(x) && !/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(x.trim())
      && !/^(transfers?|wire|wire transfer|t\/t|tt|draft|charges|guarantee|account|payment)\b/i.test(x.trim()))]
      // (a label's words in a line of words with no colon or box to mark them, "Our bank details never change by
      // e-mail", are a bank only when what follows names one: manual run 9, M131)
      .filter((x) => !x.inRun || BANK_WORD.test(x.s));
    // a heading of its own ("Bank details") before the word "bank" inside a line of words: "bank transfer before" over
    // "shipment" is a payment term wrapped, and "shipment" no bank
    let f = banks.find((x) => !x.inRun) ?? banks[0];
    // a name its box wrapped before its last word ("Guangzhou Merchants" over "Bank"): alone, "Bank" reads as a label
    if (f) {
      const at = f.s.trim(), end = (x: Cell) => x.s.trim().length > 3 && at.endsWith(x.s.trim());
      const r = rows.findIndex((x) => x.cells.some(end)), c = rows[r]?.cells.find(end);
      const on = c && rows[r + 1]?.cells.find((x) => (overlap(x, c) > 0 || Math.abs(x.x0 - c.x0) < 12) && /^bank(\s+(ltd\.?|limited|plc|corporation|co\.?,?\s*ltd\.?))?$/i.test(x.s.trim()));
      if (on) f = { ...f, s: `${at} ${on.s.trim()}`, conf: Math.min(f.conf, on.c), way: "runOn" };
    }
    // (the box's next lines, its SWIFT code and account, are their own fields)
    // (a line under the heading that names no bank may be the account's holder: the sender checks it; one that names a
    // bank, "Al Rajhi Bank, Buraydah", is as sure as its text: manual run 6, M82)
    const name = f?.s.replace(/\s+(swift|bic|iban|a\/c|account)\b.*$/i, "").trim();
    if (f && name) put("payBank", name, wayOf(f, name), BANK_WORD.test(name) ? f.conf : Math.min(0.85, f.conf));
    // (or in a payment term's words, the bank paid "to" before its SWIFT code: "Open account, 30 days, to Emirates NBD,
    // Al Ain, SWIFT EBILAEAD"; read from prose, for the sender to confirm; run S11)
    else if (!f) {
      // (the box's own lines, its column's above the one naming the SWIFT code: never the next column's words)
      const r = rows.findIndex((x) => x.cells.some((c) => /\b(SWIFT|BIC)\b/.test(c.s))), c = rows[r]?.cells.find((x) => /\b(SWIFT|BIC)\b/.test(x.s));
      const box = c ? [...rows.slice(Math.max(0, r - 3), r).map((x) => x.cells.find((y) => overlap(y, c) > 0 || Math.abs(y.x0 - c.x0) < 12)?.s ?? ""), c.s].join(" ") : "";
      const m = /\b(?:to|with|at|via)\s+([A-Z][^,;:]{2,40}(?:,\s*[A-Z][^,;:]{1,30})?),?\s+(?:SWIFT|BIC)\b/.exec(box.replace(/\s+/g, " "));
      if (m) put("payBank", m[1].trim(), "prose", 0.85);
    }
  }
  if (asked("payAccount")) {
    // an IBAN, or its head where the box wraps it after the bank code ("RO49 BDOB"), or an account number of digits
    // (a scan's speck between an IBAN's characters, "6789 0123.456", is none of them: its check digits prove the rest)
    const specks = (x: string) => /^[A-Z]{2}\d{2}/i.test(x.trim()) ? x.trim().replace(/(?<=[A-Z0-9])[.,'’·](?=[A-Z0-9])/gi, "") : x.trim();
    // (a Brazilian bank's branch and account, each with its check digit, "0412-7 / 88213-4": run C15; a Norwegian account
    // in its dotted groups, "1503.24.11872": run C16)
    let f = labeled(rows, LABEL.payAccount!, true, (x) => /^[A-Z]{2}\d{2}( ?[A-Z0-9]{2,})+$/i.test(specks(x)) || /^\d[\d ./-]{5,30}\d$/.test(x.trim()));
    if (f) f = { ...f, s: specks(f.s) };
    // an IBAN carries its own check digits (ISO 13616): one that fails them was misread, and the sender confirms it
    // an IBAN printed in groups that runs on to the line under it: the groups there complete it
    if (f && /^[A-Z]{2}\d{2}/i.test(f.s.trim()) && !validIban(f.s)) {
      const at = f.s.trim(), head = at.slice(0, 4), r = rows.findIndex((x) => x.cells.some((c) => specks(c.s).includes(at) || c.s.includes(head))), c = rows[r]?.cells.find((x) => specks(x.s).includes(at) || x.s.includes(head));
      const tail = (x: Cell) => x.s.trim().replace(/(?<=[A-Z0-9])[.,'’·](?=[A-Z0-9])/gi, "");
      const on = c && rows[r + 1]?.cells.find((x) => (overlap(x, c) > 0 || Math.abs(x.x0 - c.x0) < 12) && /^[A-Z0-9 ]{2,34}$/i.test(tail(x)));
      const joined = on && `${at} ${tail(on)}`;
      if (joined && validIban(joined)) f = { ...f, s: joined, conf: Math.min(f.conf, on.c) };
      // a head too short to be an IBAN at all runs on under it even where the whole fails its check digits: read whole,
      // for the sender to confirm, never the line under it alone
      else if (joined && at.replace(/\s/g, "").length < 15 && joined.replace(/\s/g, "").length <= 34) f = { ...f, s: joined, conf: Math.min(0.5, f.conf, on.c) };
    }
    // an account number in groups ("7559 1234 5678") whose last groups wrapped under it ("0012", "5678 9012"): no
    // check digits to prove the join, so the sender confirms it
    else if (f && /^\d[\d ]+\d$/.test(f.s.trim())) {
      const at = f.s.trim(), r = rows.findIndex((x) => x.cells.some((c) => c.s.includes(at))), c = rows[r]?.cells.find((x) => x.s.includes(at));
      // (its last group as short as what was left: "6222 0210 0019" over "4471 9")
      const on = c && rows[r + 1]?.cells.find((x) => Math.abs(x.x0 - c.x0) < 12 && /^\d{2,6}( \d{1,6}){0,3}$/.test(x.s.trim()));
      if (on && `${at}${on.s}`.replace(/\D/g, "").length <= 30) f = { ...f, s: `${at} ${on.s.trim()}`, conf: Math.min(0.6, f.conf, on.c) };
    }
    // an IBAN printed inside a party's box after its name, "Riyadh Office Systems n3116, IBAN SA55 8000" over "0311 6004
    // 2000 1234", where a transfer's form prints its beneficiary: by its own word "IBAN", whole across the break where its
    // check digits hold (manual run M5 F50)
    // (or in a payment term's words, "to Emirates NBD, Al Ain, SWIFT EBILAEAD, IBAN" over "AE07…": run S11)
    if (!f) {
      const m = /\bIBAN[:\s]+([A-Z]{2}\d{2}(?:[ \t]?[A-Z0-9]{1,4}){3,8})(?![A-Za-z0-9])/.exec(text.replace(/\n(?=[A-Z0-9]{4}(\s|$))/g, " "));
      if (m && validIban(m[1])) f = { s: m[1].trim(), conf: 0.95, way: "checked" };
    }
    // (one whose check digits hold is confirmed by them, wherever the box printed it)
    const iban = f && /^[A-Z]{2}\d{2}/i.test(f.s.trim());
    if (f) put("payAccount", f.s.trim(), iban && validIban(f.s) ? "checked" : f.way, iban ? (validIban(f.s) ? Math.max(0.95, f.conf) : Math.min(0.5, f.conf)) : f.conf);
  }
  for (const k of ["vessel", "voyage", "flight", "plate", "haulier", "seals", "verifyRef", "issuingBody", "buyerName", "entitlement", "customsOffice", "masterNo"] as const) if (asked(k)) {
    // (a truck's plate has figures: "Truck Terminal, Exit 18" in an address is no plate; so has a voyage's number: "Port
    // of loading" under its label is none; a vehicle box that wraps runs on under it, the trailer's plate after the
    // truck's: "Truck DMM 7319 · trailer" over "DMM 7320", run L9, D459)
    // (a vehicle box naming the truck and then its trailer, "Truck 4512 RSD, trailer" over "7731 RSD", is read whole, never
    // the trailer's plate alone: manual run M5 F54)
    // (its trailer named by its kind, "Truck 4721 RSB, reefer trailer 2290 KDS", too: manual run 6, M91)
    // (who issued it is a name, never a sentence: a registry extract's "Business" box wrapping onto "carrier" took the
    // statement under it, "This certifies that the matters above are recorded…", for its issuer: manual run M6 F67; nor
    // the agent that issued it for the carrier, "Issued by agent: Emilia Air Cargo Srl", the airline at its head being the
    // carrier: manual run M7 F73)
    // (or the plate under its "Truck" label and then its trailer, "RYD 4471 KSA, reefer trailer RYD 4472": run C6)
    const okK = k === "plate" ? (x: string) => /\d/.test(x) && (!/,/.test(x) || /^(?:truck\b)?[^,]*\d[^,]*,\s*(?:[\w-]+\s+){0,2}(?:semi-)?trailer\b/i.test(x.trim())) : k === "voyage" ? (x: string) => /\d/.test(x)
      // (nor a place and date under a signature: the role "Carrier" over "Riyadh, 8 Jan 2027" is no label of a name; run C6)
      : k === "issuingBody" ? (x: string) => !SENTENCE.test(x.trim()) && !/^(as\s+)?agents?\b/i.test(x.trim()) && !dateIn(x) : undefined;
    let f = labeled(rows, LABEL[k]!, k === "plate", okK);
    if (!f) continue;
    // (a name the box broke after its comma runs on under it: "King Abdulaziz Port," over "Dammam", manual run M5 F53)
    if (k !== "plate" && /,$/.test(f.s.trim())) { const g = labeled(rows, LABEL[k]!, true, okK); if (g && g.s.startsWith(f.s.trim())) f = g; }
    // (a vessel's box that names its voyage in words: "MV SEA HARMONY, voyage SH-2611", "PEARL CANTON V.046W"; manual
    // run 7, M104 left the voyage empty and the vessel holding both)
    // (or after a slash, as the trade writes a vessel and its voyage: "MSC Valeria / 607E"; run C8)
    const inWords = k === "vessel" ? VOYAGE_IN.exec(f.s.trim()) ?? /^(.*?\p{L}.*?)\s+\/\s+([A-Z0-9]*\d[A-Z0-9-]*)$/u.exec(f.s.trim()) : null;
    if (inWords && /\d/.test(inWords[2])) { put("vessel", inWords[1].trim(), f.way, f.conf); put("voyage", inWords[2], f.way, f.conf); }
    else if (k === "vessel" && /voy/i.test(f.label ?? "") && /^\S*\d\S*$/.test(f.s.trim()) && f.s.trim().length <= 8) {
      // "Vessel voy no. 52W": the figure is the voyage; the vessel's name is printed under the label
      put("voyage", f.s.trim(), f.way, f.conf);
      const name = labeled(rows, LABEL.vessel!, false, (x) => !/^\S*\d\S*$/.test(x.trim()) && /\p{L}{2}/u.test(x));
      if (name) put("vessel", name.s, name.way, Math.min(0.85, name.conf));
    } else if (k === "vessel" && /voyage|الرحلة/i.test(f.label ?? "")) {
      // "Vessel / voyage: BGCL ANATOLIA 0442E": the voyage is the last word when it has a figure in it
      const words = f.s.split(/\s+/), last = words[words.length - 1];
      // (the separator between them is neither's: "COSCO TAURUS / 10E", audit CR11-004)
      if (words.length > 1 && /\d/.test(last) && last.length <= 8) { put("vessel", words.slice(0, -1).join(" ").replace(/\s*[/|,-]\s*$/, ""), f.way, f.conf); put("voyage", last, f.way, f.conf); }
      else {
        put("vessel", f.s, "box", 0.85);
        // a narrow box prints the voyage under the vessel's name ("HAPAG BERLIN EXPRESS" over "024E")
        const at = f.s.trim(), i = rows.findIndex((x) => x.cells.some((c) => c.s.includes(at))), c = rows[i]?.cells.find((x) => x.s.includes(at));
        const under = c && rows[i + 1]?.cells.find((x) => (overlap(x, c) > 0 || Math.abs(x.x0 - c.x0) < 12) && /^\S*\d\S*$/.test(x.s.trim()) && x.s.trim().length <= 8);
        if (under) put("voyage", under.s.trim(), "runOn", Math.min(0.8, under.c));
      }
    } else if (k === "flight") {
      // a cell broken on a carrier's code without its number ("EK 855/12, EK" over "857/13"): the line under it goes on
      // with the next leg; none under it, a leg is missing, so the sender checks it (audit 228 KRD-03)
      const dangling = /(?:^|[\s,/;])([A-Z]{2}|[A-Z]\d|\d[A-Z])\s*[,/;]?\s*$/.test(f.s.trim());
      const at = f.s.trim(), i = rows.findIndex((x) => x.cells.some((c) => c.s.includes(at))), c = rows[i]?.cells.find((x) => x.s.includes(at));
      const under = dangling && c ? rows[i + 1]?.cells.find((x) => (overlap(x, c) > 0 || Math.abs(x.x0 - c.x0) < 12) && /^\s*\d{1,4}[A-Z]?\b/.test(x.s)) : undefined;
      const s = under ? `${at} ${under.s.trim()}` : f.s, all = flightsIn(s);
      if (all !== f.s.trim() || under || dangling) put("flight", all, under ? "runOn" : f.way, dangling && !under ? Math.min(f.conf, 0.6) : under ? Math.min(f.conf, under.c, 0.85) : f.conf);
    }
    else if (k === "buyerName") {
      // a name the column broke over two lines: its legal form under it is the name's own ("Hawally General Trading"
      // over "Company W.L.L."); a short line under it that is no address may be the name's too ("Hawally Test Imports"
      // over "p102923"), so the sender confirms it
      const at = f.s.trim(), i = rows.findIndex((x) => x.cells.some((c) => c.s.trim() === at)), c = rows[i]?.cells.find((x) => x.s.trim() === at);
      const below = c && rows[i + 1]?.page === rows[i].page && Math.abs(rows[i + 1].y - rows[i].y) <= 2.2 * rows[i].h
        ? rows[i + 1].cells.find((x) => overlap(x, c) > 0 || Math.abs(x.x0 - c.x0) < 12) : undefined;
      const s = below?.s.trim() ?? "";
      if (below && /^(company|co\.|corp\.?|corporation|inc\.?|ltd\.?|limited|llc|l\.l\.c\.?|w\.?l\.?l\.?|k\.?s\.?c\.?[cp]?\.?|gmbh|est\.|establishment|trading|group|holding)(\s|$)/i.test(s)) put(k, `${at} ${s}`, "runOn", Math.min(0.85, f.conf, below.c));
      else put(k, at, f.way, below && s && !labelish(s) && s.split(/\s+/).length <= 3 && !/[,:]|\b(p\.?\s?o\.?|box|street|st\.|road|rd\.|avenue|block|building|bldg|floor|tower|area|district|city|tel|fax|phone|cr|reg|licen[cs]e)\b/i.test(s) ? Math.min(0.6, f.conf) : f.conf);
    }
    // ("Issued by Nord Air Freight, as agent for the carrier": the capacity it signs in is no part of its name, and an
    // agent's name for the carrier's is for the sender to confirm)
    else if (k === "issuingBody") { const agent = /,?\s+(?:as\s+)?agents?\s+(?:for|of|on behalf of)\s+(?:the\s+)?(?:carrier|airline|master|shipper|owners?)\b.*$/i; put(k, f.s.replace(agent, "").trim(), f.way, agent.test(f.s) ? Math.min(0.7, f.conf) : f.conf); }
    // (a vehicle box's plates, not its words about them: the trailer's kind and the country it is registered in, "Truck
    // 4721 RSB, reefer trailer 2290 KDS (Saudi Arabia)", ran past what the plate field holds; manual run 6, M91)
    // (a province in its brackets is the plate's own: "21 E 44817 (Erbil)")
    else if (k === "plate") put(k, f.s.replace(/([,·]\s*)(?:[A-Za-z-]+\s+){1,2}((?:semi-)?trailer\b)/i, "$1$2")
      .replace(/\s*\(([^()\d]+)\)\s*$/, (all, c: string) => (Object.values(COUNTRY).some((x) => x.en.toLowerCase() === c.trim().toLowerCase()) ? "" : all)).trim(), f.way, f.conf);
    else put(k, f.s, f.way, f.conf);
  }
  if (asked("releases")) {
    const f = labeled(rows, LABEL.releases!, false, (x) => /\d/.test(x) && x.trim().split(/\s+/).length <= 3);
    if (f) put("releases", f.s.trim(), f.way, f.conf);
    // and whom it releases them to, as the order names it: "Deliver to", "Release to" (on a delivery order only: a bill's
    // "for delivery apply to" names the line's agent, never its consignee)
    const to = !r.consigneeName && asked("consigneeName") ? labeled(rows, /^(deliver to|please deliver to|release to|released to|delivery to|deliver the goods to)$/, false, (x) => /\p{L}{3}/u.test(x)) : undefined;
    if (to) put("consigneeName", to.s.trim(), to.way, to.conf);
  }
  // what a delivery order is issued against, as its delivery clause says it ("Please deliver … against one original
  // charter party bill of lading, duly endorsed, surrendered to us"): the order's own operative words, sure; a guarantee
  // or a telex release named in them before an original they stand in for (run C7)
  if (asked("against")) {
    const flat = text.replace(/\s+/g, " ");
    // (a stop after a single letter, inside a name's legal form, "Qibla Bank K.S.C.P. to the consignee", is no sentence's
    // end: run C19)
    // each clause that may say what it is issued against, the first that names a document deciding: "deliver … against
    // this order" names none, and the next one does (run C18)
    const clauses = [
      /\b(?:please )?(?:deliver|release)\b(?:[^.]|(?<=\b\w)\.)*?\bagainst\b((?:[^.]|(?<=\b\w)\.){0,160})/i.exec(flat)?.[1], /\b(?:issued|released) against\b((?:[^.]|(?<=\b\w)\.){0,160})/i.exec(flat)?.[1],
      // (or the original said handed in: "One original bill of lading, signed by the consignee, has been surrendered to
      // us"; run C9; or as a delivery order stamps it, "Original bill of lading DPN-CND-01 received"; run C18)
      /\b((?:(?:one|an|the) )?original (?:bills? of lading|B\/L)\b(?:[^.]|(?<=\b\w)\.){0,120}?\b(?:(?:has|have) been )?(?:surrendered|handed in|presented|received)\b(?! at (?:origin|the port of loading)))/i.exec(flat)?.[1],
      // (or the eBL surrendered to it for delivery, as its register records: "The electronic bill of lading has been
      // surrendered to us for delivery"; run C10)
      /\b((?:the|an|its) (?:electronic bill of lading|eB\/?L)\b(?:[^.]|(?<=\b\w)\.){0,120}?\b(?:(?:has|have) been|was|were) (?:surrendered|presented|received)\b(?! at (?:origin|the port of loading)))/i.exec(flat)?.[1],
    ];
    const what = (clause: string) => /\b(?:bank(?:'s)? guarantee|shipping guarantee|letter of indemnity|LOI)\b/i.test(clause) ? "guarantee"
      : /\btelex(?:ed)? release|\bsurrendered at (?:origin|the port of loading)|\bexpress release\b/i.test(clause) ? "telex"
      : /\beB\/?L\b|\belectronic bill of lading\b/i.test(clause) ? "ebl"
      : /\boriginal\b/i.test(clause) && /\b(?:bills? of lading|B\/L)\b/i.test(clause) ? "original" : undefined;
    const said = clauses.map((c) => (c === undefined ? undefined : what(c))).find(Boolean);
    if (said) put("against", said, "box", 0.95);
  }
  // the freight as the document states it: prepaid or collect, in its box or in its words ("FREIGHT PREPAID" stamped on
  // the bill), never a box that names neither (an amount, "as arranged"); run C5, 14 December
  if (asked("freight")) {
    // (a road consignment note's own words, who pays the carriage, CMR art. 6(1)(i) and its box "To be paid by": "paid by
    // the sender" is prepaid, "by the consignee" collect, never "paid" alone read prepaid; run C12)
    const term = (x: string) => /\bby the (consignee|receiver)\b|\bby (consignee|receiver)\b/i.test(x) ? "collect"
      : /\b(pre-?paid|freight paid|paid)\b/i.test(x) ? "prepaid" : /\b(collect|payable at destination|to collect)\b/i.test(x) ? "collect" : undefined;
    const f = labeled(rows, LABEL.freight!, false, (x) => !!term(x) && x.trim().split(/\s+/).length <= 4);
    // ("Carriage paid." in a road consignment note's words is the sender's freight, as "freight paid" is; never "Carriage
    // Paid To", the Incoterms rule; run C17)
    const said = !f ? /\b(?:freight|charges)\s*:?\s*(pre-?paid|collect)\b/i.exec(text) ?? /\b(?:freight|carriage charges|carriage)\s+(?:to be\s+)?paid by (?:the\s+)?(sender|consignor|shipper|consignee|receiver)\b/i.exec(text)
      ?? /\b(?:carriage|freight) (paid)\b(?!\s+to\b)/i.exec(text) : null;
    if (f) put("freight", term(f.s), f.way, f.conf);
    else if (said) put("freight", /^(consignee|receiver)$/i.test(said[1]) ? "collect" : term(said[1]) ?? "prepaid", "prose", sureOf(rows, said[0]));
  }
  // a certificate's code to check it with its issuer, in its text: "Verify with code TRACES-IT-26-118204"
  // the customs office a declaration was made at, where no box names it: its letterhead's line naming a port, airport or
  // border and its customs ("King Abdulaziz Port customs, Dammam" under the authority's own name; manual run M11 F109)
  if (asked("customsOffice") && !r.customsOffice) {
    const c = rows.slice(0, 4).flatMap((x) => x.cells).find((x) => /\b(port|airport|border|post|customs house|centre|center)\b/i.test(x.s) && /\bcustoms\b/i.test(x.s) && !/\bauthority\b/i.test(x.s) && !/[:：]/.test(x.s));
    if (c) put("customsOffice", c.s.trim(), "place", Math.min(0.85, c.c));
    // (or, under a customs authority's own name, the line naming its port, airport or border: "Kingdom of Saudi Arabia ·
    // King Abdulaziz Port, Dammam" under the "Zakat, Tax and Customs Authority"; sure where the document names it again,
    // its officer's "King Abdulaziz Port customs"; run C8)
    const authority = !c && rows.slice(0, 2).some((x) => x.cells.some((y) => /\bcustoms\b/i.test(y.s) && /\b(authority|administration|department|service)\b/i.test(y.s)));
    const part = authority ? rows.slice(0, 4).flatMap((x) => x.cells).flatMap((x) => x.s.split(/\s+·\s+/).map((s) => ({ s: s.trim(), c: x.c })))
      .find((x) => /\b(port|airport|border|land port)\b/i.test(x.s) && !/\b(authority|kingdom|state of|republic)\b/i.test(x.s) && !/[:：]/.test(x.s)) : undefined;
    const again = part && rows.slice(4).some((x) => x.text.toLowerCase().includes(part.s.split(",")[0].toLowerCase()));
    if (part) put("customsOffice", part.s, again ? "checked" : "place", Math.min(again ? 0.9 : 0.85, part.c));
  }
  // whether a first point of entry's declaration shows the duty paid there or the goods carried on in transit, as it says
  // it ("Duty: Paid"; "Duty collected at the first point of entry"; "in transit under seal"): run C8
  if (asked("dutyPaid")) {
    const f = labeled(rows, /^(duty|duties|customs duty|duty status|duty paid)$/, false, (x) => /\b(paid|collected|transit|suspended|deferred)\b/i.test(x));
    const said = f?.s ?? /\b(duty (?:collected|paid)|(?:in|under) transit|transit declaration|duty suspended)\b/i.exec(text.replace(/\s+/g, " "))?.[1];
    const v = said ? (/transit|suspended|deferred/i.test(said) ? "transit" : "paid") : undefined;
    // (a declaration titled a transit declaration that says again, in its own text, that the goods are in transit or the
    // duty suspended: the two agree, as a check of its own; run C27, "Transit Declaration" over "duties suspended")
    const titled = rows.slice(0, 6).some((x) => x.cells.some((c) => /^(transit declaration|بيان عبور)$/i.test(c.s.trim())));
    const again = titled && /\b((?:in|under) transit|dut(?:y|ies) suspended)\b/i.test(text.replace(/\s+/g, " "));
    if (v) put("dutyPaid", v, f ? f.way : v === "transit" && again ? "checked" : "prose", f ? f.conf : v === "transit" && again ? 0.9 : 0.85);
  }
  // a certificate of origin's form, as its title names it ("Certificate of Origin (GCC national product)", "… (Greater
  // Arab Free Trade Area)"), sure where its own certifying words say it again ("a national product of …", "… the Greater
  // Arab Free Trade Area"); a plain "Certificate of Origin" naming neither anywhere is the general form (run S1, SF-26-01030:
  // a GCC certificate left at the general form, the sender to notice). A code ("RC-GCC-27-…") is no title.
  if (asked("form")) {
    const plain = (t: string) => t.replace(/\b[A-Z0-9]+(?:[-/][A-Z0-9]+)+\b/g, " ");
    const GCC = /\b(gcc|gulf cooperation council)\b|national product|منتج وطني|مجلس التعاون/i, ARAB = /\b(gafta|greater arab free trade area)\b|منطقة التجارة الحرة العربية الكبرى|المنطقة التجارية الحرة العربية الكبرى/i;
    const head = rows.slice(0, 8).map((x) => plain(x.text)).join(" "), body = rows.slice(8).map((x) => plain(x.text)).join(" ");
    const form = ARAB.test(head) ? "arab" : GCC.test(head) ? "gcc" : undefined;
    if (form) { const again = (form === "arab" ? ARAB : GCC).test(body); put("form", form, again ? "checked" : "place", again ? 0.9 : 0.85); }
    else if (/certificate of origin|شهادة منشأ/i.test(head) && !GCC.test(body) && !ARAB.test(body)) put("form", "general", "checked", 0.9);
  }
  if (asked("verifyRef") && !("verifyRef" in r)) {
    // (a code the line broke at one of its hyphens is joined again: "SFDA-" over "81402-VK")
    const flat = text.replace(/([A-Z0-9])-\n(?=[A-Z0-9])/gi, "$1-").replace(/\s+/g, " ");
    // (or the reference straight after "Verify", as a certificate prints it beside its signature: "Verify MEWA-QSM-VHC-
    // 26-08812"; manual run 6, M88)
    const m = /\bverif(?:y|ication)\b[^.\n]{0,40}?\b(?:code|reference|ref\.?|no\.?|number)\s*[:#]?\s*([A-Z0-9][A-Z0-9/.-]{4,}[A-Z0-9])/i.exec(flat)
      ?? /\bverify\s*[:#]?\s*([A-Z0-9][A-Z0-9/.-]{4,}[A-Z0-9])(?![\w/.-])/i.exec(flat);
    if (m && /\d/.test(m[1])) put("verifyRef", m[1], "prose", 0.85);
  }
  // (an insurance document words the voyage it covers "from" and "to", in two boxes or in one)
  const voyage = kind === "charges" ? labeled(rows, VOYAGE_ONE, true, (x) => !!voyageSplit(x)) : undefined, both = voyage && voyageSplit(voyage.s);
  for (const k of ["pol", "pod"] as const) if (asked(k)) {
    // (a bill that prints both a place of receipt and a port of loading loads at the port: the place of receipt is where
    // the carrier took the goods in, a CMR's "taking over" its only place; B2, 8 Nov: "Ningbo CFS" was read for the port)
    const port = k === "pol" && kind !== "charges" ? labeled(rows, POL_PORT, true) : k === "pod" && delivery ? labeled(rows, POD_DELIVERY, true) : undefined;
    // ("to the order of the buyer", an assured's or a consignee's words, is no voyage's "to": manual run M11 F107)
    const f = port ?? labeled(rows, kind === "charges" ? VOYAGE[k] : LABEL[k]!, true, kind === "charges" ? (x) => !/^(the\s+)?order\b/i.test(x) : undefined);
    // (a CMR's "Place and date of taking over" holds the date after the place: the place alone, manual run M5 F54)
    if (f) put(k, f.s.replace(/,?\s*(\d{1,2}\s+[A-Za-z]{3,9}\.?\s+\d{4}|\d{4}-\d{2}-\d{2}|\d{1,2}[./]\d{1,2}[./]\d{2,4})\s*$/, "").trim() || f.s, f.way, f.conf);
    // (a voyage of one leg, "Hamburg to Shuwaikh Port, Kuwait", says both ends plainly: sure; one in legs, or by a way,
    // for the sender to confirm; run C9)
    else if (both) put(k, both[k], voyage!.way, Math.min(/\s(?:by|via)\s/i.test(voyage!.s) || voyage!.s.split(/\s+to\s+/i).length > 2 ? 0.85 : 0.9, voyage!.conf));
    else { const m = new RegExp(`${k === "pol" ? "port of loading" : "port of discharge"}[:\\s]+([^.;\\n]{3,60})`, "i").exec(text); if (m) put(k, m[1].trim(), "prose", 0.8); }
  }
  // a road note's border post of entry, by its own box ("Border: Nuwaiseeb"): where the goods come in, before the place
  // of delivery inland it may print too (run C6, 14 December)
  if (asked("pod") && kind === "transport") {
    const border = labeled(rows, /^(border|border post|border crossing|border of entry|point of entry|entry point|place of entry|frontier|frontier post|المنفذ|المنفذ الحدودي|منفذ الدخول)$/);
    if (border && /\p{L}{3}/u.test(border.s)) { delete r.pod; put("pod", border.s.trim(), border.way, border.conf); }
  }
  // the port of transhipment, where the bill states one: a credit that prohibits transhipment is checked against it
  // (field 43T; audit 4 FD-09: only a sender's typing ever gave it)
  if (asked("transhipAt")) {
    const f = labeled(rows, TRANSHIP, true);
    if (f) put("transhipAt", f.s, f.way, f.conf);
    else { const m = /\bport of trans{1,2}hipment[:\s]+([^.;\n]{3,60})/i.exec(text); if (m) put("transhipAt", m[1].trim(), "prose", 0.8); }
  }
  if (asked("consigneeName")) {
    let f = labeled(rows, LABEL.consigneeName!);
    // a bill to a bank's order whose name the box wrapped ("To the order of Sila Test" over "Bank") runs on to the
    // words under it ("Bank" reads as a label on its own, so the box's run-on stops short of it); the next box's own
    // label of more than one word ("Port of loading" under "To the order of the shipper") is no part of the name
    if (f && /^to (the )?order of /i.test(f.s) && !/[.,;]$/.test(f.s.trim())) {
      const at = f.s, r = rows.findIndex((x) => x.cells.some((c) => c.s.trim() === at)), c = rows[r]?.cells.find((x) => x.s.trim() === at);
      const on = c && rows[r + 1]?.cells.find((x) => Math.abs(x.x0 - c.x0) < 12 && /^[\p{L}&.' -]{2,40}$/u.test(x.s.trim()) && x.s.trim().split(/\s+/).length <= 4 && !(known(x.s.trim()) && /\s/.test(x.s.trim())));
      if (on) f = { ...f, s: `${at} ${on.s.trim()}` };
    }
    // (as sure as the reading of the box; the words "to order" the OCR garbled, "To r der", are filled for the sender to
    // confirm: a bill to order is negotiable, one to a named consignee is not)
    if (f) put("consigneeName", /^to (the )?order\b/i.test(f.s) && !/ of /i.test(f.s) ? "TO ORDER" : nearOrder(f.s) ? "TO ORDER" : f.s.replace(/[,;:\s]+$/, ""), f.way,
      nearOrder(f.s) ? Math.min(0.7, f.conf) : Math.min(0.9, f.conf));
    // and so whether the bill is to order: "To order (of …)" says it is, as sure as the box; a named consignee with no
    // order is a straight bill, filled for the sender to confirm unless the bill says it is not negotiable (run C7)
    if (f && asked("madeOut") && !nearOrder(f.s)) {
      // (or its box headed so: "Consigned to order of" over the name; run C8)
      if (/^(to )?(the )?order\b/i.test(f.s.trim()) || /\border of$/i.test(f.label?.trim() ?? "")) put("madeOut", "to_order", f.way, Math.min(0.95, f.conf));
      else if (/\p{L}{3}/u.test(f.s)) put("madeOut", "straight", "prose", /\bnon[- ]?negotiable\b|\bstraight bill\b/i.test(text) ? Math.min(0.9, f.conf) : 0.85);
    }
  }
  if (asked("notifyName")) {
    // ("Same as consignee" says so, and names no one: left for the sender)
    const f = labeled(rows, LABEL.notifyName!);
    if (f && /\p{L}{3}/u.test(f.s) && !/^same as (the )?consignee\b/i.test(f.s.trim())) put("notifyName", f.s.replace(/[,;:\s]+$/, ""), f.way, Math.min(0.9, f.conf));
  }
  if (asked("producerName")) {
    const f = labeled(rows, LABEL.producerName!);
    // (a name said in a sentence ends with it: "Producer: Najd Food Industries, Riyadh, Saudi Arabia. Batch NJ-…" is the
    // maker's name and place, never the batch after it; a legal form's dots, "Co. W.L.L.", are the name's own; run C6)
    const said = f?.s.replace(/\.\s+(?=\p{Lu}\p{Ll}+\s)[\s\S]*$/u, ""), name = f && formRunOn(rows, said!);
    // (a name whose brackets don't close was cut at its line break, "مصنع الشرقية للأثاث (Eastern" over "Furniture Factory)":
    // left for the sender to confirm; simulation SIM-S2-204)
    const open = (x: string) => (x.match(/[(（]/g)?.length ?? 0) !== (x.match(/[)）]/g)?.length ?? 0);
    if (f && name) put("producerName", name, name !== said && !formOnly(said!, name) ? "runOn" : f.way, open(name) ? Math.min(0.6, f.conf) : Math.min(0.9, f.conf));
    // an invoice whose seller certifies it made the goods ("manufactured by us at the above works"): the maker is the
    // name on its letterhead (run C11: a medicine's invoice, which the Ministry of Health releases on its maker, left it
    // for the supplier to type)
    else if (kind === "invoice" && /\b(?:manufactured|produced|made)\s+by\s+us\b|\bwe\s+are\s+the\s+(?:manufacturers?|producers?)\b/i.test(text.replace(/\s+/g, " "))) {
      const head = rows.slice(0, 4).flatMap((x) => x.cells).find((c) => endsInForm(c.s.trim()) && /\p{L}{3}/u.test(c.s) && !/[:：@·]/.test(c.s) && !known(c.s));
      if (head) put("producerName", head.s.trim(), "checked", 0.9);
    }
    // or the maker an invoice names in its text, "Vitamin C tablets manufactured by Konkan Pharma Pvt. Ltd., Thane": the
    // name up to its legal form, which ends it (run C13)
    else if (kind === "invoice") {
      const by = /\b(?:manufactured|produced|made)\s+by\s+((?:[\p{Lu}][\p{L}&'.-]*\s+){1,6}?(?:pvt\.?\s+ltd\.?|private limited|co\.,?\s+ltd\.?|ltd\.?|limited|llc|l\.l\.c\.?|gmbh|s\.p\.a\.?|s\.a\.?|inc\.?|corp\.?|co\.?|w\.l\.l\.?))(?=[\s,.;]|$)/iu.exec(text.replace(/\s+/g, " "));
      if (by && !/^us\b/i.test(by[1])) put("producerName", by[1].replace(/[,\s]+$/, ""), "checked", 0.9);
    }
  }
  if (asked("agentName")) {
    const f = labeled(rows, LABEL.agentName!);
    const name = f && formRunOn(rows, f.s);
    if (f && name) put("agentName", name, name !== f.s && !formOnly(f.s, name) ? "runOn" : f.way, Math.min(0.9, f.conf));
  }
  if (asked("issuedIn")) {
    const f = labeled(rows, LABEL.issuedIn!), c = f && countryIn(f.s);
    const chamber = rows.find((x) => /\bchamber\b|غرفة (?:ال)?تجارة/i.test(x.text) && !ORIGIN_LINE.test(x.text));
    const inline = !c ? /\b(?:issued in|country of issue)[:\s]+([^.;\n\t]{2,40})/i.exec(text) : null, ci = inline && countryIn(inline[1]);
    if (c) put("issuedIn", c, f!.way, f!.conf);
    else if (ci) put("issuedIn", ci, "prose", Math.min(0.9, sureOf(rows, inline![0])));
    // (the state itself in the letterhead, "Kingdom of Saudi Arabia", "State of Kuwait": the country it was issued in, sure;
    // a country named there otherwise, for the sender to check; run C8)
    // (each line of the head ends where it ends: "Kingdom of Saudi Arabia" over "Certificates of origin", run C17)
    else { const head = rows.slice(0, 4).filter((x) => !ORIGIN_LINE.test(x.text)).map((x) => x.text).join(" · "), at = countryIn(head), state = /\b(?:kingdom|state|sultanate|republic|emirate|government) of ([\p{L} ]{3,30}?)(?=\s*[·,|]|\s*$)/iu.exec(head.replace(/\t/g, " · "));
      // the place it was signed in, "Basra, 25 May 2027", a city the letterhead places in that country, "Basra, Iraq": two
      // statements of the document agree on where it was issued, sure (run C12)
      const signed = rows.map((x) => /^\s*([\p{L}][\p{L} .'-]{2,30}?),\s*\d{1,2}\s+\p{L}+\s+\d{4}\s*$/u.exec(x.text)?.[1]).find(Boolean);
      // (its postcode between them, "Mumbai 400020, India", as letterheads print it: run C13)
      const placed = !!signed && head.split(/[·|\t]/).some((seg) => new RegExp(`\\b${signed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s+[A-Z0-9][A-Z0-9 -]{2,8})?,`, "i").test(seg) && countryIn(seg) === at);
      const sure = (!!state && countryIn(state[1]) === at) || placed;
      if (at) put("issuedIn", at, sure ? "checked" : "place", sure ? 0.9 : 0.75);
      // (else the chamber that certifies it, wherever it stands, "Dubai Chamber", "غرفة تجارة وصناعة الرياض": the country
      // it sits in, for the sender to check; never a "Country of origin" line, which says where the goods are from: audit
      // 228 KRD-04)
      else if (chamber && countryIn(chamber.text)) put("issuedIn", countryIn(chamber.text)!, "place", 0.75); }
  }
  // who issued it, when no label says: the name at the head of the first page, for the sender to check
  // a letterhead's name its own e-mail or web address spells under it: "Gulf Bulk Chartering Co." over
  // "chartering@gulfbulk.example.com" (its first two words or more, run together): the name is the company's (run C7)
  const ownDomain = (name: string) => {
    const words = name.toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean);
    const hosts = rows.slice(0, 6).flatMap((x) => x.cells).flatMap((c) => [...c.s.matchAll(/(?:@|\bwww\.)([a-z\d-]+)\./gi)].map((m) => m[1].toLowerCase().replace(/-/g, "")));
    // (or its first word alone where that word is its own, "Rheinchem Handels GmbH" at rheinchem.de, never a word any
    // firm's name might start with: run C9)
    return hosts.some((h) => h.length >= 6 && words.some((_, k) => (k >= 1 || (h.length >= 7 && !COMMON_FIRST.test(h))) && words.slice(0, k + 1).join("") === h));
  };
  // (a firm's name ends in its legal form, "Al-Basra Land Transport Co.": the words of a bill's heading never do, so a
  // haulier named for its trade is signed for all the same; run C12)
  const FIRM_END = /\b(co|company|corp|corporation|llc|l\.l\.c|w\.l\.l|ltd|limited|gmbh|s\.a|s\.p\.a|inc|est|establishment|group|plc|b\.v|fze|fzco|jsc)\.?$/i;
  if (asked("issuingBody") && !r.issuingBody && kind === "transport") {
    const by = rows.flatMap((x) => x.cells).map((c) => ({ c, m: /^(?:for|signed for|on behalf of)\s+(?:and on behalf of\s+)?(.+?)(?:,?\s+as(?:\s+.*)?)?$/i.exec(c.s) }))// ("For the carrier, as agent" names a role, not the company: the letterhead says who; the capacity after "as", the
      // carrier's, the agent's, a multimodal transport operator's, wrapped or not, is no part of the name)
      // (nor a bill's heading, "For combined transport or port to port shipment": what the form is for, no one signing;
      // run C9 read it as the issuer)
      .find((x) => x.m && /\p{L}{3}/u.test(x.m[1]) && !/^(the\s+)?(carrier|master|shipper|agents?|consignor|delivery|release|cargo|goods)\b/i.test(x.m[1].trim())
        && (!/\b(shipments?|transport|carriage|port to port)\b/i.test(x.m[1]) || FIRM_END.test(x.m[1].trim())));
    // (the name signed for, "For Najd Haulage Co.", that the letterhead prints too is the issuer, sure: run C6)
    const same = (a: string, b: string) => a.toLowerCase().replace(/[^\p{L}\d]+/gu, "") === b.toLowerCase().replace(/[^\p{L}\d]+/gu, "");
    // (a letterhead whose name its layout cut in two cells after the mark, "AL Al-Basra | Land Transport Co.", is that
    // name whole: its row read as one; run C12)
    const heads = rows.slice(0, 2).flatMap((x) => [...x.cells.map((c) => c.s), x.cells.map((c) => c.s).join(" ")]);
    const atHead = by && heads.some((h) => same(h.replace(/^\p{Lu}{1,4}\s+(?=\p{Lu}\p{Ll})/u, ""), by.m![1].trim()));
    // (signed for by the short form of the letterhead's name, "For Al-Wafra Logistics" under "Al-Wafra Logistics &
    // Freight": the letterhead's whole name, sure; run C11)
    const squash = (a: string) => a.toLowerCase().replace(/[^\p{L}\d]+/gu, "");
    const whole = by && !atHead ? rows.slice(0, 2).flatMap((x) => x.cells).map((c) => c.s.replace(/^\p{Lu}{1,4}\s+(?=\p{Lu}\p{Ll})/u, "").trim())
      .find((h) => squash(by.m![1]).length >= 8 && squash(h).startsWith(squash(by.m![1])) && squash(h) !== squash(by.m![1]) && !/[:：@·]/.test(h)) : undefined;
    if (whole) put("issuingBody", whole, "checked", Math.min(0.95, by!.c.c));
    else if (by) put("issuingBody", by.m![1].trim(), atHead ? "checked" : "place", Math.min(atHead ? 0.95 : 0.8, by.c.c));
    // or the carrier whose letterhead it is: its first line, where it names a line, an airline or a forwarder, never the
    // address printed under it ("Shuwaikh Port, Administration Building 2" was read for "Arabian Sea Container Line",
    // 7 November)
    // (a charter party bill's master, "Master of MV Gulf Pioneer", is its carrier; the line under it saying who signed for
    // him, "Signed by the agents …, for the Master", names no carrier: manual run M10 F106 read it as the issuer)
    // (its mark before the name, "MM Master of MV Southern Star", is no part of it: run C7)
    const head = !by ? rows.slice(0, 2).flatMap((x) => x.cells).find((c) => (CARRIER.test(c.s) || /^master of (the )?(mv|m\/v|mt|m\/t|ss)\b/i.test(c.s.replace(/^\p{Lu}{1,4}\s+(?=\p{Lu}\p{Ll})/u, ""))) && !/^(signed|for|on behalf|as agents?)\b/i.test(c.s.trim())
      && !addressLine(c.s) && !/[:：]/.test(c.s) && !known(c.s)) : undefined;
    // (sure where the signature says it signs for that master: "… as agents for the Master"; run C7)
    const name = head?.s.replace(/^\p{Lu}{1,4}\s+(?=\p{Lu}\p{Ll})/u, "").trim();
    // (or where its own e-mail or web address under it spells it, "Shuaiba Maritime Agency W.L.L." over
    // "ops@shuaibamaritime.example.com": run C7)
    const master = !!name && /^master of /i.test(name) && /\b(?:as agents?|for and on behalf of|on behalf of|for)\s+the master\b/i.test(text.replace(/\s+/g, " "));
    const spelt = !!name && !master && ownDomain(name);
    // (or where the signature signs as that carrier, "As carrier, Nordsee Container Line" or "Nordsee Container Line, as
    // carrier", UCP 600 Art. 20(a)(i): run C9)
    const flat = (x: string) => x.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
    const asCarrier = !!name && !master && rows.flatMap((x) => x.cells).some((c) => { const t = flat(c.s), n = flat(name); return t === `as carrier ${n}` || t === `${n} as carrier`; });
    if (head) put("issuingBody", name!, master || spelt || asCarrier ? "checked" : "place", Math.min(master || asCarrier ? 0.95 : spelt ? 0.9 : 0.85, head.c));
  }
  // a credit's issuer is the bank whose letterhead it is: never its applicant's or beneficiary's name
  if (asked("issuingBody") && !r.issuingBody && kind === "credit") {
    const bank = rows.slice(0, 4).flatMap((x) => x.cells).find((c) => /\bbank\b|\bbanque\b|\bbanco\b|بنك|مصرف/i.test(c.s) && !/[:：]/.test(c.s) && !known(c.s));
    if (bank) put("issuingBody", bank.s, "place", Math.min(0.9, bank.c));
  }
  // a government office or chamber in the letterhead ("Ministry of Commerce and Industry", "Kuwait Chamber of Commerce
  // and" over "Industry"): the issuer of a licence or a certificate, its name run on where the line broke it
  if (asked("issuingBody") && !r.issuingBody) {
    // a name, not a line saying what it was issued under: most of its words start with a capital ("Kuwait Chamber of
    // Commerce and"), where "Issued under the international convention on customs formalities" doesn't
    const nameLike = (s: string) => {
      const w = s.split(/\s+/).filter((x) => /^\p{L}{3,}/u.test(x));
      return w.length > 0 && w.filter((x) => /^\p{Lu}/u.test(x)).length / w.length >= 0.6 && !/^(issued|certified|under|in accordance|pursuant)\b/i.test(s);
    };
    // (a letterhead's first lines are a name whatever their case: "RO veterinary authority")
    const short = (s: string) => s.trim().split(/\s+/).length <= 6 && !/^(issued|certified|under|in accordance|pursuant)\b/i.test(s);
    // (never an address: "Administration Building 2" names a building, not the body)
    // (a district court keeping a registry, "Suwon District Court, Registry Office", is a body whatever "district" says)
    const issuer = (c: { s: string }, i = 9) => (AUTHORITY.test(c.s) || CERTIFIER.test(c.s)) && (!addressLine(c.s) || /\b(district|regional|municipal|provincial)\s+court\b/i.test(c.s)) && (nameLike(c.s) || (i < 2 && short(c.s))) && !/[:：]/.test(c.s) && !known(c.s);
    const top = rows.slice(0, 6);
    const at = top.findIndex((x, i) => x.cells.some((c) => issuer(c, i)));
    // a department printed under the letterhead's name ("Mutual Marine Assurance" over "Marine Cargo Department") is
    // part of that company: the name above it is the issuer
    // (its address after it on the same line, "Marine Cargo Department · Sharq, Kuwait City", is still a department: run C9)
    const dept = (x: { s: string }) => /\b(department|division|section|unit|desk)(?:\s*[·|,–—-].*)?$/i.test(x.s.trim());
    const head = at > 0 && top[at].cells.some((x) => issuer(x, at) && dept(x)) ? top[0].cells.find((x) => nameLike(x.s) && !/[:：]/.test(x.s) && !known(x.s) && !dept(x)) : undefined;
    // (sure where its own e-mail or web address spells it: run C9)
    if (head) put("issuingBody", head.s.trim(), ownDomain(head.s.trim()) ? "checked" : "place", Math.min(ownDomain(head.s.trim()) ? 0.9 : 0.85, head.c));
    else if (at >= 0) {
      const c = top[at].cells.find((x) => issuer(x, at))!;
      // (or broken at a hyphen: "Guangdong Sub-" over "Council", the one word on the line right under it, a mark
      // printed before that line aside)
      const hyphen = /\p{L}-$/u.test(c.s);
      // (the issuer's mark in a cell of its own before the line's start, "ME" beside "Qassim", is no part of the name:
      // "Veterinary Services, Al-" over it read "Al-ME"; manual run 6, M87)
      const under = (rs: typeof top) => rs.flatMap((r) => r.cells).map((x) => ({ s: x.x0 < c.x0 - 4 && x.x1 > c.x0 ? x.s.replace(/^\p{Lu}{1,4}\s+/u, "") : x.s, x0: x.x0, x1: x.x1 }))
        .filter((x) => !(x.x1 <= c.x0 + 2 && /^\p{Lu}{1,4}$/u.test(x.s.trim())));
      const on = hyphen ? under(top.slice(at + 1, at + 2)).find((x) => (Math.abs(x.x0 - c.x0) < 4 || x.x0 < c.x0) && /^\p{L}+$/u.test(x.s.trim()))
        // (or a line under it goes on with "and …", "of …": "Public Authority for Agriculture Affairs" over "and Fish
        // Resources", the issuer's mark and its Arabic name on a row between; manual run 7, M108)
        : under(top.slice(at + 1, at + 3)).find((x) => (Math.abs(x.x0 - c.x0) < 4 || x.x0 < c.x0) && /^(and|&|of|for)\s+\p{Lu}/u.test(x.s.trim()) && nameLike(x.s) && !/[:：]/.test(x.s))
        ?? (/\b(and|of|for|&|the)$/i.test(c.s) ? top.slice(at + 1, at + 3).flatMap((x) => x.cells).find((x) => Math.abs(x.x0 - c.x0) < 4 && /^\p{L}/u.test(x.s))
        // (or too long for its line, broken after a whole word: "…, Plant Protection" over "Department", the line right
        // under it at its left edge and in its own type size, where an address or a department under a letterhead is set
        // smaller; the issuer's mark printed beside that line aside. Manual run 3, 15 November: a phytosanitary
        // certificate, a health certificate and a GCC certificate of origin each lost their name's second line)
        : (() => {
          const size = (i: number) => Math.max(0, ...(lines[i]?.words ?? []).filter((w) => w.x >= c.x0 - 4 && w.x <= c.x1).map((w) => w.h));
          const nx = (top[at + 1]?.cells ?? []).find((x) => Math.abs(x.x0 - c.x0) < 4);
          return nx && nameLike(nx.s) && !/[:：]/.test(nx.s) && size(at) > 0 && Math.abs(size(at + 1) - size(at)) < 0.6 && top[at].y - top[at + 1].y < size(at) * 1.8 ? nx : undefined;
        })());
      // the issuer's mark printed before its name ("KW", "MOCI") isn't part of it
      // (a chamber's own initials, "IHK", "CCI", are its name)
      // (its address printed after it on the same line, "Basra Chamber of Commerce · Al-Ashar, Basra, Iraq", is no part
      // of the name: run C12)
      const parts = c.s.split(/\s+[·|]\s+/);
      const own = parts.length > 1 && (AUTHORITY.test(parts[0]) || CERTIFIER.test(parts[0])) && parts.slice(1).every((x) => addressLine(x) || !!countryIn(x) || /@|www\./i.test(x)) ? parts[0] : c.s;
      const name = AUTHORITY.test(own.split(/\s+/)[0]) ? own : own.replace(/^\p{Lu}{1,4}\s+(?=\p{Lu}\p{Ll})/u, "");
      // the letterhead's own first line naming an authority is its issuer: sure; lower down, for the sender to check
      // (by where it stands, for the sender to check; sure where the document confirms it: its stamp in the body's
      // initials, "DAFF" under the signature of the "Department of Agriculture, Fisheries and Forestry"; run C7)
      const full = on ? `${name}${hyphen ? "" : " "}${on.s}` : name;
      const initials = full.split(/[\s,]+/).filter((w) => /^\p{Lu}\p{Ll}/u.test(w)).map((w) => w[0]).join("");
      // (or its acronym, the name's initials in order with some left out: "PAAF" for the "Public Authority for
      // Agriculture Affairs and Fish Resources", a word of the stamp's ring, "PAAF K" over "UWAIT")
      const acronym = (a: string) => a.length >= 3 && /^\p{Lu}+$/u.test(a) && a[0] === initials[0] && [...a].reduce((i, ch) => (i < 0 ? i : initials.indexOf(ch, i) < 0 ? -1 : initials.indexOf(ch, i) + 1), 0) > 0;
      const stamped = initials.length >= 3 && rows.slice(at + 1).some((x) => x.cells.some((y) => y.s.split(/[\s·]+/).some(acronym)));
      // (or its own address under it spells it: "Shuaiba Maritime Agency W.L.L." over "ops@shuaibamaritime.example.com")
      const spelt = !stamped && ownDomain(full);
      put("issuingBody", full, stamped || spelt ? "checked" : "place", Math.min(stamped ? 0.95 : spelt ? 0.9 : 0.85, c.c));
    }
  }
  // a certificate of origin with no chamber in its letterhead: the one in its certification box, never the exporter
  if (asked("issuingBody") && !r.issuingBody && kind === "origin") { const by = certification(rows)?.by; if (by) put("issuingBody", by.s.trim(), "place", Math.min(0.85, by.c)); }
  // a company's mark printed before its name, its own initials ("MA Mishref Air Logistics Co."), isn't part of the name
  const unmark = (x: string) => {
    const m = /^(\p{Lu}{2,4})\s+(\p{Lu}.*)$/u.exec(x.trim());
    return m && m[2].split(/\s+/).filter((w) => /^\p{Lu}/u.test(w)).map((w) => w[0]).join("").startsWith(m[1]) ? m[2] : x;
  };
  const PARTY = /^(applicant|beneficiary|consignee|buyer|buyer \/ consignee|notify|notify party|sold to|bill to|ship to|importer|for account of)$/;
  const party = (c: Cell) => rows.some((row, i) => row.cells.includes(c) && rows.slice(Math.max(0, i - 2), i).some((up) => up.cells.some((u) => overlap(u, c) > 0 && fits(PARTY, u.s))));
  // a name starts with a capital or a digit and isn't a sentence of the document's text ("feed pellets ..., for export to X Co.")
  // (nor the document's own title: "Marine Cargo Insurance Certificate" names what it is, not who issued it)
  // (nor a figure with its unit, "6,250 KG": "KG" a German firm's legal form too; audit 228 KRD-13)
  // (nor the name read already for a party, the consignee's beside its Arabic label: KRD-13)
  const partyRead = (s: string) => Object.entries(r).some(([k, v]) => k.endsWith("Name") && typeof (v as ReadValue | undefined)?.value === "string" && (v as ReadValue).value === unmark(s));
  const nameCell = (c: Cell) => /^(?!\p{Ll})[\p{L}\d]/u.test(c.s.trim()) && c.s.length <= 90 && !titleCell(c.s) && !/^\d[\d.,\s]*[\p{L}.³]{0,6}$/u.test(c.s.trim()) && !partyRead(c.s);
  if (asked("issuingBody") && !r.issuingBody) {
    // (an insurer's letterhead names it by its trade, "Property & Casualty", "Assurance": else a subtitle under it saying
    // what the document covers, "Marine cargo · ORIGINAL", was taken for its name; review after batch AC, D317)
    const COMPANY = /\b(co\.?|company|ltd\.?|limited|llc|l\.l\.c\.?|inc\.?|corp\.?|gmbh|ag|s\.a\.?|a\.s\.?|fze|fzco|w\.l\.l\.?|plc|line|lines|shipping|logistics|chamber|cargo|freight|forwarding|transport|airlines|airways|insurance|assurance|casualty|underwriters|takaful)\b/i;
    const SIDE = /^(shipper|sender|consignor|exporter|seller|consignee|notify|notify party|applicant|beneficiary|buyer|importer)$/;
    const beside = (c: Cell) => rows.some((row) => row.cells.includes(c) && row.cells.some((u) => u.x1 <= c.x0 + 2 && fits(SIDE, u.s)));
    // a heading that only says "Company" is a label, not a name
    // (a mark printed before the name, "AG" of "AG  Allianz Global Corporate and Specialty SE", is no name even where it
    // spells a legal form: manual run M11 F107; nor is a European company's form after its name missed, "SE", "NV")
    const mark = (c: Cell) => /^\p{Lu}{1,4}$/u.test(c.s.trim());
    const named = rows.slice(0, 6).flatMap((x) => x.cells).find((c) => (COMPANY.test(c.s) || (/\s/.test(c.s.trim()) && endsInForm(c.s))) && !mark(c) && nameCell(c) && !/^(the )?(company|co\.?)$/i.test(c.s.trim()) && !/[:：]/.test(c.s) && !known(c.s) && !party(c) && !beside(c));
    if (named) put("issuingBody", unmark(named.s), ownDomain(unmark(named.s)) ? "checked" : "place", Math.min(ownDomain(unmark(named.s)) ? 0.9 : 0.7, named.c));
  }
  if (asked("issuingBody") && !r.issuingBody) {
    const head = rows.slice(0, 4).flatMap((x) => x.cells).find((c) => c.s.length >= 6 && nameCell(c) && /\p{L}{3}/u.test(c.s) && !/@|^(page|www\.)/i.test(c.s) && !/[:：]/.test(c.s) && !known(c.s));
    if (head) put("issuingBody", unmark(head.s), ownDomain(unmark(head.s)) ? "checked" : "place", Math.min(ownDomain(unmark(head.s)) ? 0.9 : 0.7, head.c));
  }
  if (asked("container")) {
    // the document's own number can look like one (a carrier's B/L "MAEU2065353"): not a container
    const own = String(r.number?.value ?? "").replace(/\s/g, "");
    const found = [...new Set([...text.matchAll(/\b([A-Z]{3}[UJZ])\s?(\d{6})[\s-]?(\d)\b/g)].map((m) => `${m[1]}${m[2]}${m[3]}`))].filter((x) => x !== own);
    // a number that fails its check digit is read as printed and marked for the sender to check
    if (found.length) put("container", found.join(", "), found.every(containerOk) ? "checked" : "prose", found.every(containerOk) ? 1 : 0.6);
    else { const f = labeled(rows, /^(container|container no\.?|container number|container nos?\.?|cntr no\.?|ctnr no\.?)$/, false, (x) => /^[A-Z]{4}\s?\d{6,7}$/.test(x.trim())); if (f) put("container", f.s.replace(/\s/g, ""), f.way, 0.6); }
  }
  // a transport document's number: an air waybill's by its check digit, found by its shape (three digits, a dash,
  // eight digits whose last checks the seven before) where no heading names it
  // (an air waybill's alone: a CMR or a bill numbered in eleven digits keeps its own form, audit CR11-006)
  if (air && kind === "transport" && !r.number && asked("number")) {
    const m = [...text.matchAll(/\b(\d{3})-(\d{4})\s?(\d{4})\b/g)].find((x) => awbOk(x[2] + x[3]));
    if (m) put("number", `${m[1]}-${m[2]}${m[3]}`, "checked", 0.9);
  }
  if (air && kind === "transport" && r.number) {
    const m = /^(\d{3})[-\s]?(\d{4})\s?(\d{4})$/.exec(String(r.number.value).trim());
    if (m) r.number = rv(`${m[1]}-${m[2]}${m[3]}`, awbOk(m[2] + m[3]) ? 1 : 0.8);
  }
  // (the master's by its own check digit too: one that fails it is read as printed and marked to check; run C5)
  if (r.masterNo) {
    const m = /^(\d{3})[-\s]?(\d{4})\s?(\d{4})$/.exec(String(r.masterNo.value).trim());
    if (m) r.masterNo = rv(`${m[1]}-${m[2]}${m[3]}`, awbOk(m[2] + m[3]) ? 1 : Math.min(0.8, r.masterNo.confidence));
  }

  // amounts: the credit's or the charges' amount, the premium
  if (asked("total") && kind !== "invoice") {
    // (a bank's own form states its one amount under "Amount": a transfer's, the field 32A of its message, "USD 9,000.00";
    // a request for payment's, the collection's or the drawing's, "USD 35,000.00" under "Amount" beside its reference)
    const bankForm = extra.includes("total");
    // (a request that labels the amount it asks, "To pay against release of the documents USD 45,585", the collection's
    // amount and the charges for the drawee's account it adds, states that over the collection's "Amount" in its head:
    // manual run E6, F4)
    const toPay = bankForm ? labeled(rows, /^(to pay|to pay against (the )?release of (the )?documents|to pay against (the )?documents|amount to pay|amount payable against (the )?documents|المبلغ المطلوب)$/, false, isAmount) : undefined;
    // (a request for payment's last row states what it asks, the amount honoured with the bank's charges added and
    // converted: "Total due, at 1 USD = 0.3061 KWD | KWD 13,931.940", its label qualified by the rate; never the
    // honoured amount first under its "Amount" column: manual run C13; "Total to pay | KWD 4,740.056" as well, run C17; a
    // Murabaha contract's price, "Murabaha price, payable by 31 May 2028 | KWD 14,186.620", what it sells the goods at, run C19)
    const dueRow = bankForm ? [...rows].reverse().find((x) => x.cells.length >= 2 && (/^(total|amount|balance|total amount|net amount|net) (due|payable|to pay)\b(?!\s+(by|on|before|within)\b)/i.test(x.cells[0].s.trim()) || /^(murabaha|sale|selling|deferred) price\b/i.test(x.cells[0].s.trim())) && isAmount(x.cells[x.cells.length - 1].s)) : undefined;
    const due = dueRow && dueRow.cells[dueRow.cells.length - 1];
    const f = toPay ?? (due ? { s: due.s.trim(), conf: Math.min(0.95, due.c), way: "box" as const } : undefined) ?? labeled(rows, LABEL.total!, false, isAmount) ?? (bankForm ? labeled(rows, /^(amount|transfer amount|amount transferred|instructed amount|amount sent|collection amount|amount of (the )?collection|bill amount|amount claimed|المبلغ|مبلغ التحصيل)$/, false, (x) => amountIn(x) !== undefined) : undefined), n = f && amountIn(f.s);
    if (n !== undefined) put("total", n, f!.way, f!.conf);
    const cur = f && /\b([A-Z]{3})\b/.exec(f.s)?.[1];
    if (cur && CURRENCIES.has(cur)) { delete r.currency; put("currency", cur, "checked", 1); }
    // a charges document's own box headed "Total" over its amount, beside the charges it adds up ("Ocean freight ... USD
    // 950.00", "Origin charges ... USD 180.00", "Total USD 1,130.00"): manual run M4 F43 read a charge for the total
    if (!r.total && kind === "charges") {
      // (the box's own label, alone in its cell, the amount starting right under it: never "Total EUR 1,225.00" in prose,
      // read below as that, for the sender to confirm)
      const t = rows.flatMap((row, i) => row.cells.filter((c) => /^total(\s*\([A-Z]{3}\))?$/i.test(c.s.trim())).map((c) => ({ c, b: under(rows, i, c, false) })))
        .map(({ c, b }) => b && Math.abs(b.x0 - c.x0) < 12 && /^([A-Z]{3}\s*)?\d[\d,.\s]*(\s*[A-Z]{3})?$/.test(b.s.trim()) && amountIn(b.s) !== undefined ? b : undefined).find(Boolean);
      const m = t && amountIn(t.s);
      if (m !== undefined) {
        put("total", m, "box", Math.min(0.9, t!.c));
        const tc = /\b([A-Z]{3})\b/.exec(t!.s)?.[1];
        if (tc && CURRENCIES.has(tc)) { delete r.currency; put("currency", tc, "checked", 1); }
      }
    }
    // no heading names it: a charges table's last "Total" row ("Total", "Total (EUR)") and its amount
    if (!r.total) {
      const row = [...rows].reverse().find((x) => x.cells.length >= 2 && /^total(\s*\(?[A-Z]{3}\)?)?:?$/i.test(x.cells[0].s.trim()) && amountIn(x.cells[x.cells.length - 1].s) !== undefined);
      if (row) put("total", amountIn(row.cells[row.cells.length - 1].s)!, "box", Math.min(0.9, row.cells[row.cells.length - 1].c));
    }
  }
  // what a freight invoice bills after arrival, each row it labels as one summed: the customs value takes its freight to
  // the port alone (GCC Valuation Rules Art. 1(5), WTO Valuation Agreement Art. 8.2; audit 228 KDL-01, the owner: "Why
  // aren't all calculations done automatically?"); its sender confirms the sum where it is read with low confidence
  if (asked("afterImport")) {
    const seen = new Set<string>();
    let sum = 0, conf = 1, way: Way = "box";
    for (const f of everyLabeled(rows, LABEL.afterImport!, false, isAmount)) {
      const n = amountIn(f.s), k = `${f.label}|${f.s}`;
      if (n === undefined || n <= 0 || seen.has(k)) continue;
      seen.add(k); sum += n; conf = Math.min(conf, f.conf); way = f.way;
    }
    if (seen.size) put("afterImport", Math.round(sum * 1000) / 1000, way, conf);
  }
  let premiumSaid: Found | undefined;
  if (asked("premium")) {
    const f = labeled(rows, LABEL.premium!), n = f && amountIn(f.s);
    if (n !== undefined) put("premium", n, f!.way, f!.conf);
    if (n !== undefined) premiumSaid = f;
  }
  // the date of shipment where it isn't the issue date (UCP 600 Arts. 20(a)(ii), 23(a)(iii), 24(a)(ii); audit DOC-005): a
  // bill's own words, "shipped on board" or "received for shipment", and the date its on-board notation, an air
  // waybill's flight notation or a road note's taking over gives; read for the sender to confirm
  if (kind === "transport") {
    const flat = text.replace(/\s+/g, " ");
    if (asked("boarding")) {
      // (a bill received for shipment says so in its own clause, and its on-board notation says "shipped on board" too:
      // the clause says which bill it is)
      if (/\breceived for shipment\b/i.test(flat)) put("boarding", "received", "prose", 0.85);
      // (the clause that opens a line of the bill, "Shipped on board in apparent good order …", says which bill it is: run C7)
      else if (/(?:^|\n|\.\s)(?:shipped|laden) on board\b/i.test(lines.map((l) => l.text).join("\n"))) put("boarding", "shipped", "box", 0.95);
      else if (/\b(?:shipped|laden) on board\b/i.test(flat)) put("boarding", "shipped", "prose", 0.85);
    }
    if (asked("onBoard")) {
      // (a shipped bill's box labelled "Shipped on board" or "On-board date", a road note's "Place of taking over" and an
      // air waybill's flight date, hold their date as any labelled box does: run C23, the CMR's "Kayseri, 20 May 2028"; run
      // C20, the house bill's "Shipped on board 22 Feb 2028" left for the forwarder as if read from its clauses; a bill
      // received for shipment dates its loading only by the notation added to it, which its sender confirms, DOC-005)
      const box = /\breceived for shipment\b/i.test(flat) ? undefined : labeled(rows, /^(?:(?:shipped|laden) on board(?: date)?|on[- ]board(?: notation)?(?: date)?|date (?:shipped )?on board|(?:place (?:and date )?|date )of taking over(?: the goods)?|actual flight date|flight date)$/i, false, (x) => !!dateIn(x));
      const bd = box && dateIn(box.s);
      if (bd) put("onBoard", bd.s, box!.way, Math.min(bd.conf, box!.conf));
      else {
      const m = /\b(?:(?:shipped|laden) on board(?: date| on| the vessel)?|on[- ]board(?: notation)?(?: date)?|actual flight date|flight date|date of (?:taking over|dispatch)|(?:place and )?date of taking over the goods)\b[:\s]*([^;]{0,40})/i.exec(flat);
      const d = m ? dateIn(m[1]) : undefined;
      if (d) put("onBoard", d.s, "prose", Math.min(0.85, d.conf));
      }
    }
  }
  // the Institute Cargo Clauses it covers on, where it prints them: "Institute Cargo Clauses (A)", "ICC (C)"; "all
  // risks" alone is (A) as the trade says it, for the sender to confirm (OD-49)
  if (asked("clauses")) {
    const flat = text.replace(/\s+/g, " "), m = /\b(?:institute cargo clauses|I\.?C\.?C\.?)\s*\(?\s*([ABC])\s*\)?(?![\w])/i.exec(flat);
    // (named in full, "Institute Cargo Clauses (A)" or "ICC (A)", it is what the cover is: sure; run C9)
    if (m) put("clauses", m[1].toUpperCase(), "box", 0.95);
    else if (/\ball risks\b/i.test(flat)) put("clauses", "A", "prose", 0.6);
  }

  // the goods table, and its totals checked against its lines
  // the country the document states for all its goods: under its own label (one that names a country: a goods table's
  // "Origin" heading over a wrapped cell names none), or a certificate's attestation ("... originate in China.")
  const origin = (() => {
    const f = labeled(rows, ORIGIN_LABEL, false, (x) => countryIn(x) !== undefined);
    if (f) return countryIn(f.s);
    for (const row of rows) { const m = /\boriginat(?:e|es|ing) in (?:the )?([^.;]{3,60})/i.exec(row.cells.map((c) => c.s).join(" ")); const c = m ? countryIn(m[1]) : undefined; if (c) return c; }
    // or said in its text, wherever the line breaks: "... Country of origin:" over "Saudi Arabia (national product)." (run C6)
    const said = /\b(?:country of origin|origin of (?:the )?goods|goods of|product of)\s*:?\s*([^.;:]{3,60})/i.exec(text.replace(/\s+/g, " "));
    if (said && countryIn(said[1])) return countryIn(said[1]);
    // or by its people's word: "the goods described are of Spanish origin" (run C8)
    const of = /\b(?:are|is|be|being|goods|products?) of ([\p{L}]+(?: [\p{L}]+)?) origin\b/iu.exec(text.replace(/\s+/g, " "));
    return of ? DEMONYM[of[1].toLowerCase()] ?? countryIn(of[1]) : undefined;
  })();
  const tb = table(rows);
  if (tb && (kind === "invoice" || kind === "packing" || kind === "origin")) {
    const lines = goodsLines(tb, origin);
    if (lines.length && tb.unread.length) r.unreadColumns = tb.unread.map((c) => c.s);
    if (lines.length) r.lines = lines.map((l) => { const c = Object.fromEntries(Object.entries(l).filter(([k]) => LINE[kind].includes(k as keyof ReadLine))) as ReadLine; if (PRINTED.has(l)) PRINTED.set(c, PRINTED.get(l)!); return c; });
    const totalOf = (k: keyof ReadLine) => {
      const cells = tb.total?.cells.filter((c) => colOf(tb.cols, c)?.k === k) ?? [];
      const cell = cells[cells.length - 1];
      const n = cell ? (k === "packages" ? countIn : k === "netKg" || k === "grossKg" ? kgIn : amountIn)(cell.s) : undefined;
      const sum = lines.reduce((t, l) => t + Number(l[k]?.value ?? 0), 0);
      // (its lines confirm it only to half its last printed unit, and it is never surer than the OCR read its cell:
      // audit CR11-002)
      const decimals = /[.,](\d{1,2})\s*\D*$/.exec(cell?.s ?? "")?.[1]?.length ?? 0, half = 0.5 * 10 ** -decimals;
      return n === undefined || !cell ? undefined : { n, conf: Math.min(cell.c ?? 1, Math.abs(n - sum) <= half + 1e-9 ? 1 : 0.85) };
    };
    if (kind === "invoice") {
      // the total row's last amount (a total printed without a column under it, too: net, tax, then the total), not the
      // packages and weights the row may go on to ("192,000.00  3,000  15,000  16,200")
      const sum = lines.reduce((t, l) => t + Number(l.value?.value ?? 0), 0);
      const at = tb.total?.cells.filter((c) => amountIn(c.s) !== undefined && !["qty", "packages", "netKg", "grossKg"].includes(colOf(tb.cols, c)?.k ?? "")).pop();
      const n = at && amountIn(at.s);
      if (n !== undefined) put("total", n, Math.abs(n - sum) < 0.01 ? "checked" : "box", Math.min(Math.abs(n - sum) < 0.01 ? 1 : 0.85, at!.c));
    }
    if (kind === "packing") for (const k of ["packages", "netKg", "grossKg"] as const) { const x = totalOf(k); if (x) put(k, x.n, "box", x.conf); }
  }
  if ((kind === "packing" || kind === "invoice") && asked("marks") && !r.marks) {
    // the marks printed under or beside their label (a block's, or a "Marks & Nos." heading over the goods), over the
    // lines the block runs on
    const f = labeled(rows, LABEL.marks!, true, (x) => /[\p{L}\d]{2}/u.test(x));
    // (marks said in a sentence end with it, its full stop no part of them: "GHT/NUW/1-600. Kept at -18 °C."; run C6; and
    // before a sentence opening on a count, "GHT/SWK/C14/1-465. 24 cones of 1.667 kg per bag."; run C14)
    if (f) put("marks", f.s.replace(/\.\s+(?=\p{Lu}\p{Ll}|\d[\d.,]*\s+\p{Ll})[\s\S]*$/u, "").replace(/\.$/, ""), f.way, Math.min(0.9, f.conf));
    // or opening a sentence of the text: "Marks GHT/SAL/1-400. We certify …" (run C8)
    const said = !f ? lines.map((l) => /(?:^|[.;]\s+)(?:shipping )?marks(?: (?:and|&) (?:nos?\.?|numbers))?\s*:?\s+([A-Z0-9][A-Z0-9/&.-]*[/-][A-Z0-9/&.-]*[A-Z0-9])(?=[.,;]?(?:\s|$))/i.exec(l.text.replace(/\s+/g, " "))).find(Boolean) : null;
    if (said) put("marks", said[1], "box", 0.9);
  }
  // lines that don't say what their packages are, where the document's total does ("Total: 900 CARTONS")
  if (kind === "packing" && r.lines?.length && r.lines.every((l) => !l.kind)) {
    const total = tb?.total?.cells.find((c) => tb && colOf(tb.cols, c)?.k === "packages")?.s;
    // (the table's own "Packages" heading is a label too: every one is looked at)
    const k = [total, ...[...everyLabeled(rows, LABEL.packages!)].flatMap((f) => [f.s, f.label])].map(kindIn).find(Boolean);
    if (k) for (const l of r.lines) if (l.packages) l.kind = rv(k, 0.85);
  }
  // an invoice's total printed with its label below the goods ("Invoice total amount: 3,443.85", "Total due"): the
  // last one on the document, as freight, insurance and tax come before it; sure when it is the lines' sum
  if (kind === "invoice" && asked("total") && !r.total) {
    const money = (x: string) => amountIn(x.replace(/^[^\d-]*/, ""));
    const all = [...everyLabeled(rows, LABEL.total!, false, (x) => money(x) !== undefined)];
    // "Total facture  24.99  5.00  29.99": the line's last amount (net, tax, then the total)
    const f = all[all.length - 1], n = f && [f.s, ...(f.rest ?? [])].map(money).filter((x) => x !== undefined).pop();
    if (n !== undefined) {
      const sum = (r.lines ?? []).reduce((t, l) => t + Number(l.value?.value ?? 0), 0);
      put("total", n, Math.abs(n - sum) < 0.01 ? "checked" : f!.way, Math.min(Math.abs(n - sum) < 0.01 ? 1 : 0.85, f!.conf));
      const cur = /\b([A-Z]{3})\b/.exec(f!.s)?.[1];
      if (cur && CURRENCIES.has(cur) && !r.currency) put("currency", cur, "checked", f!.conf);
    }
  }
  // a declaration of one line whose table prints no value states it once for all ("Value: SAR 69,000.00 (USD 18,400.00)"):
  // the line's value and the total, in the currency it names first (manual run M5 F58)
  if (kind === "invoice" && r.lines?.length === 1 && !r.lines[0].value) {
    const v = labeled(rows, /^(value|declared value|customs value|fob value|statistical value|invoice value)$/, false, (x) => amountIn(x.replace(/^[^\d-]*/, "")) !== undefined);
    const n = v && amountIn(v.s.replace(/^[^\d-]*/, ""));
    if (n !== undefined && n !== null) {
      r.lines[0].value = rv(n, Math.min(0.85, v!.conf));
      if (asked("total") && !r.total) put("total", n, v!.way, Math.min(0.85, v!.conf));
      const cur = /\b([A-Z]{3})\b/.exec(v!.s)?.[1];
      if (cur && CURRENCIES.has(cur) && !r.currency) put("currency", cur, "checked", 0.85);
    }
  }
  if (kind === "transport" && tb) {
    for (const k of ["packages", "grossKg"] as const) {
      // the table's total, where it prints one; else the first figure in the column: a weight in kilograms, not the
      // volume printed in the same column ("10.33 M3"). A note listing several goods, each on its row with its own
      // figure and no total under them, states their sum: read as that, for the sender to confirm.
      const figure = k === "grossKg" ? kgIn : amountIn;
      const total = tb.total?.cells.filter((x) => colOf(tb.cols, x)?.k === k).pop(), t = total && figure(total.s);
      if (t !== undefined) { put(k, t, "box", Math.min(0.9, total!.c)); continue; }
      const cells = tb.body.flatMap((row) => row.cells.filter((x) => colOf(tb.cols, x)?.k === k)).filter((x) => k !== "grossKg" || !/m3|cbm|m³/i.test(x.s));
      // the goods rows: those holding a figure under the packages or the weight (a description's wrapped line, or a line
      // of prose under the table, holds none)
      const at = (row: Row, c: "packages" | "grossKg") => row.cells.find((x) => colOf(tb.cols, x)?.k === c && FIGURE.test(x.s.trim()) && (c !== "grossKg" || !/m3|cbm|m³/i.test(x.s)));
      // the packages printed in one run with the description, across both headings ("5,400 cartons Frozen whole…")
      const runIn = (row: Row) => k === "packages" ? row.cells.map((x) => ({ x, m: COUNTED.exec(x.s.trim()) })).find((y) => y.m && colOf(tb.cols, y.x)?.k === "desc") : undefined;
      // each row's own, under its heading or in that run (a waybill of four containers, "200 pallets Vitreous china…" over
      // "26 pallets Glazed ceramic…" on each: manual run M8 F88 read the first row's 200 for all 278)
      const of = (row: Row) => { const x = at(row, k); if (x) return figure(x.s); const y = runIn(row); return y ? countIn(y.m![1]) : undefined; };
      const each = tb.body.filter((row) => at(row, "packages") || at(row, "grossKg") || runIn(row)).map(of);
      if (each.length > 1 && each.every((n) => n !== undefined)) { put(k, each.reduce((a, n) => a! + n!, 0)!, "added", 0.8); continue; }
      const c = (k === "grossKg" ? cells.find((x) => /kg/i.test(x.s)) : undefined) ?? cells[0], n = c && figure(c.s);
      if (n !== undefined) { put(k, n, "box", Math.min(0.9, c!.c)); continue; }
      const run = tb.body.map(runIn).find(Boolean);
      if (run) put(k, countIn(run.m![1])!, "runOn", Math.min(0.9, run.x.c));
    }
  } else if (kind === "transport") {
    for (const k of ["packages", "grossKg"] as const) { const f = labeled(rows, LABEL[k]!, false, figureFirst), n = f && (k === "packages" ? countIn : kgIn)(f.s); if (n !== undefined) put(k, n, f!.way, Math.min(0.9, f!.conf)); }
  }
  // a gross weight stated in the goods' own words, "115 cartons, HTI-DSK-1/115, 5,060 kg gross", where no box or column
  // heads it (manual run M5 F54)
  if (kind === "transport" && asked("grossKg") && !r.grossKg) {
    const m = /(\d[\d,.]*)\s*kgs?\s+gross\b/i.exec(text.replace(/\s+/g, " ")) ?? /\bgross(?: weight)?\s*[:\s]\s*(\d[\d,.]*)\s*kgs?\b/i.exec(text.replace(/\s+/g, " "));
    const n = m && kgIn(`${m[1]} kg`);
    if (n !== undefined && n !== null) put("grossKg", n, "prose", 0.85);
  }
  // the credit an invoice is drawn under: its label, else "documentary credit STB-ILC-26-001027" in the payment terms
  if (asked("creditRef")) {
    const REF = /^[A-Z0-9][A-Z0-9/.-]{4,}$/i;
    const f = labeled(rows, LABEL.creditRef!, false, (x) => REF.test(x.trim().split(/\s+/)[0]) && /\d/.test(x));
    // (a cell the line broke at a hyphen runs on in the cell under it: "Documentary credit STB-" over "ILC-26-0748, …")
    const runOn = rows.flatMap((row, i) => row.cells.filter((c) => /-$/.test(c.s.trim())).map((c) => {
      const under = rows[i + 1]?.cells.find((x) => Math.abs(x.x0 - c.x0) < 12 || overlap(x, c) > 0);
      return under ? `${c.s.trim()}${under.s.trim()}` : "";
    })).filter(Boolean);
    // (the cell rejoined first: the text's own line ends at the hyphen, "QB-ILC-27-" read alone; run C13)
    const flat = [...runOn, text.replace(/-\n/g, "-")].join("\n").replace(/\s+/g, " ");
    // (or the payment term naming the credit once and its number after: "documentary credit at sight, …, credit
    // STB-ILC-26-1161")
    const m = /(?:documentary credit|letter of credit|\bl\/c|\blc|\bcredit)\s*(?:no\.?|number|ref\.?|#)?\s*[:.]?\s*([A-Z0-9][A-Z0-9/.-]{4,}\d[A-Z0-9/.-]*)(?<!-)(?![A-Z0-9/.-])/i.exec(flat);
    if (f) put("creditRef", f.s.trim().split(/\s+/)[0].replace(/[.,;]$/, ""), f.way, f.conf);
    else if (m) put("creditRef", m[1].replace(/[.,;]$/, ""), "prose", 0.85);
  }
  // a credit's amount ("Amount  USD 20,000.00", MT700's "Currency code, amount"), and its currency with it. An
  // amendment's is its new amount (MT707 field 34B), never the increase or decrease it states (fields 32B, 33B), whose
  // label can break before its last word ("Increase of documentary credit" over "amount"): unread where it prints none
  if (kind === "credit" && asked("total") && !r.total) {
    const changed = rows.some((x) => /\b(increase|decrease) of (the )?(documentary )?credit\b/i.test(x.text));
    const f = labeled(rows, /^((34b:?\s*)?new (documentary )?credit amount( after amendment)?|new amount)$/)
      ?? (changed ? undefined : labeled(rows, /^(amount|credit amount|amount of credit|currency code,? amount|maximum (credit )?amount|32b)$/)), n = f && amountIn(f.s);
    if (n !== undefined) {
      put("total", n, f!.way, f!.conf);
      const code = /\b([A-Z]{3})\b/.exec(f!.s)?.[1];
      if (code && CURRENCIES.has(code)) { delete (r as Record<string, unknown>).currency; put("currency", code, f!.way, f!.conf); }
    }
  }
  // the documents a credit calls for: the lines of its documents-required clause (MT700 field 46A)
  if (asked("calls")) {
    const at = rows.findIndex((x) => /^(46a:?\s*)?(documents required|required documents|documents called for|documents to be presented)\b/i.test(x.text.trim()));
    if (at >= 0) {
      // (the clause may start on its label's own line: "Documents required: signed commercial invoice; …")
      const head = rows[at].text.trim().replace(/^(46a:?\s*)?(documents required|required documents|documents called for|documents to be presented)\s*[:.]?\s*/i, "");
      const got: string[] = head ? [head] : [];
      // (as sure as the least sure word of its lines)
      let sure = head ? Math.min(...rows[at].cells.map((c) => c.c)) : 1;
      for (let i = at + 1; i < rows.length && rows[i].page === rows[at].page && got.length < 20; i++) {
        if (rows[i - 1].y - rows[i].y > 4 * Math.max(rows[i].h, rows[i - 1].h)) break;
        if (/^(47a|additional conditions|charges|period for presentation|this credit is subject)\b/i.test(rows[i].text.trim())) break;
        // a line the clause wrapped mid-phrase ("… health" over "certificate; CMR …") runs on; any other is its own item
        const t = rows[i].text;
        sure = Math.min(sure, ...rows[i].cells.map((c) => c.c));
        if (got.length && /^\p{Ll}/u.test(t.trim()) && !/[;.:]\s*$/.test(got[got.length - 1])) got[got.length - 1] += ` ${t.trim()}`;
        else got.push(t);
      }
      if (got.length) put("calls", got.join("; "), "box", Math.min(0.9, sure));
    }
  }
  // the insurance cover a credit calls for ("insurance certificate for 110 % of the CIF value")
  if (asked("cover")) {
    // ("110 %", or as a SWIFT message writes it, "110 PCT")
    const m = /insurance[^;\n]{0,80}?\b(1\d\d)\s*(?:%|pct\b|per ?cent\b)/i.exec(text) ?? /\b(1\d\d)\s*(?:%|pct\b|per ?cent\b)\s*(?:of\s+(?:the\s+)?)?(?:cif|cip|invoice)/i.exec(text);
    if (m) put("cover", Number(m[1]), "prose", 0.85);
  }
  // the bank a credit is available with ("Available with: Any bank, by negotiation"; MT700 field 41a)
  if (asked("availableWith")) {
    const f = labeled(rows, /^((41a:?\s*)?available with( by)?|available with \.\.\. by \.\.\.|credit available with)$/);
    const bank = f?.s.split(/,|\bby (?:negotiation|payment|acceptance|deferred payment)\b/i)[0].trim();
    if (bank) put("availableWith", /^any bank\b/i.test(bank) ? "Any bank" : bank, f!.way, f!.conf);
  }
  // a credit as amended: the amendment's number (MT707 field 26E, "Number of amendment")
  if (asked("amendment")) {
    const f = labeled(rows, /^((26E:?\s*)?number of amendment|amendment (no\.?|number))$/), n = f && /^\d{1,3}\b/.exec(f.s.trim());
    if (n) put("amendment", n[0], f!.way, f!.conf);
  }
  // the rules a credit is subject to (MT700 field 40E: "UCP LATEST VERSION", "EUCP LATEST VERSION")
  if (asked("rules")) {
    const m = /\b(EUCP|UCP)(?:URR)?\s+LATEST\s+VERSION\b/i.exec(text);
    if (m) put("rules", `${m[1].toUpperCase()} LATEST VERSION`, "prose", Math.min(0.9, sureOf(rows, m[0])));
    else if (/\beUCP\b/i.test(text)) put("rules", "EUCP LATEST VERSION", "prose", 0.6);
  }
  // an insurance certificate's sum insured, and its currency with it
  if (kind === "charges" && asked("total") && !r.total) {
    // (an amount, as the total's own label is read: under a heading its row's other headings don't make a heading row,
    // "Insured value | Cover | Voyage", the cell beside it is the next heading, never its value; run C25)
    const f = labeled(rows, /^(sum insured|amount insured|insured amount|insured value|total sum insured)$/, false, isAmount), n = f && amountIn(f.s);
    if (n !== undefined) {
      put("total", n, f!.way, f!.conf);
      const code = /\b([A-Z]{3})\b/.exec(f!.s)?.[1];
      if (code && CURRENCIES.has(code)) { delete (r as Record<string, unknown>).currency; put("currency", code, f!.way, f!.conf); }
    }
  }
  // a bank's advice or a bill in prose ("... bill of exchange for USD 206,700.00 at 90 days ..."): the first amount with
  // its currency code, read with low confidence for the sender to confirm
  // (a collection's draft in its own cell, broken over its lines, is the amount: "FWZ-BOE-26-0930, USD" over
  // "59,000.00, 60 days after sight"; the bank's charges its text names never are)
  if (extra.includes("total") && asked("total") && !r.total) {
    const d = labeled(rows, /^(draft|bill of exchange|draft amount|amount of the draft)$/, true);
    // (to the currency's own decimals: fils too, "KWD 12,500.375", audit CR11-007)
    const m = d && /\b([A-Z]{3})\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,3})?|\d+\.\d{2,3})\b/.exec(d.s.replace(/\s+/g, " "));
    if (m && CURRENCIES.has(m[1])) { put("total", Number(m[2].replace(/,/g, "")), "prose", 0.6); if (!r.currency) put("currency", m[1], "prose", 0.6); }
  }
  if ((kind === "charges" || extra.includes("total")) && asked("total") && !r.total) {
    const flat = text.replace(/\s+/g, " ");
    // (the amount the prose calls the total, where it does: "Total EUR 1,225.00"; else the first, never a rate: "EUR 3.10
    // per kg")
    const AMOUNT = /\b([A-Z]{3})\s?(\d{1,3}(?:,\d{3})+(?:\.\d{1,3})?|\d+\.\d{2,3})\b/g;
    const all = [...flat.matchAll(AMOUNT)].filter((m) => CURRENCIES.has(m[1]) && !/^\s*(per|\/)\s/i.test(flat.slice(m.index! + m[0].length, m.index! + m[0].length + 6))
      && !(kind !== "charges" && /\b(charges?|commission|fees?)( of)?\s*$/i.test(flat.slice(Math.max(0, m.index! - 20), m.index))));
    const m = all.find((x) => /\btotal( amount| due| payable)?:?\s*$/i.test(flat.slice(Math.max(0, x.index! - 20), x.index))) ?? all[0];
    if (m) {
      put("total", Number(m[2].replace(/,/g, "")), "prose", 0.6);
      if (!r.currency) put("currency", m[1], "prose", 0.6);
    }
  }
  // a certificate's coverage: the batches, packages and net weight it names
  if (kind === "certificate") {
    const cov: NonNullable<Reading["covers"]> = {};
    const b = labeled(rows, /^(batch(es)?|batch no\.?|batch numbers?|lots?|lot no\.?|lot numbers?)$/);
    // a goods table with a batch column names a batch on every line, not only the first
    const bl = tb ? goodsLines(tb, origin).filter((l) => l.batch) : [];
    if (bl.length > 1) cov.batches = rv([...new Set(bl.map((l) => String(l.batch!.value)))].join(", "), Math.min(0.85, ...bl.map((l) => l.batch!.confidence)));
    else if (b) { const bt = batchOf(b.s, b.conf); if (bt) cov.batches = bt; }
    // (a certificate's one goods line naming its batch, as a packing list's line is read: "…, whole gutted, batch NF-2209";
    // run C16, a health certificate's batch read on the packing list and not on the certificate)
    else if (bl.length === 1) cov.batches = rv(String(bl[0].batch!.value), bl[0].batch!.confidence);
    // the models it covers: labelled ("Models: HX-AC-18R32"), else its goods table's model column
    const m = labeled(rows, /^(models?|model no\.?|model numbers?|types?|type no\.?|type numbers?)$/);
    const tm = tb ? goodsLines(tb, origin).map((l) => l.model?.value).filter(Boolean) as string[] : [];
    // else as running text names them ("approves the following model: SM-A155F, SM-A155F/DS"), for the sender to check
    // (a model number has letters and digits: "SM-A155F", not a year or a count)
    const code = (x: string) => /[A-Za-z]/.test(x) && /\d/.test(x);
    const said = /\bmodels?(?:\s+(?:no\.?|numbers?))?\s*[:-]?\s*((?:[A-Za-z0-9][\w\-/.]*)(?:\s*(?:,|;|\band\b|&)\s*[A-Za-z0-9][\w\-/.]*)*)/i.exec(text.replace(/\s+/g, " "));
    const named = said ? said[1].split(/\s*(?:,|;|\band\b|&)\s*/i).map((x) => x.replace(/[.]+$/, "")).filter(code) : [];
    // (the table's model column over the one value under its heading read as a label: every row's model, M51)
    if (tm.length) cov.models = rv([...new Set(tm)].join(", "), 0.85);
    else if (m && /\d/.test(m.s)) cov.models = rv(m.s.trim(), Math.min(0.9, m.conf));
    else if (named.length) cov.models = rv([...new Set(named)].join(", "), 0.7);
    // the count with its thousands separators ("3,200 cases, 40,000 kg net" is 3,200 packages), however the kind is named
    // (a quantity stated as a weight, "27,000 kg" on an import permit, is the weight it covers, not a count of packages:
    // net, most likely, for the sender to confirm)
    // (an inspection body's "Quantity inspected" too: run C14)
    const p = labeled(rows, either(/^(packages|number of packages|quantity|quantity inspected|inspected quantity|quantity examined|no\.? of packages|number and kind of packages)$/, KIND_LABEL));
    // ("40 TNE", the tonne by its trade code, is a weight too: manual run M9 F100 read it as 40 packages)
    const mass = p && /^\s*([\d][\d,.]*)\s*(kg|kgs|kgm|kilograms?|tonnes?|tne|t|mt|metric tons?)\b/i.exec(p.s);
    // (a weight with the packages it is in, "18,600 kg in 465 bags": those packages; run C14)
    const inPk = mass ? /\bin\s+(\d[\d,]*\s+\p{L}[\p{L} ]*)$/u.exec(p!.s.trim()) : null;
    const pn = p && !mass ? countIn(p.s) : inPk ? countIn(inPk[1]) : undefined;
    // (a goods table of several lines with their packages: all of them, never the first line's under the heading: C1 by
    // hand on Test, 8 November, a health certificate read as 1,350 cartons of 2,350)
    const lines = tb ? goodsLines(tb, origin) : [];
    const tp = lines.length > 1 && lines.every((l) => l.packages) ? lines.reduce((t, l) => t + Number(l.packages!.value), 0) : undefined;
    if (tp !== undefined) cov.packages = rv(tp, 0.85);
    else if (pn !== undefined) cov.packages = rv(pn, Math.min(0.9, p!.conf));
    // the latest production date it covers: the latest of its lines', never the first line's under the heading
    const made = lines.map((l) => l.produced?.value).filter((x): x is string => typeof x === "string" && /^\d{4}-\d{2}-\d{2}/.test(x)).sort();
    // (in place of the date read under the heading)
    if (asked("produced") && made.length > 1) (r as Record<string, ReadValue>).produced = rv(made[made.length - 1], 0.85);
    // each weight by its own label: "Net weight 18,000 kg", else "18,000 kg net" where "net" doesn't head the next label
    // ("Gross weight 18,450 kg Net weight 18,000 kg" is 18,000 net, never 18,450; audit DOC-007), and the gross the same
    const flat = text.replace(/\s+/g, " ");
    const weightOf = (kind: string) => new RegExp(`\\b${kind}(?: weight| wt\\.?| mass)?[:\\s]+([\\d][\\d,.]*)\\s*kgs?\\b`, "i").exec(flat)
      ?? new RegExp(`([\\d][\\d,.]*)\\s*kgs?\\s*${kind}\\b(?!\\s*(?:weight|wt|mass|:))`, "i").exec(flat);
    const net = weightOf("net"), grossW = weightOf("gross");
    // (else a table of the goods it covers: the sum of its lines' net weights)
    //  (a line's quantity in kilograms is its weight: "18,000 kg" under Quantity)
    const kg = (l: ReturnType<typeof goodsLines>[number]) => l.netKg ? Number(l.netKg.value) : l.qty && /^(kg|kgs|kgm|kilograms?)$/i.test(String(l.unit?.value ?? "")) ? Number(l.qty.value) : undefined;
    const tl = tb ? goodsLines(tb, origin) : [], tn = tl.length && tl.every((l) => kg(l) !== undefined) ? tl.reduce((t, l) => t + kg(l)!, 0) : undefined;
    // (read as every other weight, its thousands and decimals as the figure prints them, audit CR11-003)
    // (a figure with one dot and three digits after it, "18.000", is eighteen or eighteen thousand: for the sender)
    const fig = net ? net[1] : "", gfig = grossW ? grossW[1] : "";
    if (net) cov.netKg = rv(kgIn(`${fig} kg`) ?? 0, /^\d{1,3}\.\d{3}$/.test(fig) ? 0.6 : 0.85);
    if (grossW) cov.grossKg = rv(kgIn(`${gfig} kg`) ?? 0, /^\d{1,3}\.\d{3}$/.test(gfig) ? 0.6 : 0.85);
    else if (tn && tl.length > 1) cov.netKg = rv(tn, 0.85);
    // (one line's own weight under the table's net heading, "Net kg  20,000", is as sure as a box: run C13 left a health
    // certificate's for its sender; a quantity in kilograms stays the sender's, net most likely)
    else if (tn && tl.length === 1 && tl[0].netKg) cov.netKg = rv(tn, Math.min(0.9, tl[0].netKg.confidence));
    else if (tn) cov.netKg = rv(tn, 0.85);
    else if (mass) cov.netKg = rv(kgIn(mass[0]) ?? 0, 0.6);
    if (Object.keys(cov).length) r.covers = cov;
  }
  // a certificate of origin's legalisation: a word on the page is only a hint, below the confidence the form fills at,
  // so the sender is asked to check it (a negation reads the same, and a stamp isn't a word; audit 228 KRD-12)
  if (asked("legalised") && /\blegali[sz](ed|ation)\b/i.test(text)) put("legalised", true, "prose", 0.5);
  // an invoice's statement of the goods' origin, its exporter's declaration standing for a certificate of origin
  // (Customs Instruction 43/2024): a hint the same way, its sender confirming it with the signature and stamp, which no
  // word on the page shows (audit 228 KDT-05)
  if (asked("originCertified") && ORIGIN_STATED.test(text)) put("originCertified", true, "prose", 0.5);
  // the weight a surveyor's certificate states in its text ("cargo loaded, 5,000.000 metric tonnes net"), where no box
  // or table gives it: net or gross as it says, for the sender to confirm
  if (kind === "packing" && !r.netKg && !r.grossKg) {
    const flat = text.replace(/\s+/g, " ");
    for (const m of flat.matchAll(/(\d[\d,. ]*\d|\d)\s*(kgs?|kilograms?|mt|metric (?:tonnes?|tons?)|tonnes?|tons?)\s+(net|gross)\b/gi)) {
      const k = /^net/i.test(m[3]) ? "netKg" : "grossKg", n = kgIn(`${m[1]} ${m[2]}`);
      if (n !== undefined && asked(k) && !(k in r)) put(k, n, "prose", 0.7);
    }
  }
  // the charter party a charter party bill is subject to, by its date ("Freight payable as per charter party dated 2 Nov
  // 2026"; UCP 600 Art. 22 asks it of a bill under a credit): manual run M10 F106 left it empty
  if (asked("charterParty")) {
    // (in its own box first: "Charter party dated" over "2 Dec 2026"; run C7)
    const box = labeled(rows, /^(charter party dated|charter party date|date of charter party|c\/p dated|c\/p date)$/, false, (x) => !!dateIn(x)), bd = box && dateIn(box.s);
    if (bd) put("charterParty", bd.s, box!.way, Math.min(bd.conf, box!.conf));
    const said = /\bcharter[- ]?party\s+dated\s+(.{6,24}?\d{4})\b/i.exec(text.replace(/\s+/g, " "));
    const d = said ? dateIn(said[1]) : undefined;
    if (d) put("charterParty", d.s, "prose", Math.min(0.85, d.conf, sureOf(rows, "charter")));
  }
  // a paper bill's originals issued, the full set its own box states ("3 (three)", "THREE (3)", "3/3")
  if (asked("originals")) {
    const f = labeled(rows, LABEL.originals!, false, (x) => originalsIn(x) !== undefined), n = f && originalsIn(f.s);
    if (n) put("originals", n, f!.way, Math.min(0.95, f!.conf));
    // or in the bill's own clause: "Three (3) originals issued", or the witness clause "Three (3) original bills of lading,
    // all of this tenor and date" (run C18), sure where its word and its figure agree (run C7)
    const said = !n ? /\b((?:one|two|three|four|five|six|seven|eight|nine)\s*\(\d\)|\d\s*\((?:one|two|three|four|five|six|seven|eight|nine)\)|one|two|three|four|five|six|seven|eight|nine|\d)\s+(?:\(\d\)\s+)?original(?:s|\s+bills?(?:\s+of\s+lading)?)?(?:\s+(?:have\s+been\s+|were\s+)?(?:issued|signed)\b|,?\s+all\s+of\s+(?:this|the\s+same)\s+tenor\b)/i.exec(text.replace(/\s+/g, " ")) : null;
    // (or named after its count's own words, "Number of original bills of lading: three (3)"; run C19)
    const named = !n && !said ? /\b(?:number|no\.?) of original (?:bills? of lading|bs?\/l|b\(s\)\/l)\s*[:-]?\s*((?:one|two|three|four|five|six|seven|eight|nine)\s*\(\d\)|\d\s*\((?:one|two|three|four|five|six|seven|eight|nine)\))/i.exec(text.replace(/\s+/g, " ")) : null;
    const m = said ? originalsIn(said[1]) : named ? originalsIn(named[1]) : undefined;
    if (!said && named && m) put("originals", m, "checked", Math.min(0.95, sureOf(rows, "original")));
    if (m && said) put("originals", m, /\(\d\)|\d\s*\(/.test(said[1]) ? "checked" : "prose", /\(\d\)|\d\s*\(/.test(said[1]) ? Math.min(0.95, sureOf(rows, "original")) : 0.85);
  }
  for (const k of ["packages", "grossKg", "netKg"] as const) if (asked(k) && !(k in r)) { const f = labeled(rows, LABEL[k]!, false, figureFirst), n = f && (k === "packages" ? countIn : kgIn)(f.s); if (n !== undefined) put(k, n, f!.way, Math.min(0.9, f!.conf)); }
  // an invoice of one line whose header states the shipment's packages and weights ("Packages: 240 cartons", "Gross / net
  // weight: 8,160 kg / 7,200 kg"): that line's, as sure as its label reads, the one line carrying the whole shipment (manual
  // run M2 F30 left them to be typed, and the packing list asked for until they were; held below sure, run C10 still did)
  if (kind === "invoice" && r.lines?.length === 1) {
    const l = r.lines[0];
    if (!l.packages) {
      const f = labeled(rows, LABEL.packages!, false, figureFirst), n = f && countIn(f.s);
      if (n) { l.packages = rv(n, Math.min(0.95, f!.conf)); const k = kindIn(f!.s) ?? kindIn(f!.label); if (k && !l.kind) l.kind = rv(k, Math.min(0.95, f!.conf)); }
    }
    const both = labeled(rows, /^(gross\s*\/\s*net weight|gross and net weight|gross\s*\/\s*net weight \(kgs?\)|g\.?\s?w\.?\s*\/\s*n\.?\s?w\.?)$/, false, (x) => /^\d[^/]*\/\s*\d/.test(x.trim()));
    const [g, n] = both ? both.s.split("/").map((x) => kgIn(/\d\s*(kgs?|t|mt|tonnes?)\b/i.test(x) ? x : `${x.trim()} kg`)) : [];
    if (!l.grossKg && g) l.grossKg = rv(g, Math.min(0.95, both!.conf));
    if (!l.netKg && n) l.netKg = rv(n, Math.min(0.95, both!.conf));
    for (const k of ["grossKg", "netKg"] as const) if (!l[k]) { const f = labeled(rows, LABEL[k]!, false, figureFirst), w = f && kgIn(f.s); if (w) l[k] = rv(w, Math.min(0.95, f!.conf)); }
  }
  // the premium in its own currency where it prints another than the sum insured's, "Premium KWD 38.500" on cover in
  // USD: customs converts it at its own rate (run C14)
  const pc = premiumSaid && /\b([A-Z]{3})\b/.exec(premiumSaid.s)?.[1], dc = r.currency?.value;
  if (pc && CURRENCIES.has(pc) && dc && pc !== dc && asked("premiumCurrency")) put("premiumCurrency", pc, premiumSaid!.way, premiumSaid!.conf);
  return Object.fromEntries(Object.entries(r).filter(([k]) => k === "lines" || k === "covers" || k === "unreadColumns" || k === "unreadFigures" || asked(k as Scalar))) as Reading;
}

/** The number of originals a bill's box states, one to nine: as a figure ("3", "3 (three)", "3/3") or a word ("THREE"). */
const ORIGINAL_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, "واحد": 1, "اثنان": 2, "ثلاثة": 3, "ثلاث": 3, "أربعة": 4 };
export function originalsIn(s: string): number | undefined {
  const t = s.trim().toLowerCase();
  const d = /^0?([1-9])(?:\s*\/\s*\1)?(?!\d)/.exec(t) ?? /^[^\d(]{0,12}\(\s*0?([1-9])\s*\)/.exec(t);
  if (d) return Number(d[1]);
  const w = /^\(?\s*([a-z]+|[\u0600-\u06ff]+)/.exec(t);
  return w ? ORIGINAL_WORDS[w[1]] : undefined;
}

/** The fields each kind of form asks, and the goods lines' fields: reader/fields.ts's, one list for both readers (manual run
 * 5, M61: the invoice's batches and dates were added to one copy and dropped by the other). */
const FIELDS = SCALARS, LINE = LINE_FIELDS;

// ---------------------------------------------------------------- a customs declaration's printout

/** The labels a declaration's own number is printed under: the temporary number MicroClear gives on submission first. */
const DECL_NO = /^((temporary |temp\.? |provisional )?(customs )?declaration (no|nr|number|#)\.?|(temp\.? )?dec\.? ?no\.?|رقم البيان( الجمركي)?( المؤقت)?|البيان( الجمركي)? المؤقت( رقم)?|رقم البيان المؤقت)$/;

/**
 * The declaration number on a printout of a filed declaration (MicroClear's page, saved or photographed): read by the
 * same fixed rules as any document, for the broker to check before it is recorded. Nothing found reads as nothing.
 */
export async function readDeclarationNo(bytes: Buffer, ocr?: OcrConfig, fetcher?: typeof fetch): Promise<{ number?: string; conf?: number }> {
  const t = await pdfText(bytes).catch(() => null);
  let lines = t?.lines ?? [];
  if (ocr && !hasText({ pages: 0, lines, text: lines.map((l) => l.text).join("\n") })) {
    const o = await ("local" in ocr ? engineText(bytes, undefined, t?.raw && t.sizes ? { raw: t.raw, sizes: t.sizes } : undefined) : ocrText(ocr, bytes, undefined, fetcher)).catch(() => null);
    if (o) lines = o.lines;
  }
  const rows: Row[] = lines.map((l) => ({ page: l.page, y: l.y, h: Math.max(...l.words.map((w) => w.h)), cells: cellsOf(l), text: l.text }));
  const no = labeled(rows, DECL_NO, false, reference) ?? labeled(rows, DECL_NO, true, reference);
  const n = no?.s.split(/\s+/)[0].replace(/^[#:]+/, "").trim();
  return n && /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(n) ? { number: n.toUpperCase(), conf: no!.conf } : {};
}

