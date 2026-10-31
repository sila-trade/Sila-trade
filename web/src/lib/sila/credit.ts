import { fmtDate, fmtNum, kwDay } from "../format";
import { answersCall } from "./bank";
import { type Bi, lowerFirst, owns } from "../i18n";
import { CARRIAGE_TYPES, COUNTRY, docOn, MODE, POSTS } from "./catalog";
import { clock } from "./env";
import { creditCallsFor, creditDoc, docOf, paperOf } from "./engine";
import { incotermOf, insuranceInPrice, termsOf } from "./incoterms";
import type { DocType, Shipment, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });
/** The transport documents a credit calls for, one per mode. */
const TRANSPORT: DocType[] = ["BL", "SWB", "AWB", "CMR", "FBL"];

/** A document the importer's bank may ask the importer for on this file, and why it fits the file. */
export type BankAsk = { type: DocType; why: Bi };

/** The file's delivery terms: the pro-forma invoice's, else the file's. */
const termOf = (st: Pick<State, "docs">, s: Shipment) => docOf(st, s, "PROFORMA")?.incoterm?.trim() || s.incoterm;

/**
 * What the importer's bank may ask the importer for through its link while it runs the credit, as this file stands. The
 * pro-forma invoice and the import licence already go with the request. Insurance cover only where the buyer insures:
 * under CIF or CIP the seller insures and presents the certificate (UCP 600, Art. 28), and under the D rules the seller
 * carries the goods' risk to the destination. Then the deal's own papers. The bank decides what it needs; Sila carries
 * the ask and the document.
 */
export function bankAsks(st: Pick<State, "docs" | "orgs">, s: Shipment): BankAsk[] {
  const imp = st.orgs[s.importer]?.short ?? b("the importer", "المستورد"), exp = st.orgs[s.exporter]?.short ?? b("the supplier", "المورّد");
  const term = termOf(st, s), rule = incotermOf(term).rule;
  return [
    ...(insuranceInPrice(term) ? [] : [{ type: "INSPOL" as DocType, why: rule ? b(`${imp.en} insures the goods under ${rule}.`, `تؤمّن ${imp.ar} على البضاعة بموجب ${rule}.`) : b("The delivery terms don't say who insures the goods.", "لا تذكر شروط التسليم من يؤمّن على البضاعة.") }]),
    { type: "CONTRACT", why: b(`${owns(imp.en)} contract of sale with ${exp.en}.`, `عقد البيع بين ${imp.ar} و${exp.ar}.`) },
    { type: "PO", why: b(`${owns(imp.en)} order to ${exp.en}.`, `أمر الشراء من ${imp.ar} إلى ${exp.ar}.`) },
  ];
}

/** Why the bank isn't offered the importer's insurance: the seller insures, or carries the risk, under the terms. */
export function sellerInsures(st: Pick<State, "docs" | "orgs">, s: Shipment): Bi | undefined {
  const term = termOf(st, s), rule = incotermOf(term).rule, exp = st.orgs[s.exporter]?.short ?? b("the supplier", "المورّد");
  if (!insuranceInPrice(term)) return undefined;
  return termsOf(term)?.insures === "seller"
    ? b(`${exp.en} insures the goods under ${rule}: its insurance certificate comes with the documents it presents.`, `يؤمّن ${exp.ar} على البضاعة بموجب ${rule}: وتأتي شهادة تأمينه مع المستندات التي يقدّمها.`)
    : b(`${exp.en} carries the goods' risk to the destination under ${rule}.`, `يتحمّل ${exp.ar} مخاطر البضاعة حتى الوجهة بموجب ${rule}.`);
}

export type CreditRow = { k: Bi; v: Bi };

/**
 * The credit the importer asks its bank for, as the file states it: what the importer writes on the bank's own
 * application form and the bank keys into its system. From the supplier's pro-forma invoice, the importer's papers and
 * the file; nothing Sila doesn't hold. The application itself stays the bank's form.
 */
