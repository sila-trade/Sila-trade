"use client";
import { kwDay, kwStart } from "@/lib/format";
import { billOn, hasAgent } from "@/lib/sila/catalog";
import { addDays, DAY } from "@/lib/sila/engine";
export { readContainers } from "@/lib/sila/engine";
import type { NewParty } from "@/lib/sila/actions";
import type { Me } from "@/lib/sila/me";
import type { Mode, Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { cx, field, label } from "../ui";
import { useTx } from "./bits";
import { RequiredNote, required } from "./entry";
import { isHome } from "@/lib/sila/home";
import { HOME } from "@/lib/sila/home";
import { billCarrier, carrierOptionWords } from "@/lib/sila/carrier";

/** Move a timestamp to another day in Kuwait, keeping its time of day. */
/** A day picked for a date, keeping its time of day; a date not known before starts that day in Kuwait. */
export const onDay = (iso: string | undefined, day: string) => (iso ? addDays(iso, Math.round((new Date(day).getTime() - new Date(kwDay(iso)).getTime()) / DAY)) : kwStart(day));

export type SailingValue = { etd: string; eta: string; agent?: string | NewParty; containers?: string };

/** A new party given by name and e-mail is complete enough to be told by Sila. */
export const partyOk = (x: string | NewParty | undefined) => typeof x !== "object" || (!!x.name.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.email.trim()));

/**
 * The shipping agent at the arrival port, who issues the delivery order: one already on Sila, or someone else by name
 * and e-mail (Sila sends them the file's link), or not known yet.
 */
export function AgentPicker({ id, value, onChange, st, title, mode, s }: { id: string; value: string | NewParty | undefined; onChange: (v: string | NewParty | undefined) => void; st: Pick<State, "orgs"> & Partial<Pick<State, "shipments" | "docs">>; title: string; mode: Mode; s?: Shipment }) {
  const { L } = useT();
  const tx = useTx();
  // Sila's directory of shipping agents in Kuwait, the agents registered on Sila, the ones already named on the files
  // this party sees, and the one the file names now if it isn't one of them; an agent listed for other modes isn't offered
  const named = new Set((st.shipments ?? []).map((x) => x.agent).filter((x): x is string => !!x));
  const listed = Object.values(st.orgs).filter((o) => o.kind === "carrier" && !o.removed && isHome(o.country) && (!o.modes?.length || o.modes.includes(mode)) && (o.verified === "verified" || !!o.member || named.has(o.id)));
  // the carrier the transport document names, where it is on Sila, first: its own office at the port often issues the
  // delivery order (carrier.ts billCarrier)
  const carrier = s && st.docs ? billCarrier({ orgs: st.orgs, docs: st.docs }, s) : undefined;
  const now = typeof value === "string" && st.orgs[value] && !listed.some((o) => o.id === value) && value !== carrier?.id ? [st.orgs[value]] : [];
  const agents = [...(carrier ? [carrier] : []), ...now, ...listed.filter((o) => o.id !== carrier?.id)];
  const other = typeof value === "object";
  return (
    <div className="space-y-2">
      <label className={label} htmlFor={id}>{title}</label>
      <select id={id} value={other ? "__new" : value ?? ""} onChange={(e) => onChange(e.target.value === "__new" ? { name: "", email: "", country: HOME.country } : e.target.value || undefined)} className={field}>
        <option value="">{tx("Not known yet", "غير معروف بعد")}</option>
        {agents.map((o) => <option key={o.id} value={o.id}>{o.id === carrier?.id ? L(carrierOptionWords(o)) : L(o.short)}</option>)}
        <option value="__new">{tx("Someone else", "جهة أخرى")}</option>
      </select>
      {other && (
        <div className="grid gap-2 sm:grid-cols-2">
          <div><label className={label} htmlFor={`${id}-name`}>{tx("Company", "الشركة")}</label><input id={`${id}-name`} value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} className={field} /></div>
          <div><label className={label} htmlFor={`${id}-email`}>{tx("E-mail for delivery orders", "البريد الإلكتروني لأذونات التسليم")}</label><input id={`${id}-email`} type="email" value={value.email} onChange={(e) => onChange({ ...value, email: e.target.value })} className={cx(field, "ltr")} /></div>
        </div>
      )}
    </div>
  );
}


/**
 * The sailing as the transport document shows it, confirmed by the sender: when the goods left and when they arrive,
 * and (by sea or air, if the file doesn't know yet) the agent at arrival who issues the delivery order. The container
 * numbers are asked here unless the document's own form already asks them.
 */
export function SailingFields({ s, me, value, onChange, containers = true }: { s: Shipment; me: Me; value: SailingValue; onChange: (v: SailingValue) => void; containers?: boolean }) {
  const tx = useTx();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div><label className={label} htmlFor="sail-etd">{s.mode === "sea" ? tx("Sailed on", "أبحرت في") : s.mode === "air" ? tx("Flight date", "تاريخ الرحلة") : tx("Left on", "غادرت في")}</label><input id="sail-etd" type="date" value={value.etd} onChange={(e) => onChange({ ...value, etd: e.target.value })} className={cx(field, !value.etd && required)} />{!value.etd && <RequiredNote />}</div>
      <div><label className={label} htmlFor="sail-eta">{s.mode === "land" ? tx("Expected at the border (carrier's schedule)", "الوصول المتوقع إلى المنفذ (من جدول الناقل)") : tx("Expected to arrive (carrier's schedule)", "الوصول المتوقع (من جدول الناقل)")}</label><input id="sail-eta" type="date" min={value.etd} value={value.eta} onChange={(e) => onChange({ ...value, eta: e.target.value })} className={cx(field, !value.eta && required)} />{!value.eta && <RequiredNote />}</div>
      {s.mode === "sea" && containers && (
        <div className="sm:col-span-2">
          <label className={label} htmlFor="sail-containers">{tx(`Container numbers, as on the ${billOn(s).en}`, "أرقام الحاويات كما في سند الشحن")}</label>
          <input id="sail-containers" value={value.containers ?? ""} onChange={(e) => onChange({ ...value, containers: e.target.value.toUpperCase() })} className={cx(field, "ltr font-mono")} placeholder={tx("None: shared container", "لا يوجد: حاوية مشتركة")} />
          <p className="mt-1 text-[12px] text-faint">{tx("The importer returns each one empty after collecting the goods. Leave it blank for cargo in a shared container.", "يعيد المستورد كل حاوية فارغة بعد استلام البضاعة. اتركه فارغاً للبضاعة في حاوية مشتركة.")}</p>
        </div>
      )}
      {hasAgent(s.mode) && !s.agent && (
        <div className="sm:col-span-2">
          <AgentPicker id="sail-agent" mode={s.mode} s={s} value={value.agent} onChange={(agent) => onChange({ ...value, agent })} st={me.st} title={s.mode === "air" ? tx("The airline's cargo agent at the arrival airport (issues the delivery order)", "وكيل الشحن لشركة الطيران في مطار الوصول (يصدر إذن التسليم)") : tx("Agent at the arrival port (issues the delivery order)", "الوكيل في ميناء الوصول (يصدر إذن التسليم)")} />
        </div>
      )}
    </div>
  );
}

