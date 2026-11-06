"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { kwDayOf } from "@/lib/format";
import type { Me } from "@/lib/sila/me";
import { recordRelease } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { btn, cx, field, label, Modal } from "../ui";
import { useTx } from "./bits";

/**
 * Marking the goods released by customs, confirmed: the day customs released them and, where the importer has it, the
 * customs system's reference (nothing waits on that number). Offered once the goods have arrived (policy.ts
 * canRecordRelease; the owner, 6 November).
 */
export function MarkReleased({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const tx = useTx();
  const today = kwDayOf(new Date().toISOString()), from = kwDayOf(s.declaration.approvedAt);
  const [on, setOn] = useState(today);
  const [ref, setRef] = useState("");
  const okRef = !ref.trim() || /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref.trim());
  const okDay = !!on && on <= today && (!from || on >= from);
  const go = () => { recordRelease(me.actor, s.id, { on, ...(ref.trim() ? { ref: ref.trim() } : {}) }); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={tx("Mark the goods released?", "تسجيل الإفراج عن البضاعة؟")}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{tx("Not yet", "ليس بعد")}</button>
        <button disabled={!okDay || !okRef} onClick={go} className={btn.primary}><Check className="size-4" />{tx("Mark as released", "سجّلوا الإفراج")}</button>
      </>}>
      <p className="mb-3 text-[13px] leading-relaxed text-muted">{tx("Only once customs has released the goods in its system. This ends the file's customs part and can't be undone.",
        "فقط بعد أن تفرج الجمارك عن البضاعة في نظامها. ويُنهي ذلك الجزء الجمركي من الملف، ولا يمكن التراجع عنه.")}</p>
      <label className={label} htmlFor="rel-on">{tx("Released on", "تاريخ الإفراج")}</label>
      <input id="rel-on" type="date" value={on} min={from || undefined} max={today} onChange={(e) => setOn(e.target.value)} className={field} />
      <label className={cx(label, "mt-3")} htmlFor="rel-ref">{tx("Customs reference (optional)", "مرجع الجمارك (اختياري)")}</label>
      <input id="rel-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={field} dir="ltr" autoComplete="off"
        aria-invalid={!okRef || undefined} placeholder={tx("As the customs system shows it", "كما يظهر في النظام الجمركي")} />
    </Modal>
  );
}

/** The button that opens it, where a screen has no dialog state of its own (the declaration sheet). */
export function MarkReleasedButton({ s, me, className }: { s: Shipment; me: Me; className?: string }) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  return <>
    <button onClick={() => setOpen(true)} className={className}><Check className="size-4" />{tx("Mark as released", "سجّلوا الإفراج")}</button>
    <MarkReleased s={s} me={me} open={open} onClose={() => setOpen(false)} />
  </>;
}
