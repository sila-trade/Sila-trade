"use client";
import { useState } from "react";
import type { Me } from "@/lib/sila/me";
import { answerGaming, answerReturn, answerStop, answerVehicleException, markManifestFix } from "@/lib/sila/store";
import { GAMING_ANSWERS, MANIFEST_FIX, RETURN_ANSWERS, STOP_ANSWERS, TEXT_MAX, VEHICLE_EXCEPTION_ANSWERS, type Shipment } from "@/lib/sila/types";
import { GAMING_UI, MANIFEST_UI, RETURN_UI, STOP_UI, VEHICLE_EXCEPTION_UI } from "@/lib/sila/file-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { btn, Btn, cx, field, label, Modal } from "../ui";
import { useSay } from "./bits";

/** What the goods did at a GCC port the transport document says they were loaded at, said by the importer's side: one of
 * the three answers, which it may change until the declaration is approved (audit KRC-07, KDT-04). */
export function AnswerStop({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const [answer, setAnswer] = useState<(typeof STOP_ANSWERS)[number] | "">(s.origin.stop?.answer ?? "");
  const w = STOP_UI;
  const save = () => { if (answer) answerStop(me.actor, s.id, answer); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={say(w.title)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!answer, w.choose]])} onClick={save} className={btn.primary}>{say(w.save)}</Btn>
      </>}>
      <fieldset className="space-y-2">
        <legend className="sr-only">{say(w.title)}</legend>
        {STOP_ANSWERS.map((k) => (
          <label key={k} className="flex items-start gap-2 text-[13px]">
            <input type="radio" name="stop" value={k} checked={answer === k} onChange={() => setAnswer(k)} className="mt-0.5" />
            <span>{say(STOP_UI[k])}</span>
          </label>
        ))}
      </fieldset>
    </Modal>
  );
}

/** Whether goods of Kuwait's own origin are Kuwait's exported goods coming back, said by the importer's side: returned,
 * their export declaration is asked in place of the GCC certificate; it may say it again until the declaration is
 * approved (audit 228 KCF-12). */
export function AnswerReturn({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const [answer, setAnswer] = useState<(typeof RETURN_ANSWERS)[number] | "">(s.kwReturn?.answer ?? "");
  const w = RETURN_UI;
  const save = () => { if (answer) answerReturn(me.actor, s.id, answer); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={say(w.title)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!answer, w.choose]])} onClick={save} className={btn.primary}>{say(w.save)}</Btn>
      </>}>
      <fieldset className="space-y-2">
        <legend className="sr-only">{say(w.title)}</legend>
        {RETURN_ANSWERS.map((k) => (
          <label key={k} className="flex items-start gap-2 text-[13px]">
            <input type="radio" name="kwReturn" value={k} checked={answer === k} onChange={() => setAnswer(k)} className="mt-0.5" />
            <span>{say(RETURN_UI[k])}</span>
          </label>
        ))}
      </fieldset>
    </Modal>
  );
}

/** What gaming machines or casino chips on the file are for, said by the importer's side: for gambling, they are
 * barred; it may say it again until the declaration is approved (audit 228 KRG-12). */
export function AnswerGaming({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const [answer, setAnswer] = useState<(typeof GAMING_ANSWERS)[number] | "">(s.gaming?.answer ?? "");
  const w = GAMING_UI;
  const save = () => { if (answer) answerGaming(me.actor, s.id, answer); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={say(w.title)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!answer, w.choose]])} onClick={save} className={btn.primary}>{say(w.save)}</Btn>
      </>}>
      <fieldset className="space-y-2">
        <legend className="sr-only">{say(w.title)}</legend>
        {GAMING_ANSWERS.map((k) => (
          <label key={k} className="flex items-start gap-2 text-[13px]">
            <input type="radio" name="gaming" value={k} checked={answer === k} onChange={() => setAnswer(k)} className="mt-0.5" />
            <span>{say(GAMING_UI[k])}</span>
          </label>
        ))}
      </fieldset>
    </Modal>
  );
}

/** Whether a right-hand drive vehicle on the file falls under an exception of Article 41 of Decision 76/1981, confirmed
 * by the broker: until it does, the vehicle is barred; it may confirm it again until the declaration is approved (audit
 * 228 KRG-07). */
export function AnswerVehicleException({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const [answer, setAnswer] = useState<(typeof VEHICLE_EXCEPTION_ANSWERS)[number] | "">(s.vehicleException?.answer ?? "");
  const w = VEHICLE_EXCEPTION_UI;
  const save = () => { if (answer) answerVehicleException(me.actor, s.id, answer); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={say(w.title)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!answer, w.choose]])} onClick={save} className={btn.primary}>{say(w.save)}</Btn>
      </>}>
      <fieldset className="space-y-2">
        <legend className="sr-only">{say(w.title)}</legend>
        {VEHICLE_EXCEPTION_ANSWERS.map((k) => (
          <label key={k} className="flex items-start gap-2 text-[13px]">
            <input type="radio" name="vehicleException" value={k} checked={answer === k} onChange={() => setAnswer(k)} className="mt-0.5" />
            <span>{say(VEHICLE_EXCEPTION_UI[k])}</span>
          </label>
        ))}
      </fieldset>
    </Modal>
  );
}

/** The manifest's correction, marked by the forwarder or the carrier's agent with its number: asked of the agent, or
 * accepted by customs (audit 228 KDT-07). Sila records it; the correction is made before customs. */
export function MarkManifestFix({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const [state, setState] = useState<(typeof MANIFEST_FIX)[number] | "">(s.manifestFix?.state ?? "");
  const [ref, setRef] = useState(s.manifestFix?.ref ?? "");
  const w = MANIFEST_UI;
  const save = () => { if (state && ref.trim()) markManifestFix(me.actor, s.id, state, ref.trim()); onClose(); };
  return (
    <Modal open={open} onClose={onClose} title={say(w.title)}
      footer={<>
        <button onClick={onClose} className={btn.secondary}>{say(UI.cancel)}</button>
        <Btn wait={needOf([[!state, w.choose], [!ref.trim(), w.ref]])} onClick={save} className={btn.primary}>{say(w.save)}</Btn>
      </>}>
      <fieldset className="space-y-2">
        <legend className="sr-only">{say(w.title)}</legend>
        {MANIFEST_FIX.map((k) => (
          <label key={k} className="flex items-start gap-2 text-[13px]">
            <input type="radio" name="manifestFix" value={k} checked={state === k} onChange={() => setState(k)} className="mt-0.5" />
            <span>{say(MANIFEST_UI[k])}</span>
          </label>
        ))}
      </fieldset>
      <div className="mt-3"><label htmlFor="manifest-ref" className={label}>{say(w.ref)}</label><input maxLength={TEXT_MAX.paperNo} id="manifest-ref" value={ref} onChange={(e) => setRef(e.target.value)} autoComplete="off" spellCheck={false} className={cx(field, "ltr py-2 font-mono")} /></div>
    </Modal>
  );
}
