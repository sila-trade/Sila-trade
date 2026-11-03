"use client";
import { useState } from "react";
import { kwDay } from "@/lib/format";
import { clock } from "@/lib/sila/env";
import { DUTY_BASIS, RETURNED } from "@/lib/sila/exemptions";
import type { Me } from "@/lib/sila/me";
import { exemptLines } from "@/lib/sila/policy";
import { recordDutyExempt } from "@/lib/sila/store";
import { DUTY_BASES, type DutyBasis, type Shipment } from "@/lib/sila/types";
import { arFor } from "@/lib/i18n";
import { useT } from "../i18n-provider";
import { btn, cx, field, label, Modal } from "../ui";
import { useTx } from "./bits";

/**
 * A body's duty exemption for this shipment: the importer applied to the body (PAI under its certificate, KDIPA, the
 * ministry, the authority empowered), which sent the exemption to the customs system; for goods returned, customs reads
 * their export declaration. Its reference and day are recorded here; the duty estimate then leaves out the lines it
 * covers (after a repair abroad, it charges only the value the repair added), and the broker claims it on the
 * declaration. `basis` "industry": PAI's, offered where the importer's certificate covers the goods.
 */
export function RecordIndustry({ s, me, open, onClose, basis: fixed }: { s: Shipment; me: Me; open: boolean; onClose: () => void; basis?: DutyBasis }) {
  const tx = useTx();
  const { L } = useT();
  const today = kwDay(clock()), opened = kwDay(s.createdAt);
  const [basis, setBasis] = useState<DutyBasis | "">(fixed ?? "");
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(today);
  const [added, setAdded] = useState("");
  const [left, setLeft] = useState<string[]>([]);
  const k = (fixed ?? basis) || undefined, x = k ? DUTY_BASIS[k] : undefined;
  const returned = !!k && RETURNED.includes(k);
  const may = k ? exemptLines(me.st, s, k) : [];
  const lines = s.lines.filter((l) => may.includes(l.hs));
  const codes = k === "industry" ? may : may.filter((c) => !left.includes(c));
  const from = returned ? undefined : opened;
  const ok = !!k && !!ref.trim() && !!on && on <= today && (!from || on >= from) && codes.length > 0 && (k !== "repaired" || Number(added) > 0);
  const cert = me.org.industry?.ref ?? "";
  return (
    <Modal open={open} onClose={onClose} title={fixed === "industry" ? tx("Record PAI's exemption for this shipment", "سجّلوا إعفاء الهيئة لهذه الشحنة") : tx("Record a duty exemption for this shipment", "سجّلوا إعفاء هذه الشحنة من الرسوم")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={() => { recordDutyExempt(me.actor, s.id, k!, ref.trim(), new Date(`${on}T12:00:00Z`).toISOString(), k === "industry" ? undefined : codes, k === "repaired" ? Number(added) : undefined); setRef(""); onClose(); }} className={btn.primary}>{tx("Record it", "سجّلوه")}</button>
      </>}>
      <div className="space-y-3">
        {!fixed && <div><label className={label} htmlFor="de-basis">{tx("Exempt as", "أساس الإعفاء")}</label>
          <select id="de-basis" value={basis} onChange={(e) => { setBasis(e.target.value as DutyBasis); setLeft([]); }} className={field}>
            <option value="" disabled>{tx("Choose", "اختاروا")}</option>
            {DUTY_BASES.filter((b) => exemptLines(me.st, s, b).length > 0).map((b) => <option key={b} value={b}>{L(DUTY_BASIS[b].row)}</option>)}
          </select></div>}
        {k === "industry"
          ? <p className="text-[13px] text-muted">{tx(`Your certificate ${cert} covers ${lines.length} of the shipment's ${s.lines.length} lines. Apply to PAI with the shipment's documents. It sends the exemption to the customs system. Give its reference here: your broker claims it on the declaration.`,
            `تشمل شهادتكم ${cert} ${lines.length} من بنود الشحنة الـ${s.lines.length}. تقدّموا إلى الهيئة بمستندات الشحنة، فترسل الإعفاء إلى النظام الجمركي. أدخلوا مرجعه هنا: ويطلبه مخلّصكم في البيان.`)}</p>
          : x && <p className="text-[13px] text-muted">{L(x.hint)} {returned
            ? tx("Customs decides it on the export declaration. Give its number and day here: your broker claims it on the declaration.", "تقرّره الجمارك بموجب بيان التصدير. أدخلوا رقمه وتاريخه هنا: ويطلبه مخلّصكم في البيان.")
            : tx(`${L(x.body).charAt(0).toUpperCase()}${L(x.body).slice(1)} decides it and sends it to the customs system. Give its reference here: your broker claims it on the declaration.`, `القرار فيه ${arFor(x.body.ar)}، ويُرسل إلى النظام الجمركي. أدخلوا مرجعه هنا: ويطلبه مخلّصكم في البيان.`)} <span className="text-faint">{L(x.law)}</span></p>}
        {k && <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="ie-ref">{L(x!.ref)}</label><input id="ie-ref" value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="ie-on">{returned ? tx("Exported on", "تاريخ التصدير") : tx("Issued on", "تاريخ الإصدار")}</label><input id="ie-on" type="date" value={on} min={from} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>
          {k === "repaired" && <div><label className={label} htmlFor="ie-added">{tx("Value the repair added, in the invoice's currency", "القيمة التي أضافها الإصلاح، بعملة الفاتورة")}</label><input id="ie-added" type="number" min={0} step="any" value={added} onChange={(e) => setAdded(e.target.value)} className={cx(field, "ltr")} /></div>}
        </div>}
        {k && k !== "industry" && lines.length > 1 && <fieldset><legend className={label}>{tx("The lines it covers", "البنود التي يشملها")}</legend>
          <div className="space-y-1">{lines.map((l) => <label key={l.hs} className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={!left.includes(l.hs)} onChange={(e) => setLeft(e.target.checked ? left.filter((c) => c !== l.hs) : [...left, l.hs])} /><span className="ltr">{l.hs}</span> {L(l.desc)}</label>)}</div>
        </fieldset>}
      </div>
    </Modal>
  );
}