export function creditDetails(st: Pick<State, "docs" | "orgs" | "papers">, s: Shipment): CreditRow[] {
  const pf = docOf(st, s, "PROFORMA");
  const imp = st.orgs[s.importer], exp = st.orgs[s.exporter];
  const il = paperOf(st, s.importer, "IL");
  const cur = (pf?.currency ?? s.currency ?? "").trim().toUpperCase();
  const n = (x: number) => b(fmtNum(x, "en"), fmtNum(x, "ar"));
  const country = (c?: string) => (c ? COUNTRY[c] ?? b(c, c) : undefined);
  const rows: (CreditRow | undefined)[] = [];
  // the registration number as entered, with or without its "CR"
  const cr = imp?.ids.cr?.replace(/^\s*CR[\s.:-]*/i, "");
  if (imp) rows.push({ k: b("Applicant", "طالب الاعتماد"), v: b([imp.name.en, cr && `CR ${cr}`, il?.number && `import licence ${il.number}${il.validUntil ? ` (valid until ${fmtDate(il.validUntil, "en")})` : ""}`].filter(Boolean).join(" · "),
    [imp.name.ar, cr && `سجل تجاري ${cr}`, il?.number && `رخصة استيراد ${il.number}${il.validUntil ? ` (سارية حتى ${fmtDate(il.validUntil, "ar")})` : ""}`].filter(Boolean).join(" · ")) });
  // the country once, where the city as entered already names it
  const place = (l: "en" | "ar") => { const c = exp?.city?.[l], k = country(exp?.country)?.[l]; return [c, k && !(c ?? "").includes(k) ? k : undefined]; };
  if (exp) rows.push({ k: b("Beneficiary", "المستفيد"), v: b([exp.name.en, ...place("en")].filter(Boolean).join(", "), [exp.name.ar, ...place("ar")].filter(Boolean).join("، ")) });
  // the beneficiary's bank, as its pro-forma states it: the bank the credit is advised to it through, and paid to
  if (pf?.payBank?.trim()) {
    const parts = (l: "en" | "ar") => [pf.payBank!.trim(), pf.payBic?.trim() && `SWIFT ${pf.payBic.trim().toUpperCase()}`, pf.payAccount?.trim() && `${l === "en" ? "account" : "الحساب"} ${pf.payAccount.trim()}`].filter(Boolean).join(" · ");
    rows.push({ k: b("Beneficiary's bank (advising bank)", "بنك المستفيد (البنك المبلِّغ)"), v: b(parts("en"), parts("ar")) });
  }
  if (pf?.total !== undefined) rows.push({ k: b("Amount", "المبلغ"), v: b(`${cur} ${n(pf.total).en}, as the proforma invoice ${pf.number} states`, `${cur} ${n(pf.total).ar}، كما في الفاتورة المبدئية ${pf.number}`) });
  // the goods as the proforma offers them; their codes and origin as the file has them (the proforma asks neither)
  (pf?.lines ?? []).forEach((l, i) => {
    const hs = l.hs || s.lines[i]?.hs, o = country(l.origin || s.lines[i]?.origin || s.origin.country);
    rows.push({ k: b("Goods", "البضاعة"), v: b(`${l.desc.en}${hs ? ` · HS ${hs}` : ""} · ${n(l.qty).en} ${l.unit} at ${cur} ${n(l.unitPrice).en}${o ? ` · origin ${o.en}` : ""}`,
      `${l.desc.ar}${hs ? ` · رمز ${hs}` : ""} · ${n(l.qty).ar} ${l.unit} بسعر ${cur} ${n(l.unitPrice).ar}${o ? ` · المنشأ ${o.ar}` : ""}`) });
  });
  const term = termOf(st, s);
  if (term) rows.push({ k: b("Delivery terms", "شرط التسليم"), v: b(`${term} (Incoterms 2020)`, `${term} (إنكوترمز 2020)`) });
  const from = country(s.origin.from ?? s.origin.country), to = POSTS[s.post]?.name;
  // with the day the goods are planned to leave: the latest shipment date the applicant gives falls on or after it
  rows.push({ k: b("Shipment", "الشحن"), v: b(`${MODE[s.mode].en}${from ? `, from ${from.en}` : ""}${to ? ` to ${to.en}` : ""}${s.etd ? `, leaving ${fmtDate(s.etd, "en")}` : ""}`,
    `${MODE[s.mode].ar}${from ? `، من ${from.ar}` : ""}${to ? ` إلى ${to.ar}` : ""}${s.etd ? `، المغادرة ${fmtDate(s.etd, "ar")}` : ""}`) });
  // the insurance, where the credit carries no insurance document: the applicant's own cover, or the seller's risk to
  // the destination under the D rules
  const t = termsOf(term);
  if (t?.insures !== "seller") rows.push({ k: b("Insurance", "التأمين"), v: t?.transitRisk === "seller"
    ? b("None in the credit: the beneficiary carries the risk to the destination", "لا تأمين في الاعتماد: يتحمّل المستفيد المخاطر حتى الوجهة")
    : b(`By ${imp?.short.en ?? "the applicant"}, outside the credit`, `على ${imp?.short.ar ?? "طالب الاعتماد"}، خارج الاعتماد`) });
  // what the credit usually calls for from the beneficiary, presented after shipment (the applicant ticks them on its
  // bank's form), each with its term: the transport document made out to the issuing bank, which so holds the goods
  // until paid; under CIF or CIP the insurance certificate for 110% (UCP 600, Art. 28). Not what the bank needs now.
  const bank = s.bank ? st.orgs[s.bank]?.short : undefined;
  const bill = s.mode === "sea" && s.billKind !== "swb";
  const rule = incotermOf(term).rule;
  const call = (d: DocType, i: number): Bi => {
    const name = b(i ? lowerFirst(docOn(s, d).en) : docOn(s, d).en, docOn(s, d).ar);
    if (TRANSPORT.includes(d) && bank) return bill
      ? b(`${name.en} to the order of ${bank.en}`, `${name.ar} لأمر ${bank.ar}`)
      : b(`${name.en} consigned to ${bank.en}, ${imp?.short.en ?? "the applicant"} notified`, `${name.ar} باسم ${bank.ar} مرسلاً إليه، مع إخطار ${imp?.short.ar ?? "طالب الاعتماد"}`);
    if (d === "INSCERT") return b(`${name.en} for at least 110% of the ${rule || "CIF"} value (UCP 600, Art. 28)`, `${name.ar} بما لا يقل عن 110% من قيمة ${rule || "CIF"} (المادة 28 من UCP 600)`);
    // the commercial invoice giving what stands for the certificate of origin and the packing list at customs (Customs
    // Instruction 43/2024), but what the credit calls for itself
    if (d === "INV") {
      const own = creditCallsFor(st, s), what = [...(own.includes("COO") ? [] : [b("each line's origin", "منشأ كل بند")]),
        ...(own.includes("PL") ? [] : [b("each line's packages, net and gross weight, and the shipping marks", "طرود كل بند ووزنه الصافي والقائم، وعلامات الشحن")])];
      return what.length ? b(`${name.en} stating ${what.map((x) => x.en).join(", ")}`, `${name.ar} تذكر ${what.map((x) => x.ar).join("، ")}`) : name;
    }
    return name;
  };
  // an eBL is presented electronically: the credit says so in its rules (eUCP 2.1), or the bank may want paper
  if (s.billKind === "ebl") rows.push({ k: b("Applicable rules (field 40E)", "القواعد المطبّقة (الحقل 40E)"),
    v: b("EUCP LATEST VERSION: the bill of lading is an eBL, presented electronically", "EUCP LATEST VERSION: بوليصة الشحن إلكترونية وتُقدَّم إلكترونياً") });
  const calls = creditCallsFor(st, s).map(call);
  rows.push({ k: b("Documents to call for", "المستندات التي يطلبها الاعتماد"), v: b(`${exp?.short.en ?? "The beneficiary"} presents them after shipment: ${calls.map((x) => x.en).join("; ")}`,
    `يقدّمها ${exp?.short.ar ?? "المستفيد"} بعد الشحن: ${calls.map((x) => x.ar).join("؛ ")}`) });
  return rows.filter((r): r is CreditRow => !!r);
}

