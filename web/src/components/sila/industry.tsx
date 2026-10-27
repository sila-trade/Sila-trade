"use client";
import { useState } from "react";
import { kwDay } from "@/lib/format";
import { clock } from "@/lib/sila/env";
import type { Me } from "@/lib/sila/me";
import { industryLines } from "@/lib/sila/policy";
import { recordIndustry } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { btn, cx, field, label, Modal } from "../ui";
import { useTx } from "./bits";

/**
 * PAI's industrial exemption for this shipment: the importer applied to PAI under its certificate, and PAI sent the
 * exemption to the customs system. Its reference and day are recorded here; the duty estimate then leaves out the lines
 * the certificate covers, and the broker claims it on the declaration.
 */
export function RecordIndustry({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const tx = useTx();
  const today = kwDay(clock()), from = kwDay(s.createdAt);
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(today);
  const cert = me.org.industry?.ref ?? "";
  const n = s.lines.filter((l) => industryLines(me.st, s).includes(l.hs)).length;
  const ok = !!ref.trim() && !!on && on <= today && on >= from;
  return (
    <Modal open={open} onClose={onClose} title={tx("Record PAI's exemption for this shipment", "سجّلوا إعفاء الهيئة لهذه الشحنة")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button>
        <button disabled={!ok} onClick={() => { recordIndustry(me.actor, s.id, ref.trim(), new Date(`${on}T12:00:00Z`).toISOString()); setRef(""); onClose(); }} className={btn.primary}>{tx("Record it", "سجّلوه")}</button>
      </>}>
      <div className="space-y-3">
        <p className="text-[13px] text-muted">{tx(`Your certificate ${cert} covers ${n} of the shipment's ${s.lines.length} lines. Apply to PAI with the shipment's documents; it sends the exemption to the customs system. Give its reference here: your broker claims it on the declaration.`,
          `تشمل شهادتكم ${cert} ${n} من بنود الشحنة الـ${s.lines.length}. تقدّموا إلى الهيئة بمستندات الشحنة، فترسل الإعفاء إلى النظام الجمركي. أدخلوا مرجعه هنا: ويطلبه مخلّصكم في البيان.`)}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="ie-ref">{tx("PAI's reference", "مرجع الهيئة")}</label><input id="ie-ref" value={ref} maxLength={80} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr")} /></div>
          <div><label className={label} htmlFor="ie-on">{tx("Issued on", "تاريخ الإصدار")}</label><input id="ie-on" type="date" value={on} min={from} max={today} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr")} /></div>
        </div>
      </div>
    </Modal>
  );
}
