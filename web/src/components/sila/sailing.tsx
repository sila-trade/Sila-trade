"use client";
import { kwDay } from "@/lib/format";
import { addDays, DAY } from "@/lib/sila/engine";
export { readContainers } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { cx, field, label } from "../ui";
import { useTx } from "./bits";

/** Move a timestamp to another day in Kuwait, keeping its time of day. */
export const onDay = (iso: string, day: string) => addDays(iso, Math.round((new Date(day).getTime() - new Date(kwDay(iso)).getTime()) / DAY));

export type SailingValue = { etd: string; eta: string; agent?: string; containers?: string };


/**
 * The sailing as the transport document shows it, confirmed by the sender: when the goods left and when they arrive,
 * and (by sea, if the file doesn't know yet) the agent at the arrival port who issues the delivery order.
 */
export function SailingFields({ s, me, value, onChange }: { s: Shipment; me: Me; value: SailingValue; onChange: (v: SailingValue) => void }) {
  const { L } = useT();
  const tx = useTx();
  const agents = Object.values(me.st.orgs).filter((o) => o.kind === "carrier" && o.country === "KW");
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div><label className={label}>{s.mode === "sea" ? tx("Sailed on", "أبحرت في") : s.mode === "air" ? tx("Flight date", "تاريخ الرحلة") : tx("Left on", "غادرت في")}</label><input type="date" value={value.etd} onChange={(e) => onChange({ ...value, etd: e.target.value })} className={field} /></div>
      <div><label className={label}>{tx("Arrives", "تصل")}</label><input type="date" min={value.etd} value={value.eta} onChange={(e) => onChange({ ...value, eta: e.target.value })} className={field} /></div>
      {s.mode === "sea" && (
        <div className="sm:col-span-2">
          <label className={label} htmlFor="sail-containers">{tx("Container numbers, as on the bill of lading", "أرقام الحاويات كما في البوليصة")}</label>
          <input id="sail-containers" value={value.containers ?? ""} onChange={(e) => onChange({ ...value, containers: e.target.value.toUpperCase() })} className={cx(field, "ltr font-mono")} placeholder={tx("None: shared container", "لا يوجد: حاوية مشتركة")} />
          <p className="mt-1 text-[12px] text-faint">{tx("The importer returns each one empty after collecting the goods. Leave it blank for cargo in a shared container.", "يعيد المستورد كل حاوية فارغة بعد استلام البضاعة. اتركه فارغاً للبضاعة في حاوية مشتركة.")}</p>
        </div>
      )}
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

export type NoticeValue = { charges: string; freeUntil: string; returnBy: string };

/** The arrival notice as read, confirmed by the agent: its charges, and the free days at the port and for the container. */
export function NoticeFields({ s, value, onChange }: { s: Shipment; value: NoticeValue; onChange: (v: NoticeValue) => void }) {
  const tx = useTx();
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <div><label className={label}>{tx("Charges (KWD)", "الرسوم (د.ك)")}</label><input inputMode="decimal" value={value.charges} onChange={(e) => onChange({ ...value, charges: e.target.value })} className={cx(field, "ltr tabular-nums")} /></div>
      <div><label className={label}>{tx("Free at the port until", "مجاني في الميناء حتى")}</label><input type="date" min={kwDay(s.eta)} value={value.freeUntil} onChange={(e) => onChange({ ...value, freeUntil: e.target.value })} className={field} /></div>
      {s.refs.container && <div><label className={label}>{tx("Container back by", "إعادة الحاوية قبل")}</label><input type="date" min={kwDay(s.eta)} value={value.returnBy} onChange={(e) => onChange({ ...value, returnBy: e.target.value })} className={field} /></div>}
    </div>
  );
}

export type OriginalsValue = { how: "courier" | "bank" | "telex"; ref: string };

/** How the original bills of lading travel to the buyer, said by whoever sends them. */
export function OriginalsFields({ value, onChange }: { value: OriginalsValue; onChange: (v: OriginalsValue) => void }) {
  const tx = useTx();
  const opts: { k: OriginalsValue["how"]; name: string; hint: string }[] = [
    { k: "courier", name: tx("By courier, to the buyer", "بالبريد السريع إلى المشتري"), hint: tx("Give the tracking number.", "أدخل رقم التتبع.") },
    { k: "bank", name: tx("Through the banks", "عبر البنوك"), hint: tx("Cash against documents or a letter of credit: the buyer collects them from its bank.", "الدفع مقابل المستندات أو اعتماد مستندي: يستلمها المشتري من بنكه.") },
    { k: "telex", name: tx("Telex release", "إفراج برقي (تلكس)"), hint: tx("The carrier releases the goods without originals.", "يفرج الناقل عن البضاعة دون الأصول.") },
  ];
  return (
    <div className="space-y-2">
      {opts.map((o) => (
        <label key={o.k} className={cx("flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-[13px]", value.how === o.k ? "border-sea-400 bg-white" : "border-line bg-surface-solid/60")}>
          <input type="radio" name="originals" checked={value.how === o.k} onChange={() => onChange({ ...value, how: o.k })} className="mt-1 accent-[#0e2a4f]" />
          <span><span className="block font-medium text-fg">{o.name}</span><span className="block text-[12px] text-muted">{o.hint}</span></span>
        </label>
      ))}
      {value.how === "courier" && <div><label className={label}>{tx("Courier and tracking number", "شركة البريد ورقم التتبع")}</label><input value={value.ref} onChange={(e) => onChange({ ...value, ref: e.target.value })} className={cx(field, "ltr")} placeholder="DHL 4410 2398 77" /></div>}
    </div>
  );
}