/** One term of the issued credit set against the importer's application, as the file states it. */
export type CheckRow = { k: Bi; asked: Bi; issued: Bi; ok: boolean | null };

/**
 * The issued credit against what the importer applied for: the amount and its currency against the pro-forma invoice,
 * the delivery terms, the latest shipment date against the planned sailing, the expiry against the latest shipment
 * date, and the documents it calls for against those the application listed. A fixed rule on the credit's confirmed
 * fields; where it differs, the applicant decides whether to ask its bank to amend it (UCP 600 Art. 10). `ok` is null
 * where either side isn't stated.
 */
export function creditAgainstApplication(st: Pick<State, "docs">, s: Shipment): CheckRow[] {
  const d = creditDoc(st, s);
  if (!d) return [];
  const pf = docOf(st, s, "PROFORMA");
  const cur = (pf?.currency ?? s.currency ?? "").trim().toUpperCase(), kc = (d.currency ?? s.currency ?? "").trim().toUpperCase();
  const money = (c: string, x?: number) => (x === undefined ? b("Not stated", "غير مذكور") : b(`${c} ${fmtNum(x, "en")}`, `${c} ${fmtNum(x, "ar")}`));
  const day = (x?: string) => (x ? b(fmtDate(x, "en"), fmtDate(x, "ar")) : b("Not stated", "غير مذكور"));
  const tol = d.tolerance ?? 0, rows: CheckRow[] = [];
  const issuedAmt = money(kc, d.total);
  rows.push({ k: b("Amount", "المبلغ"), asked: pf?.total !== undefined ? money(cur, pf.total) : b("Not stated", "غير مذكور"),
    issued: tol ? b(`${issuedAmt.en}, ${tol}% either way`, `${issuedAmt.ar}، بزيادة أو نقص ${tol}%`) : issuedAmt,
    ok: pf?.total === undefined || d.total === undefined ? null : kc === cur && d.total * (1 + tol / 100) >= pf.total });
  const term = termOf(st, s);
  if (d.incoterm?.trim()) rows.push({ k: b("Delivery terms", "شرط التسليم"), asked: b(term || "Not stated", term || "غير مذكور"), issued: b(d.incoterm.trim(), d.incoterm.trim()),
    ok: term ? incotermOf(d.incoterm).rule === incotermOf(term).rule : null });
  // the latest shipment date: on or after the sailing the file plans; the expiry: on or after it. One already past,
  // with the goods not shipped, leaves the beneficiary nothing to ship under (UCP 600 Art. 6(d), 29)
  const latest = d.latestShipment, sail = s.etd;
  const shipped = s.checklist.some((x) => CARRIAGE_TYPES.includes(x.type) && !!x.doc);
  const passed = !!latest && !shipped && kwDay(latest) < kwDay(new Date(clock()).toISOString());
  rows.push({ k: b("Latest shipment date", "آخر موعد للشحن"), asked: sail ? b(`Sailing planned ${fmtDate(sail, "en")}`, `الشحن المخطط ${fmtDate(sail, "ar")}`) : passed ? b("The goods haven't shipped yet", "لم تُشحن البضاعة بعد") : b("Not stated", "غير مذكور"), issued: passed ? b(`${fmtDate(latest, "en")}, already passed`, `${fmtDate(latest, "ar")}، وقد مضى`) : day(latest),
    ok: passed ? false : !latest || !sail ? null : kwDay(latest) >= kwDay(sail) });
  rows.push({ k: b("Expiry", "انتهاء الصلاحية"), asked: latest ? b(`After the latest shipment date, ${fmtDate(latest, "en")}`, `بعد آخر موعد للشحن، ${fmtDate(latest, "ar")}`) : b("After the latest shipment date", "بعد آخر موعد للشحن"), issued: day(d.validUntil),
    ok: !d.validUntil || !latest ? null : kwDay(d.validUntil) >= kwDay(latest) });
  // an eBL is presented electronically, which a bank takes only under a credit subject to eUCP (field 40E)
  if (s.billKind === "ebl") rows.push({ k: b("Electronic presentation (eUCP)", "التقديم الإلكتروني (eUCP)"), asked: b("EUCP LATEST VERSION, for the eBL", "EUCP LATEST VERSION، للبوليصة الإلكترونية"),
    issued: d.rules?.trim() ? b(d.rules.trim(), d.rules.trim()) : b("Not stated", "غير مذكور"), ok: d.rules?.trim() ? /^EUCP/i.test(d.rules.trim()) : null });
  // the documents: those the application listed against those the credit calls for
  const want = creditCallsFor(st, s), have = d.calls ?? [];
  const missing = want.filter((w) => !have.some((h) => answersCall(w, h))), extra = have.filter((h) => !want.some((w) => answersCall(w, h)));
  const names = (xs: DocType[]) => b(xs.map((x, i) => (i ? lowerFirst(docOn(s, x).en) : docOn(s, x).en)).join(", "), xs.map((x) => docOn(s, x).ar).join("، "));
  rows.push({ k: b("Documents called for", "المستندات المطلوبة"), asked: names(want),
    issued: !have.length ? b("Not stated", "غير مذكور") : missing.length || extra.length
      ? b([missing.length ? `Leaves out: ${names(missing).en}` : "", extra.length ? `Also calls for: ${names(extra).en}` : ""].filter(Boolean).join(". "), [missing.length ? `لا يطلب: ${names(missing).ar}` : "", extra.length ? `ويطلب أيضاً: ${names(extra).ar}` : ""].filter(Boolean).join(". "))
      : b("The same", "نفسها"),
    // (a credit that also calls for a packing list or a certificate of origin: the applicant's choice on its bank's form,
    // beyond what Sila suggests, creditCallsFor; anything else beyond, or left out, is a difference)
    ok: !have.length ? null : !missing.length && extra.every((x) => x === "PL" || x === "COO") });
  return rows;
}
