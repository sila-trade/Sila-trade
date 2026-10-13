import { fmtDate, fmtNum } from "../format";
import type { Bi } from "../i18n";
import { COUNTRY, MODE, POSTS } from "./catalog";
import { docOf, paperOf } from "./engine";
import { consigneeLine } from "./guide";
import { termsOf } from "./incoterms";
import type { DocType, Shipment, State } from "./types";

const b = (en: string, ar: string): Bi => ({ en, ar });

/**
 * What the importer's bank may ask the importer for through its link, before it issues a credit or while it acts on a
 * collection: the insurance where the buyer insures, the deal's own papers, and the permits some goods need before they
 * ship. The bank decides what it needs; Sila carries the ask and the document.
 */
export const BANK_ASKS: DocType[] = ["INSPOL", "INSCERT", "CONTRACT", "PO", "PAAF", "MOH", "CHEM", "DUALUSE"];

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
  if (imp) rows.push({ k: b("Applicant", "طالب الاعتماد"), v: b([imp.name.en, imp.ids.cr && `CR ${imp.ids.cr}`, il?.number && `import licence ${il.number}${il.validUntil ? ` (valid until ${fmtDate(il.validUntil, "en")})` : ""}`].filter(Boolean).join(" · "),
    [imp.name.ar, imp.ids.cr && `سجل تجاري ${imp.ids.cr}`, il?.number && `رخصة استيراد ${il.number}${il.validUntil ? ` (سارية حتى ${fmtDate(il.validUntil, "ar")})` : ""}`].filter(Boolean).join(" · ")) });
  if (exp) rows.push({ k: b("Beneficiary", "المستفيد"), v: b([exp.name.en, exp.city?.en, country(exp.country)?.en].filter(Boolean).join(", "), [exp.name.ar, exp.city?.ar, country(exp.country)?.ar].filter(Boolean).join("، ")) });
  if (pf?.total !== undefined) rows.push({ k: b("Amount", "المبلغ"), v: b(`${cur} ${n(pf.total).en}, as the pro-forma invoice ${pf.number} states`, `${cur} ${n(pf.total).ar}، كما في الفاتورة المبدئية ${pf.number}`) });
  for (const l of pf?.lines ?? []) rows.push({ k: b("Goods", "البضاعة"), v: b(`${l.desc.en} · HS ${l.hs} · ${n(l.qty).en} ${l.unit} at ${cur} ${n(l.unitPrice).en}${l.origin ? ` · origin ${country(l.origin)?.en ?? l.origin}` : ""}`,
    `${l.desc.ar} · رمز ${l.hs} · ${n(l.qty).ar} ${l.unit} بسعر ${cur} ${n(l.unitPrice).ar}${l.origin ? ` · المنشأ ${country(l.origin)?.ar ?? l.origin}` : ""}`) });
  const term = pf?.incoterm?.trim() || s.incoterm;
  if (term) rows.push({ k: b("Delivery terms", "شرط التسليم"), v: b(`${term} (Incoterms 2020)`, `${term} (إنكوترمز 2020)`) });
  const from = country(s.origin.from ?? s.origin.country), to = POSTS[s.post]?.name;
  rows.push({ k: b("Shipment", "الشحن"), v: b(`${MODE[s.mode].en}${from ? `, from ${from.en}` : ""}${to ? ` to ${to.en}` : ""}`, `${MODE[s.mode].ar}${from ? `، من ${from.ar}` : ""}${to ? ` إلى ${to.ar}` : ""}`) });
  rows.push({ k: b("Transport document", "مستند النقل"), v: consigneeLine(st, s) });
  // the insurance: the seller's under C-and-insurance terms (a certificate in the credit's documents), else the buyer's
  const ins = termsOf(term)?.insures;
  rows.push({ k: b("Insurance", "التأمين"), v: ins === "seller"
    ? b("By the beneficiary: an insurance certificate among the documents, for at least 110% of the CIF or CIP value (UCP 600, Art. 28)", "على المستفيد: شهادة تأمين ضمن المستندات، بما لا يقل عن 110% من قيمة CIF أو CIP (المادة 28 من UCP 600)")
    : b("By the applicant, outside the credit", "على طالب الاعتماد، خارج الاعتماد") });
  // what the beneficiary presents: the supplier's documents on the file's list (not the pro-forma, which the credit
  // doesn't call for)
  const presents = s.checklist.filter((i) => [s.exporter, s.forwarder, s.line].includes(i.owner) && i.type !== "PROFORMA");
  if (presents.length) rows.push({ k: b("Documents to present", "المستندات المطلوب تقديمها"), v: b(presents.map((i) => i.label.en).join(", "), presents.map((i) => i.label.ar).join("، ")) });
  return rows.filter((r): r is CreditRow => !!r);
}
