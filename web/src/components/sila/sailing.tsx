"use client";
import { kwDay, kwDayOf, kwStart } from "@/lib/format";
import { addDays, DAY } from "@/lib/sila/engine";
export { readContainers } from "@/lib/sila/engine";
import type { NewParty } from "@/lib/sila/actions";
import type { Me } from "@/lib/sila/me";
import type { Shipment, State } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { cx, field, label } from "../ui";
import { useTx } from "./bits";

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
export function AgentPicker({ id, value, onChange, st, title }: { id: string; value: string | NewParty | undefined; onChange: (v: string | NewParty | undefined) => void; st: Pick<State, "orgs">; title: string }) {
  const { L } = useT();
  const tx = useTx();
  // Sila's directory of shipping agents in Kuwait, and the one the file names now if it isn't one of them
  const listed = Object.values(st.orgs).filter((o) => o.kind === "carrier" && o.country === "KW" && o.verified === "verified");
  const now = typeof value === "string" && st.orgs[value] && !listed.some((o) => o.id === value) ? [st.orgs[value]] : [];
  const agents = [...now, ...listed];
  const other = typeof value === "object";
  return (
    <div className="space-y-2">
      <label className={label} htmlFor={id}>{title}</label>
      <select id={id} value={other ? "__new" : value ?? ""} onChange={(e) => onChange(e.target.value === "__new" ? { name: "", email: "", country: "KW" } : e.target.value || undefined)} className={field}>
        <option value="">{tx("Not known yet", "غير معروف بعد")}</option>
        {agents.map((o) => <option key={o.id} value={o.id}>{L(o.short)}</option>)}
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
 * and (by sea, if the file doesn't know yet) the agent at the arrival port who issues the delivery order. The container
 * numbers are asked here unless the document's own form already asks them.
 */
export function SailingFields({ s, me, value, onChange, containers = true }: { s: Shipment; me: Me; value: SailingValue; onChange: (v: SailingValue) => void; containers?: boolean }) {
  const tx = useTx();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div><label className={label} htmlFor="sail-etd">{s.mode === "sea" ? tx("Sailed on", "أبحرت في") : s.mode === "air" ? tx("Flight date", "تاريخ الرحلة") : tx("Left on", "غادرت في")}</label><input id="sail-etd" type="date" value={value.etd} onChange={(e) => onChange({ ...value, etd: e.target.value })} className={field} /></div>
      <div><label className={label} htmlFor="sail-eta">{tx("Arrives", "تصل")}</label><input id="sail-eta" type="date" min={value.etd} value={value.eta} onChange={(e) => onChange({ ...value, eta: e.target.value })} className={field} /></div>
      {s.mode === "sea" && containers && (
        <div className="sm:col-span-2">
          <label className={label} htmlFor="sail-containers">{tx("Container numbers, as on the bill of lading", "أرقام الحاويات كما في البوليصة")}</label>
          <input id="sail-containers" value={value.containers ?? ""} onChange={(e) => onChange({ ...value, containers: e.target.value.toUpperCase() })} className={cx(field, "ltr font-mono")} placeholder={tx("None: shared container", "لا يوجد: حاوية مشتركة")} />
          <p className="mt-1 text-[12px] text-faint">{tx("The importer returns each one empty after collecting the goods. Leave it blank for cargo in a shared container.", "يعيد المستورد كل حاوية فارغة بعد استلام البضاعة. اتركه فارغاً للبضاعة في حاوية مشتركة.")}</p>
        </div>
      )}
      {s.mode === "sea" && !s.agent && (
        <div className="sm:col-span-2">
          <AgentPicker id="sail-agent" value={value.agent} onChange={(agent) => onChange({ ...value, agent })} st={me.st} title={tx("Agent at the arrival port (issues the delivery order)", "الوكيل في ميناء الوصول (يصدر إذن التسليم)")} />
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
      <div><label className={label} htmlFor="n-charges">{tx("Charges (KWD)", "الرسوم (د.ك)")}</label><input id="n-charges" inputMode="decimal" value={value.charges} onChange={(e) => onChange({ ...value, charges: e.target.value })} className={cx(field, "ltr tabular-nums")} /></div>
      <div><label className={label} htmlFor="n-free">{tx("Free at the port until", "مجاني في الميناء حتى")}</label><input id="n-free" type="date" min={kwDayOf(s.eta)} value={value.freeUntil} onChange={(e) => onChange({ ...value, freeUntil: e.target.value })} className={field} /></div>
      {s.refs.container && <div><label className={label} htmlFor="n-return">{tx("Container back by", "إعادة الحاوية قبل")}</label><input id="n-return" type="date" min={kwDayOf(s.eta)} value={value.returnBy} onChange={(e) => onChange({ ...value, returnBy: e.target.value })} className={field} /></div>}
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
