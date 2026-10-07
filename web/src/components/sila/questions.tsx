"use client";
import { useState } from "react";
import { MessageSquareReply, Send, ShieldQuestion } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC, FROM_ABROAD } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { answerQuestion, askQuestion } from "@/lib/sila/store";
import type { DocType, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, cx, field } from "../ui";
import { useTx } from "./bits";
import { DocModal } from "./paper";

/**
 * Questions from customs and the agencies on a file. An officer asks; the question becomes a checklist item for whoever
 * owes the document; the broker can also answer in words. Customs and each agency see their own; the broker sees all,
 * with who asked; traders see their checklist item.
 */
export function Questions({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [text, setText] = useState("");
  const [type, setType] = useState<DocType | "">("");
  const [reply, setReply] = useState<Record<string, string>>({});
  const [viewing, setViewing] = useState<string | null>(null);
  // the file's documents, and for customs the exporting country's export declaration
  // the file's documents, and one from the exporting country it doesn't list yet: customs asks for the export
  // declaration; an agency for the certificates its checks rest on (an analysis, a health or fumigation certificate)
  const types = [...new Set([...s.checklist.filter((i) => i.addedBy !== "customs").map((i) => i.type), ...(me.ws === "customs" ? ["EXPORTDECL" as DocType] : me.ws === "agency" ? FROM_ABROAD.filter((t) => t !== "EXPORTDECL") : [])])];
  const gov = me.ws === "customs" || me.ws === "agency";
  const qs = s.customs.questions.filter((q) => (me.ws === "customs" ? !q.org : me.ws === "agency" ? q.org === me.org.id : true)).reverse();

  return (
    <Card>
      <DocModal docId={viewing} st={me.st} me={me} onClose={() => setViewing(null)} />
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="text-[15px] font-semibold">{me.ws === "customs" ? tx("Customs questions", "أسئلة الجمارك") : me.ws === "agency" ? tx("Questions", "الأسئلة") : tx("Government questions", "أسئلة الجهات الحكومية")}{qs.length > 0 && <span className="ms-2 font-normal text-faint">{tx(`${qs.filter((q) => q.state === "open").length} open of ${qs.length}`, `${qs.filter((q) => q.state === "open").length} مفتوحة من ${qs.length}`)}</span>}</h2>
      </div>
      <ul className="divide-y divide-line">
        {qs.map((q) => {
          const who = me.st.people[q.by];
          return (
            <li key={q.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <ShieldQuestion className="size-4 text-mark" />
                <span className="font-medium text-fg">{L(who?.name ?? { en: "Officer", ar: "موظف" })}</span>
                {!gov && <span>· {q.org ? L(me.st.orgs[q.org]?.short ?? { en: "", ar: "" }) : tx("Customs", "الجمارك")}</span>}
                <span>· {fmtDate(q.at, lang, true)}</span>
                {q.type && <span className="text-faint">· {L(DOC[q.type].short)}</span>}
                <Badge tone={q.state === "open" ? "warn" : "ok"} className="ms-auto">{q.state === "open" ? tx("Open", "مفتوح") : tx("Answered", "تمت الإجابة")}</Badge>
              </div>
              <p className="mt-1.5 text-[13px] text-fg">{L(q.text)}</p>
              {q.answer && (
                <div className="mt-2 rounded-lg bg-ok-soft px-3 py-2 text-[12.5px] text-fg">
                  <span className="font-medium text-ok">{L(me.st.people[q.answer.by]?.name ?? { en: "—", ar: "—" })}:</span> {L(q.answer.text)}
                  {/* answered with a document: its number, and the document itself */}
                  {q.answer.doc && me.st.docs[q.answer.doc] && <> <span className="ltr font-mono text-muted">{me.st.docs[q.answer.doc].number}</span> <button onClick={() => setViewing(q.answer!.doc!)} className="font-medium text-sea-600 hover:underline">{tx("View", "عرض")}</button></>}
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
      {gov && (
        <div className="space-y-2 border-t border-line px-5 py-4">
          <div className="text-[13px] font-semibold">{tx("Ask the broker", "اسأل المخلّص")}</div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={tx("e.g. The certificate of origin is missing the embassy legalisation page", "مثال: شهادة المنشأ ينقصها صفحة تصديق السفارة")} className={field} />
          <div className="flex flex-wrap gap-2">
            <select value={type} onChange={(e) => setType(e.target.value as DocType | "")} aria-label={tx("About", "بخصوص")} className={cx(field, "w-auto py-2")}>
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
