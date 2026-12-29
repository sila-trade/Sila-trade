"use client";
import { useState } from "react";
import type { Me } from "@/lib/sila/me";
import { answerStop } from "@/lib/sila/store";
import { STOP_ANSWERS, type Shipment } from "@/lib/sila/types";
import { STOP_UI } from "@/lib/sila/file-ui";
import { stopWords } from "@/lib/sila/file-words";
import { UI, needOf } from "@/lib/sila/ui-words";
import { btn, Btn, Modal } from "../ui";
import { useSay } from "./bits";

/** What the goods did at a GCC port the transport document says they were loaded at, said by the importer's side: one of
 * the three answers, which it may change until the declaration is approved (audit KRC-07, KDT-04). */
export function AnswerStop({ s, me, open, onClose }: { s: Shipment; me: Me; open: boolean; onClose: () => void }) {
  const say = useSay();
  const [answer, setAnswer] = useState<(typeof STOP_ANSWERS)[number] | "">(s.origin.stop?.answer ?? "");
  const w = stopWords(s);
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
