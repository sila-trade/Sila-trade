"use client";
import { kwDay } from "@/lib/format";
import { addDays, DAY } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { field, label } from "../ui";
import { useTx } from "./bits";

/** Move a timestamp to another day in Kuwait, keeping its time of day. */
export const onDay = (iso: string, day: string) => addDays(iso, Math.round((new Date(day).getTime() - new Date(kwDay(iso)).getTime()) / DAY));

export type SailingValue = { etd: string; eta: string; agent?: string };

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
