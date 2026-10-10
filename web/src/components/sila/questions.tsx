"use client";
import { useState } from "react";
import { Send, ShieldQuestion } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC, FROM_ABROAD } from "@/lib/sila/catalog";
import type { Me } from "@/lib/sila/me";
import { askQuestion, replyQuestion } from "@/lib/sila/store";
import { canReplyQuestion, onImporterSide } from "@/lib/sila/policy";
import { govUses } from "@/lib/sila/gov";
import type { DocType, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, cx, field } from "../ui";
import { useTx } from "./bits";
import { DocModal } from "./paper";
import { lowerFirst } from "@/lib/i18n";

/**
 * Questions from customs and the agencies on a file, each a conversation: the officer asks, the importer or its broker
 * answers in words, and either side replies until it is settled. A question asking for a document also adds it to the
 * checklist of whoever owes it, and the document answers it once it is shared. Customs and each agency see their own;
 * the importer's side sees all, with who asked.
 */
export function Questions({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [text, setText] = useState("");
  const [type, setType] = useState<DocType | "">("");
  const [reply, setReply] = useState<Record<string, string>>({});
  const [viewing, setViewing] = useState<string | null>(null);
  // the file's documents, and one from the exporting country it doesn't list yet: customs asks for the export
  // declaration; an agency for the certificates its checks rest on (an analysis, a health or fumigation certificate),
  // only those it works with
  const types = [...new Set([...s.checklist.filter((i) => i.addedBy !== "customs").map((i) => i.type), ...(me.ws === "customs" ? ["EXPORTDECL" as DocType] : me.ws === "agency" ? FROM_ABROAD.filter((t) => t !== "EXPORTDECL" && govUses(me.st, me.org.id).includes(t)) : [])])];
  const gov = me.ws === "customs" || me.ws === "agency";
  const held = (t: DocType) => s.checklist.some((i) => i.type === t && !!i.doc);
  const qs = s.customs.questions.filter((q) => (me.ws === "customs" ? !q.org : me.ws === "agency" ? q.org === me.org.id : true)).reverse();
  const person = (id: string) => L(me.st.people[id]?.name ?? { en: "—", ar: "—" });
  const asker = (q: (typeof qs)[number]) => (q.org ? L(me.st.orgs[q.org]?.short ?? { en: "", ar: "" }) : tx("Customs", "الجمارك"));
  const send = (qid: string) => { const v = reply[qid]?.trim(); if (!v) return; replyQuestion(me.actor, s.id, qid, { en: v, ar: v }); setReply({ ...reply, [qid]: "" }); };

  return (
    <Card id="questions">
      <DocModal docId={viewing} st={me.st} me={me} onClose={() => setViewing(null)} />
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="text-[15px] font-semibold">{me.ws === "customs" ? tx("Customs questions", "أسئلة الجمارك") : me.ws === "agency" ? tx("Questions", "الأسئلة") : tx("Government questions", "أسئلة الجهات الحكومية")}{qs.length > 0 && <span className="ms-2 font-normal text-faint">{tx(`${qs.filter((q) => q.state === "open").length} open of ${qs.length}`, `${qs.filter((q) => q.state === "open").length} مفتوحة من ${qs.length}`)}</span>}</h2>
      </div>
      <ul className="divide-y divide-line">
        {qs.map((q) => {
          // the conversation: the question, then each reply (an answer from before the conversation counts as the first)
          const said = [{ by: q.by, gov: true, at: q.at, text: q.text }, ...(q.thread?.length ? q.thread.map((x) => ({ by: x.by, gov: !onImporterSide(s, x.org), at: x.at, text: x.text }))
            : q.answer ? [{ by: q.answer.by, gov: false, at: q.answer.at, text: q.answer.text }] : [])];
          return (
            <li key={q.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <ShieldQuestion className="size-4 text-mark" />
                {!gov && <span className="font-medium text-fg">{asker(q)}</span>}
                {q.type && <span>{gov ? "" : "· "}{tx(`About the ${lowerFirst(L(DOC[q.type].name))}`, `بخصوص ${L(DOC[q.type].name)}`)}</span>}
                <Badge tone={q.state === "open" ? "warn" : "ok"} className="ms-auto">{q.state === "open" ? tx("Open", "مفتوح") : tx("Answered", "تمت الإجابة")}</Badge>
              </div>
              <ol className="mt-2 space-y-1.5">
                {said.map((m, i) => (
                  <li key={i} className={cx("max-w-[92%] rounded-lg px-3 py-2 text-[13px]", m.gov ? "bg-mark-soft/60" : "ms-auto bg-ice-100")}>
                    <div className="text-[11.5px] text-muted"><span className="font-medium text-fg">{person(m.by)}</span>{m.gov ? ` · ${asker(q)}` : ""} · {fmtDate(m.at, lang, true)}</div>
                    <p className="mt-0.5 whitespace-pre-line text-fg">{L(m.text)}</p>
                  </li>
                ))}
                {/* answered with a document: its number, and the document itself */}
                {q.answer?.doc && me.st.docs[q.answer.doc] && (
                  <li className="ms-auto max-w-[92%] rounded-lg bg-ok-soft px-3 py-2 text-[12.5px]">
                    {L(DOC[me.st.docs[q.answer.doc].type].name)} <span className="ltr font-mono text-muted">{me.st.docs[q.answer.doc].number}</span> <button onClick={() => setViewing(q.answer!.doc!)} className="font-medium text-sea-600 hover:underline">{tx("View", "عرض")}</button>
                  </li>
                )}
              </ol>
              {canReplyQuestion(me.st, me.actor, s, q) && (
                <form onSubmit={(e) => { e.preventDefault(); send(q.id); }} className="mt-2.5 flex gap-2">
                  <input value={reply[q.id] ?? ""} onChange={(e) => setReply({ ...reply, [q.id]: e.target.value })} aria-label={tx("Reply", "ردّ")}
                    placeholder={gov ? tx("Reply", "ردّ") : q.type ? tx("Reply, or send the document from the checklist", "ردّ، أو أرسل المستند من القائمة") : tx("Your answer", "إجابتك")} className={cx(field, "py-2")} />
                  <button disabled={!reply[q.id]?.trim()} className={cx(btn.primary, "py-2")}><Send className="size-4 rtl:-scale-x-100" />{tx("Send", "أرسل")}</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
      {gov && (
        <div className="space-y-2 border-t border-line px-5 py-4">
          <div className="text-[13px] font-semibold">{tx("Ask the importer and its broker", "اسأل المستورد ومخلّصه")}</div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={tx("e.g. The certificate of origin is missing the embassy legalisation page", "مثال: شهادة المنشأ ينقصها صفحة تصديق السفارة")} className={field} />
          <div className="flex flex-wrap gap-2">
            <select value={type} onChange={(e) => setType(e.target.value as DocType | "")} aria-label={tx("Asking for", "المطلوب")} className={cx(field, "w-auto py-2")}>
              <option value="">{tx("A question, answered in words", "سؤال يُجاب عنه نصياً")}</option>
              {/* what the file lacks is asked for; a document already in is asked for again, corrected */}
              {[...types].sort((x, y) => Number(held(x)) - Number(held(y))).map((t) => <option key={t} value={t}>{held(t) ? tx(`Asking for a corrected ${lowerFirst(L(DOC[t].name))}`, `طلب نسخة مصحّحة من ${L(DOC[t].name)}`) : tx(`Asking for the ${lowerFirst(L(DOC[t].name))}`, `طلب ${L(DOC[t].name)}`)}</option>)}
            </select>
            <button disabled={!text.trim()} onClick={() => { const v = text.trim(); askQuestion(me.actor, s.id, { en: v, ar: v }, type || undefined); setText(""); setType(""); }} className={btn.primary}>
              <Send className="size-4 rtl:-scale-x-100" />{tx("Send", "أرسل")}
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
