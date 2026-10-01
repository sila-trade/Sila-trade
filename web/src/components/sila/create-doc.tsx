"use client";
import { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { fmtNum, kwDay } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { addDays, DAY, docNumber, hash } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { Made } from "@/lib/sila/store";
import type { Line, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, field, label } from "../ui";
import { useTx } from "./bits";

/** Move a timestamp to another day in Kuwait, keeping its time of day. */
export const onDay = (iso: string, day: string) => addDays(iso, Math.round((new Date(day).getTime() - new Date(kwDay(iso)).getTime()) / DAY));

type Row = { desc: string; hs: string; qty: string; unit: string; unitPrice: string; packages: string; netKg: string; grossKg: string };
const num = (x: string) => Number(x.replace(/,/g, "")) || 0;

/**
 * The commercial invoice, made in Sila: one line per product with what the buyer's customs needs (HS code, quantity,
 * price) and what the packing list needs (packages and weights), so both documents come from the same lines.
 */
export function InvoiceForm({ s, onBack, onDone }: { s: Shipment; onBack: () => void; onDone: (m: Made) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [number, setNumber] = useState(s.refs.invoice ?? docNumber(s, "INV"));
  const [rows, setRows] = useState<Row[]>(() => s.lines.length
    ? s.lines.map((l) => ({ desc: L(l.desc), hs: l.hs, qty: String(l.qty), unit: l.unit, unitPrice: String(l.unitPrice), packages: String(l.packages), netKg: String(l.netKg), grossKg: String(l.grossKg) }))
    : [{ desc: L(s.goods), hs: "", qty: "", unit: "pcs", unitPrice: "", packages: "", netKg: "", grossKg: "" }]);
  const set = (i: number, p: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const okRow = (r: Row) => !!r.desc.trim() && r.hs.replace(/\D/g, "").length >= 6 && num(r.qty) > 0 && num(r.unitPrice) > 0 && num(r.packages) > 0 && num(r.netKg) > 0 && num(r.grossKg) >= num(r.netKg);
  const ok = !!number.trim() && rows.length > 0 && rows.every(okRow);
  const total = rows.reduce((a, r) => a + num(r.qty) * num(r.unitPrice), 0);
  const n = (x: number) => fmtNum(Math.round(x * 100) / 100, lang);
  const done = () => onDone({
    typed: true, number: number.trim(),
    lines: rows.map((r) => {
      const qty = num(r.qty), unitPrice = num(r.unitPrice);
      return { desc: { en: r.desc.trim(), ar: r.desc.trim() }, hs: r.hs.replace(/\D/g, "").padEnd(12, "0").slice(0, 12), qty, unit: r.unit.trim() || "pcs", unitPrice, value: Math.round(qty * unitPrice * 100) / 100, netKg: num(r.netKg), grossKg: num(r.grossKg), packages: num(r.packages), origin: s.origin.country } satisfies Line;
    }),
  });
  const input = (i: number, k: keyof Row, lab: string, extra = "") => (
    <div className={extra}><label className={label}>{lab}</label><input value={rows[i][k]} onChange={(e) => set(i, { [k]: e.target.value })} inputMode={k === "desc" || k === "unit" ? undefined : "decimal"} className={cx(field, k === "hs" && "ltr font-mono")} /></div>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
        <div><label className={label}>{tx("Invoice number", "رقم الفاتورة")}</label><input value={number} onChange={(e) => setNumber(e.target.value)} className={cx(field, "ltr font-mono")} /></div>
        <div><span className={label}>{tx("Currency", "العملة")}</span><div className="py-2 text-[13.5px] font-medium">{s.currency}</div></div>
        <div><span className={label}>{tx("Terms", "شرط التسليم")}</span><div className="ltr py-2 text-start text-[13.5px] font-medium">{s.incoterm}</div></div>
      </div>
      {rows.map((r, i) => (
        <div key={i} className="rounded-xl border border-line bg-white p-3.5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-[13px] font-semibold">{tx(`Line ${i + 1}`, `البند ${i + 1}`)}</span>
            {rows.length > 1 && <button onClick={() => setRows(rows.filter((_, j) => j !== i))} className="rounded-md p-1 text-faint hover:bg-surface-2 hover:text-bad" aria-label={tx("Remove the line", "احذف البند")}><Trash2 className="size-4" /></button>}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {input(i, "desc", tx("Description", "الوصف"), "col-span-2 sm:col-span-4")}
            {input(i, "hs", tx("HS code", "رمز النظام المنسق"))}
            {input(i, "qty", tx("Quantity", "الكمية"))}
            {input(i, "unit", tx("Unit", "الوحدة"))}
            {input(i, "unitPrice", tx(`Unit price (${s.currency})`, `سعر الوحدة (${s.currency})`))}
            {input(i, "packages", tx("Packages", "الطرود"))}
            {input(i, "netKg", tx("Net kg", "الصافي كغ"))}
            {input(i, "grossKg", tx("Gross kg", "القائم كغ"))}
            <div><span className={label}>{tx("Line value", "قيمة البند")}</span><div className="py-2 text-[13.5px] font-medium tabular-nums">{s.currency} {n(num(r.qty) * num(r.unitPrice))}</div></div>
          </div>
        </div>
      ))}
      <button onClick={() => setRows([...rows, { desc: "", hs: "", qty: "", unit: "pcs", unitPrice: "", packages: "", netKg: "", grossKg: "" }])} className={btn.secondary}><Plus className="size-4" />{tx("Add a line", "أضف بنداً")}</button>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 px-4 py-3 text-[13px]">
        <span>{tx("Total", "الإجمالي")} <span className="font-semibold tabular-nums">{s.currency} {n(total)}</span></span>
        <span className="text-muted">{tx(`${n(rows.reduce((a, r) => a + num(r.packages), 0))} packages · ${n(rows.reduce((a, r) => a + num(r.grossKg), 0))} kg gross`, `${n(rows.reduce((a, r) => a + num(r.packages), 0))} طرداً · ${n(rows.reduce((a, r) => a + num(r.grossKg), 0))} كغ قائم`)}</span>
      </div>
      <p className="text-[12.5px] text-muted">{tx("The packing list is made from the same lines, so the two always agree.", "تُنشأ قائمة التعبئة من البنود نفسها، فيتطابق المستندان دائماً.")}</p>
      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <button onClick={onBack} className={btn.ghost}>{tx("Back", "رجوع")}</button>
        <button disabled={!ok} onClick={done} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
      </div>
    </div>
  );
}

/** The sailing as the transport document shows it: when the goods leave and arrive, and the agent at the arrival port. */
export function Sailing({ s, me, value, onChange }: { s: Shipment; me: Me; value: { etd: string; eta: string; agent?: string }; onChange: (v: { etd: string; eta: string; agent?: string }) => void }) {
  const { L } = useT();
  const tx = useTx();
  const agents = Object.values(me.st.orgs).filter((o) => o.kind === "carrier" && o.country === "KW");
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div><label className={label}>{s.mode === "sea" ? tx("Sailed on", "أبحرت في") : s.mode === "air" ? tx("Flight date", "تاريخ الرحلة") : tx("Left on", "غادرت في")}</label><input type="date" value={value.etd} onChange={(e) => onChange({ ...value, etd: e.target.value })} className={field} /></div>
      <div><label className={label}>{tx("Arrives", "تصل")}</label><input type="date" min={value.etd} value={value.eta} onChange={(e) => onChange({ ...value, eta: e.target.value })} className={field} /></div>
      {s.mode === "sea" && !s.agent && (
        <div className="sm:col-span-2">
          <label className={label}>{tx("Agent at the arrival port (issues the delivery order)", "الوكيل في ميناء الوصول (يصدر إذن التسليم)")}</label>
          <select value={value.agent ?? ""} onChange={(e) => onChange({ ...value, agent: e.target.value || undefined })} className={field}>
            <option value="">{tx("Not on Sila, or not known", "غير مسجّل في صلة، أو غير معروف")}</option>
            {agents.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}

/**
 * The forwarder's house bill of lading, house air waybill or road note, issued in Sila: the reference, the vessel,
 * flight or truck, the containers, and the sailing dates, which move every deadline on the file.
 */
export function TransportForm({ s, me, type, onBack, onDone }: { s: Shipment; me: Me; type: "BL" | "AWB" | "CMR"; onBack: () => void; onDone: (m: Made) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const ref = type === "BL" ? s.refs.bl : type === "AWB" ? s.refs.awb : s.refs.cmr;
  const [number, setNumber] = useState(ref ?? `${me.org.id.slice(0, 3).toUpperCase()}-H${type}-26-${s.id.slice(-4)}`);
  const [vessel, setVessel] = useState(s.refs.vessel ?? "");
  const [voyage, setVoyage] = useState(s.refs.voyage ?? "");
  const [container, setContainer] = useState(s.refs.container ?? "");
  const [flight, setFlight] = useState(s.refs.flight ?? "");
  const [plate, setPlate] = useState(s.refs.plate ?? "");
  const [sail, setSail] = useState<{ etd: string; eta: string; agent?: string }>({ etd: kwDay(s.etd), eta: kwDay(s.eta) });
  const pl = s.checklist.find((i) => i.type === "PL" && i.doc) ?? s.checklist.find((i) => i.type === "INV" && i.doc);
  const from = pl?.doc ? me.st.docs[pl.doc] : undefined;
  const ok = !!number.trim() && !!sail.etd && !!sail.eta && sail.eta >= sail.etd
    && (type === "BL" ? !!vessel.trim() && !!container.trim() : type === "AWB" ? !!flight.trim() : !!plate.trim());
  const done = () => {
    const x = type === "BL" ? { vessel: vessel.trim(), voyage: voyage.trim() || undefined, container: container.trim() } : type === "AWB" ? { flight: flight.trim() } : { plate: plate.trim() };
    onDone({
      typed: true, number: number.trim(), extra: x, agent: sail.agent,
      refs: { ...x, ...(type === "BL" ? { bl: number.trim() } : type === "AWB" ? { awb: number.trim() } : { cmr: number.trim() }) },
      dates: { etd: onDay(s.etd, sail.etd), eta: onDay(s.eta, sail.eta) },
    });
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={label}>{tx(`${DOC[type].name.en} number`, `رقم ${DOC[type].name.ar}`)}</label><input value={number} onChange={(e) => setNumber(e.target.value)} className={cx(field, "ltr font-mono")} /></div>
        {type === "BL" && <>
          <div><label className={label}>{tx("Vessel", "السفينة")}</label><input value={vessel} onChange={(e) => setVessel(e.target.value)} className={field} placeholder="Al Murabba" /></div>
          <div><label className={label}>{tx("Voyage", "الرحلة")}</label><input value={voyage} onChange={(e) => setVoyage(e.target.value)} className={cx(field, "ltr font-mono")} placeholder="026E" /></div>
          <div className="sm:col-span-2"><label className={label}>{tx("Containers", "الحاويات")}</label><input value={container} onChange={(e) => setContainer(e.target.value)} className={cx(field, "ltr font-mono")} placeholder="PGLU 731204-6" /></div>
        </>}
        {type === "AWB" && <div><label className={label}>{tx("Flight", "الرحلة")}</label><input value={flight} onChange={(e) => setFlight(e.target.value)} className={cx(field, "ltr font-mono")} placeholder="KU 382" /></div>}
        {type === "CMR" && <div><label className={label}>{tx("Truck plate", "لوحة الشاحنة")}</label><input value={plate} onChange={(e) => setPlate(e.target.value)} className={cx(field, "ltr font-mono")} /></div>}
      </div>
      <Sailing s={s} me={me} value={sail} onChange={setSail} />
      {from && <p className="rounded-xl bg-surface-2 px-4 py-3 text-[13px] text-muted">{tx(`From the ${from.type === "PL" ? "packing list" : "invoice"}: ${fmtNum(from.packages ?? 0, "en")} packages, ${fmtNum(from.grossKg ?? 0, "en")} kg gross. Consignee: ${L(me.st.orgs[s.importer].short)}.`, `من ${from.type === "PL" ? "قائمة التعبئة" : "الفاتورة"}: ${fmtNum(from.packages ?? 0, lang)} طرداً، ${fmtNum(from.grossKg ?? 0, lang)} كغ قائم. المرسل إليه: ${L(me.st.orgs[s.importer].short)}.`)}</p>}
      <p className="text-[12.5px] text-muted">{tx("New dates move every deadline on the file, and everyone on it is told.", "تحرّك التواريخ الجديدة كل مواعيد الملف، ويُبلَّغ كل أطرافه.")}</p>
      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <button onClick={onBack} className={btn.ghost}>{tx("Back", "رجوع")}</button>
        <button disabled={!ok} onClick={done} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
      </div>
    </div>
  );
}

/**
 * The shipping agent's delivery order: issued once the bill of lading is surrendered (the eBL, or a paper original
 * handed in) and its charges are paid, valid until the free time at the port runs out.
 */
export function DeliveryOrderForm({ s, me, onDone }: { s: Shipment; me: Me; onDone: (o: { number: string; validUntil: string }) => void }) {
  const { L } = useT();
  const tx = useTx();
  const code = s.post === "shuwaikh" ? "SWK" : s.post === "shuaiba" ? "SHU" : s.post === "airport" ? "AIR" : "KWI";
  const [number, setNumber] = useState(`DO-${code}-26-${parseInt(hash(s.id + "do").slice(0, 5), 16) % 90000 + 10000}`);
  const [until, setUntil] = useState(kwDay(addDays(s.eta, 7)));
  const blItem = s.checklist.find((i) => i.type === "BL" || i.type === "EBL");
  const bl = blItem?.doc ? me.st.docs[blItem.doc] : undefined;
  const surrendered = bl?.ebl?.state === "surrendered";
  const [original, setOriginal] = useState(surrendered);
  const [paid, setPaid] = useState(false);
  const to = me.st.orgs[s.broker ?? s.importer];
  const tick = (on: boolean, set: ((v: boolean) => void) | null, text: string) => (
    <label className={cx("flex items-start gap-3 rounded-xl border px-4 py-3 text-[13.5px]", on ? "border-ok/30 bg-ok-soft/40" : "border-line bg-white", set && "cursor-pointer")}>
      {set ? <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="mt-0.5 size-4 accent-[#0e2a4f]" /> : <Check className="mt-0.5 size-4 shrink-0 text-ok" />}
      <span>{text}</span>
    </label>
  );
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {surrendered
          ? tick(true, null, tx(`The eBL ${bl?.number ?? ""} was surrendered to you.`, `سُلّمت إليك البوليصة الإلكترونية ${bl?.number ?? ""}.`))
          : tick(original, setOriginal, tx(`An original bill of lading${bl ? ` (${bl.number})` : ""} was handed in.`, `سُلّم أصل بوليصة الشحن${bl ? ` (${bl.number})` : ""}.`))}
        {tick(paid, setPaid, tx("Your charges for this shipment are paid.", "رسومك على هذه الشحنة مدفوعة."))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={label}>{tx("Delivery order number", "رقم إذن التسليم")}</label><input value={number} onChange={(e) => setNumber(e.target.value)} className={cx(field, "ltr font-mono")} /></div>
        <div><label className={label}>{tx("Valid until (free time)", "صالح حتى (المهلة المجانية)")}</label><input type="date" min={kwDay(s.eta)} value={until} onChange={(e) => setUntil(e.target.value)} className={field} /></div>
      </div>
      <p className="text-[13px] text-muted">{tx(`Released to ${L(to?.short ?? { en: "", ar: "" })}, who declares the goods against it.`, `يُسلَّم إلى ${L(to?.short ?? { en: "", ar: "" })}، الذي يقدّم البيان بموجبه.`)}</p>
      <div className="flex justify-end border-t border-line pt-4">
        <button disabled={!original || !paid || !number.trim() || !until} onClick={() => onDone({ number: number.trim(), validUntil: onDay(s.eta, until) })} className={btn.primary}>{tx("Review and sign", "راجع ووقّع")}</button>
      </div>
    </div>
  );
}
