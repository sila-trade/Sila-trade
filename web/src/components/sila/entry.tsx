"use client";
import type { Entered } from "@/lib/sila/actions";
import { COUNTRY } from "@/lib/sila/catalog";
import type { Doc, DocType } from "@/lib/sila/types";
import { cx, field, label } from "../ui";
import { useTx } from "./bits";

// Live mode: the sender types what the document says (docs/adr/0007). Prefilled from the file where the file knows it;
// the document's own number and date are always the sender's.

const COMMERCIAL: DocType[] = ["INV", "PROFORMA"];
const PACKING: DocType[] = ["PL", "WEIGHT"];
const SEA: DocType[] = ["BL", "EBL", "HBL", "FBL", "SWB", "BIMCO"];
const AIR: DocType[] = ["AWB", "HAWB"];
const ROAD: DocType[] = ["CMR", "TIR"];
const CERTIFICATE: DocType[] = ["HEALTH", "PHYTO", "VET", "HALAL", "FOOD", "PAAF", "MOH", "KTIR", "COC", "TYPE", "CHEM", "AGENCY", "SDS", "COA", "FUMIGATION", "INSPECTION", "FREESALE", "DUALUSE", "IL", "CR", "KCCI", "SIG", "INSCERT"];

/** What the form starts with: the file's figures, and nothing for the document's own number. */
export function startEntry(type: DocType, read: Doc): Entered {
  const day = new Date().toISOString().slice(0, 10);
  const e: Entered = { number: "", date: day };
  if (COMMERCIAL.includes(type)) Object.assign(e, { currency: read.currency, incoterm: read.incoterm, total: read.total });
  if (PACKING.includes(type)) Object.assign(e, { packages: read.packages, grossKg: read.grossKg, netKg: read.netKg });
  if (SEA.includes(type)) Object.assign(e, { vessel: read.vessel ?? "", voyage: read.voyage ?? "" });
  if (AIR.includes(type)) Object.assign(e, { flight: read.flight ?? "" });
  if (ROAD.includes(type)) Object.assign(e, { plate: read.plate ?? "" });
  if (type === "COO") Object.assign(e, { form: read.form ?? "general", issuedIn: read.issuedIn ?? "", issuingBody: "" });
  if (CERTIFICATE.includes(type)) Object.assign(e, { issuingBody: "", validUntil: "" });
  return e;
}

/** Ready to sign: the document's number is there. */
export const entryOk = (e: Entered) => !!e.number?.trim();

/** The entered fields as the server takes them: dates as ISO, empty fields left out. */
export function entryOut(e: Entered): Entered {
  const out: Entered = {};
  for (const [k, v] of Object.entries(e)) {
    if (v === undefined || v === "" || (typeof v === "number" && Number.isNaN(v))) continue;
    (out as Record<string, unknown>)[k] = (k === "date" || k === "validUntil") && typeof v === "string" ? new Date(`${v}T09:00:00+03:00`).toISOString() : v;
  }
  return out;
}

export function EntryFields({ type, value, onChange }: { type: DocType; value: Entered; onChange: (e: Entered) => void }) {
  const tx = useTx();
  const set = (p: Partial<Entered>) => onChange({ ...value, ...p });
  const text = (k: keyof Entered, lab: string, opts: { ltr?: boolean; required?: boolean; placeholder?: string } = {}) => (
    <div><label htmlFor={`e-${k}`} className={label}>{lab}{opts.required && <span className="text-bad"> *</span>}</label>
      <input id={`e-${k}`} value={String(value[k] ?? "")} onChange={(e) => set({ [k]: e.target.value } as Partial<Entered>)} placeholder={opts.placeholder} className={cx(field, opts.ltr && "ltr")} /></div>
  );
  const num = (k: keyof Entered, lab: string) => (
    <div><label htmlFor={`e-${k}`} className={label}>{lab}</label>
      <input id={`e-${k}`} type="number" min={0} step="any" value={value[k] === undefined ? "" : String(value[k])} onChange={(e) => set({ [k]: e.target.value === "" ? undefined : Number(e.target.value) } as Partial<Entered>)} className={cx(field, "ltr")} /></div>
  );
  const date = (k: "date" | "validUntil", lab: string) => (
    <div><label htmlFor={`e-${k}`} className={label}>{lab}</label><input id={`e-${k}`} type="date" value={String(value[k] ?? "").slice(0, 10)} onChange={(e) => set({ [k]: e.target.value })} className={cx(field, "ltr")} /></div>
  );
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {text("number", tx("Number on the document", "الرقم على المستند"), { ltr: true, required: true })}
      {date("date", tx("Date on the document", "التاريخ على المستند"))}
      {COMMERCIAL.includes(type) && <>{text("currency", tx("Currency", "العملة"), { ltr: true, placeholder: "USD" })}{num("total", tx("Total", "الإجمالي"))}<div className="sm:col-span-2">{text("incoterm", tx("Incoterm and place", "شرط التسليم والمكان"), { ltr: true, placeholder: "FOB Ningbo" })}</div></>}
      {PACKING.includes(type) && <>{num("packages", tx("Packages", "الطرود"))}{num("grossKg", tx("Gross weight, kg", "الوزن القائم، كغ"))}{num("netKg", tx("Net weight, kg", "الوزن الصافي، كغ"))}</>}
      {SEA.includes(type) && <>{text("vessel", tx("Vessel", "السفينة"), { ltr: true })}{text("voyage", tx("Voyage", "الرحلة"), { ltr: true })}</>}
      {AIR.includes(type) && text("flight", tx("Flight", "الرحلة الجوية"), { ltr: true })}
      {ROAD.includes(type) && text("plate", tx("Truck plate", "لوحة الشاحنة"), { ltr: true })}
      {type === "COO" && <>
        <div><label htmlFor="e-form" className={label}>{tx("Form", "النموذج")}</label>
          <select id="e-form" value={value.form ?? "general"} onChange={(e) => set({ form: e.target.value as Entered["form"] })} className={field}>
            <option value="general">{tx("General certificate of origin", "شهادة منشأ عامة")}</option>
            <option value="gcc">{tx("GCC certificate of origin", "شهادة منشأ خليجية")}</option>
            <option value="arab">{tx("Arab (GAFTA) certificate of origin", "شهادة منشأ عربية")}</option>
          </select></div>
        <div><label htmlFor="e-issuedIn" className={label}>{tx("Issued in", "صدرت في")}</label>
          <select id="e-issuedIn" value={value.issuedIn ?? ""} onChange={(e) => set({ issuedIn: e.target.value })} className={field}>
            <option value="">—</option>
            {Object.entries(COUNTRY).map(([code, n]) => <option key={code} value={code}>{tx(n.en, n.ar)}</option>)}
          </select></div>
        <div className="sm:col-span-2">{text("issuingBody", tx("Issued by (the chamber)", "الجهة المصدرة (الغرفة)"))}</div>
      </>}
      {CERTIFICATE.includes(type) && <>{text("issuingBody", tx("Issued by", "الجهة المصدرة"))}{date("validUntil", tx("Valid until", "صالح حتى"))}</>}
    </div>
  );
}
