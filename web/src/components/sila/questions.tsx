"use client";
import { useState } from "react";
import { MessageSquareReply, Send, ShieldQuestion } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { answerQuestion, askQuestion } from "@/lib/sila/store";
import type { DocType, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, cx, field } from "../ui";
import { useTx } from "./bits";

/**
 * Customs questions on a file. An officer asks; the question becomes a checklist item for whoever owes the document;
 * the broker can also answer in words. Shown to customs and the broker; traders see their checklist item.
 */
export function Questions({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [text, setText] = useState("");
  const [type, setType] = useState<DocType | "">("");
  const [reply, setReply] = useState<Record<string, string>>({});
  const types = [...new Set(s.checklist.filter((i) => i.addedBy !== "customs").map((i) => i.type))];
  const qs = [...s.customs.questions].reverse();

  return (
    <Card>
      <div className="border-b border-line px-5 py-4">
        <div className="eyebrow text-faint">{tx("Customs questions", "أسئلة الجمارك")}</div>
        <h2 className="mt-1 text-[15px] font-semibold">{qs.length ? tx(`${qs.filter((q) => q.state === "open").length} open of ${qs.length}`, `${qs.filter((q) => q.state === "open").length} مفتوحة من ${qs.length}`) : tx("No questions", "لا أسئلة")}</h2>
        <p className="mt-0.5 text-[12px] text-muted">{tx("Asked and answered inside Sila; a question about a document lands in the checklist of whoever owes it.", "تُطرح وتُجاب داخل صلة؛ السؤال عن مستند يُضاف لقائمة من يلتزم به.")}</p>
      </div>
      <ul className="divide-y divide-line">
        {qs.map((q) => {
          const who = me.st.people[q.by];
          return (
            <li key={q.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <ShieldQuestion className="size-4 text-mark" />
                <span className="font-medium text-fg">{L(who?.name ?? { en: "Officer", ar: "موظف" })}</span>
                <span>· {fmtDate(q.at, lang, true)}</span>
                {q.type && <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[10.5px]">{L(DOC[q.type].short)}</span>}
                <Badge tone={q.state === "open" ? "warn" : "ok"} className="ms-auto">{q.state === "open" ? tx("Open", "مفتوح") : tx("Answered", "تمت الإجابة")}</Badge>
              </div>
              <p className="mt-1.5 text-[13px] text-fg">{L(q.text)}</p>
              {q.answer && (
                <div className="mt-2 rounded-xl bg-ok-soft px-3 py-2 text-[12.5px] text-fg">
                  <span className="font-medium text-ok">{L(me.st.people[q.answer.by]?.name ?? { en: "—", ar: "—" })}:</span> {L(q.answer.text)}
                </div>
              )}
              {q.state === "open" && me.ws === "broker" && (
                <div className="mt-2 flex gap-2">
                  <input value={reply[q.id] ?? ""} onChange={(e) => setReply({ ...reply, [q.id]: e.target.value })} placeholder={tx("Answer in words, or submit the document from the checklist", "أجب نصياً أو قدّم المستند من القائمة")} className={cx(field, "py-2")} />
                  <button disabled={!reply[q.id]?.trim()} onClick={() => { const v = reply[q.id].trim(); answerQuestion(me.actor, s.id, q.id, { en: v, ar: v }); setReply({ ...reply, [q.id]: "" }); }} className={cx(btn.primary, "py-2")}>
                    <MessageSquareReply className="size-4" />{tx("Answer", "إجابة")}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {me.ws === "customs" && (
        <div className="space-y-2 border-t border-line px-5 py-4">
          <div className="eyebrow text-faint">{tx("Ask the broker", "اسأل المخلّص")}</div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={tx("e.g. The certificate of origin is missing the embassy legalisation page", "مثال: شهادة المنشأ ينقصها صفحة تصديق السفارة")} className={field} />
          <div className="flex flex-wrap gap-2">
            <select value={type} onChange={(e) => setType(e.target.value as DocType | "")} className={cx(field, "w-auto py-2")}>
              <option value="">{tx("About the file in general", "عن الملف عموماً")}</option>
              {types.map((t) => <option key={t} value={t}>{L(DOC[t].name)}</option>)}
            </select>
            <button disabled={!text.trim()} onClick={() => { const v = text.trim(); askQuestion(me.actor, s.id, { en: v, ar: v }, type || undefined); setText(""); setType(""); }} className={btn.primary}>
              <Send className="size-4 rtl:-scale-x-100" />{tx("Send question", "أرسل السؤال")}
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
