"use client";
import { useState } from "react";
import { clock } from "@/lib/sila/env";
import { kwDayOf } from "@/lib/format";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { TEXT_MAX } from "@/lib/sila/types";
import { POSTS } from "@/lib/sila/catalog";
import { modeTerms } from "@/lib/sila/mode-words";
import { correctionsFor, dischargePosts, type CorrectionKind } from "@/lib/sila/policy";
import { changeDischarge, correctCourier, correctFiling, correctRelease, recordLapse, restoreCancelled, withdrawAdvance, withdrawApproval } from "@/lib/sila/store";
import { CORRECT_UI } from "@/lib/sila/correct-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { useSay } from "@/components/sila/bits";
import { useT } from "../i18n-provider";
import { DateField } from "@/components/date-field";
import { btn, cx, field, label, Btn, Modal, Select } from "../ui";

/**
 * Correcting a record another body's decision stands on, by whoever recorded it, with its reason kept in the history
 * (the owner, 24 December 2026): the filing number, customs' release, the originals' courier, the advance's
 * confirmation, a cancellation made by mistake, the port of discharge after loading. Offers only what the viewer
 * recorded (policy.ts correctionsFor).
 */
export function CorrectRecord({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const { L } = useT();
  const kinds = correctionsFor(me.st, s, me.actor);
  const [kind, setKind] = useState<CorrectionKind | "">("");
  const [no, setNo] = useState(""), [ref, setRef] = useState(""), [on, setOn] = useState(""), [off, setOff] = useState(false);
  const [courier, setCourier] = useState(""), [post, setPost] = useState(""), [why, setWhy] = useState("");
  const today = kwDayOf(new Date(clock()).toISOString());
  const filled = kind === "filing" ? !!no.trim() : kind === "release" ? off || !!ref.trim() || !!on : kind === "courier" ? !!courier.trim() || !!ref.trim() : kind === "discharge" ? !!post : !!kind;
  const go = async () => {
    const r = why.trim(), id = s.id, a = me.actor;
    const ok = kind === "filing" ? await correctFiling(a, id, no.trim(), r)
      : kind === "lapsed" ? await recordLapse(a, id, r)
      : kind === "approval" ? await withdrawApproval(a, id, r)
      : kind === "release" ? await correctRelease(a, id, off ? { off: true } : { ...(ref.trim() ? { ref: ref.trim() } : {}), ...(on ? { on } : {}) }, r)
      : kind === "courier" ? await correctCourier(a, id, courier.trim(), ref.trim(), r)
      : kind === "advance" ? await withdrawAdvance(a, id, r)
      : kind === "restore" ? await restoreCancelled(a, id, r)
      : kind === "discharge" ? await changeDischarge(a, id, post, r) : false;
    if (ok) onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title={say(CORRECT_UI.correctARecord)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!kind, CORRECT_UI.record], [!filled, CORRECT_UI.record], [!why.trim() && kind !== "lapsed", CORRECT_UI.reason]])} onClick={go} className={btn.primary}>{say(CORRECT_UI.correct)}</Btn>
      </>}>
      <div className="space-y-3">
        {<div>
          <label className={label} htmlFor="cr-kind">{say(CORRECT_UI.record)}</label>
          <Select id="cr-kind" value={kind} onChange={(e) => setKind(e.target.value as CorrectionKind)} className={field}>
            {kinds.map((k) => <option key={k} value={k}>{k === "discharge" ? L(modeTerms(s).discharged) : say(CORRECT_UI[k])}</option>)}
          </Select>
        </div>}
        {kind && <p className="text-[13px] leading-relaxed text-muted">{say(CORRECT_UI[`${kind}Hint`])}</p>}
        {kind === "filing" && <div><label className={label} htmlFor="cr-no">{say(CORRECT_UI.newNumber)}</label>
          <input id="cr-no" value={no} maxLength={TEXT_MAX.paperNo} onChange={(e) => setNo(e.target.value)} className={cx(field, "ltr font-mono")} autoComplete="off" spellCheck={false} /></div>}
        {kind === "release" && <>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={off} onChange={(e) => setOff(e.target.checked)} />{say(CORRECT_UI.recordedByMistake)}</label>
          {!off && <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={label} htmlFor="cr-ref">{say(CORRECT_UI.reference)}</label><input id="cr-ref" value={ref} maxLength={TEXT_MAX.paperNo} onChange={(e) => setRef(e.target.value)} className={field} dir="ltr" autoComplete="off" /></div>
            <div><label className={label} htmlFor="cr-on">{say(CORRECT_UI.releasedOn)}</label><DateField id="cr-on" value={on} max={today} onChange={(v) => setOn(v)} className={field} /></div>
          </div>}
        </>}
        {kind === "courier" && <div className="grid gap-3 sm:grid-cols-2">
          <div><label className={label} htmlFor="cr-cour">{say(CORRECT_UI.courierName)}</label><input id="cr-cour" value={courier} maxLength={TEXT_MAX.ref} onChange={(e) => setCourier(e.target.value)} className={field} autoComplete="off" /></div>
          <div><label className={label} htmlFor="cr-trk">{say(CORRECT_UI.tracking)}</label><input id="cr-trk" value={ref} maxLength={TEXT_MAX.ref} onChange={(e) => setRef(e.target.value)} className={field} dir="ltr" autoComplete="off" /></div>
        </div>}
        {kind === "discharge" && <div><label className={label} htmlFor="cr-post">{L(modeTerms(s).discharged)}</label>
          <Select id="cr-post" value={post} onChange={(e) => setPost(e.target.value)} className={field}>
            {dischargePosts(s).map((p) => <option key={p} value={p}>{L(POSTS[p].name)}</option>)}
          </Select></div>}
        {kind && kind !== "lapsed" && <div><label className={label} htmlFor="cr-why">{say(CORRECT_UI.reason)}</label>
          <textarea id="cr-why" value={why} maxLength={TEXT_MAX.note} onChange={(e) => setWhy(e.target.value)} rows={2} className={field} /></div>}
      </div>
    </Modal>
  );
}
