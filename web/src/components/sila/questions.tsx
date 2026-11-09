"use client";
import { useState } from "react";
import { Paperclip, Send, ShieldQuestion } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { currentDocs, seesDoc } from "@/lib/sila/view";
import type { Me } from "@/lib/sila/me";
import { answerQuestion, askDocuments, askQuestion, replyQuestion } from "@/lib/sila/store";
import { isOpen } from "@/lib/sila/engine";
import { canReplyQuestion, onImporterSide } from "@/lib/sila/policy";
import type { DocType, Shipment, State } from "@/lib/sila/types";
import { askableDocs } from "@/lib/sila/customs-card";
import { askSendWords } from "@/lib/sila/customs-words";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, cx, field } from "../ui";
import { AnswerBy, byOf, useSay, useTx } from "./bits";
import { DocModal } from "./paper";
import { lowerFirst } from "@/lib/i18n";
import { uploadForAnswerWords } from "@/lib/sila/doc-words";
import { AddDocument } from "./add-document";

/**
 * Questions from customs and the agencies on a file, each a conversation: the officer asks, the importer or its broker
 * answers in words, and either side replies until it is settled. A document is asked for where its problem shows (the
 * export declaration, an agency's missing certificate): that adds it to the checklist of whoever owes it, and the
 * document answers the question once it is shared. Customs and each agency see their own; the importer's side sees
 * all, with who asked.
 */
/**
 * A document on the file to send with an answer (the owner, 1 November: an answer carries one): any the answering side
 * sees; one not on the file yet is added to it first, under Documents.
 */
export function AttachDoc({ s, st, org, value, onChange }: { s: Shipment; st: State; org: string; value: string; onChange: (id: string) => void }) {
  const { L } = useT();
  const tx = useTx();
  // (each document's latest version: an earlier one it replaced isn't offered under the same name, D255)
  const docs = currentDocs(st, s).filter((d) => seesDoc(st, s, org, d));
  if (!docs.length) return null;
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={tx("Send a document with it", "أرسلوا مستنداً معها")} className={cx(field, "w-auto max-w-[16rem] shrink-0 py-2")}>
      <option value="">{tx("No document", "دون مستند")}</option>
      {docs.map((d) => <option key={d} value={d}>{L(docOn(s, st.docs[d].type))}{st.docs[d].number ? ` · ${st.docs[d].number}` : ""}</option>)}
    </select>
  );
}

export function Questions({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const say = useSay();
  const tx = useTx();
  const [text, setText] = useState("");
  // the documents the officer asks for with it, and the day to answer by (its own to give)
  const [asking, setAsking] = useState<DocType[]>([]);
  const [by, setBy] = useState("");
  const [reply, setReply] = useState<Record<string, string>>({});
  const [attach, setAttach] = useState<Record<string, string>>({});
  const [viewing, setViewing] = useState<string | null>(null);
  // a document not on the file yet, uploaded for an answer: the question it is for, and the documents already there, so
  // the one it adds is picked for the answer once it is on the file (the owner, 8 November: Y11, the sales contract)
  const [upload, setUpload] = useState<{ qid: string; had: string[]; open: boolean } | null>(null);
  const seen = currentDocs(me.st, s).filter((d) => seesDoc(me.st, s, me.org.id, d));
  const added = upload && !upload.open ? seen.find((d) => !upload.had.includes(d)) : undefined;
  /** the document going with an answer: the one picked, else the one just uploaded for it */
  const picked = (qid: string) => attach[qid] || (upload?.qid === qid && added ? added : "");
  const gov = me.ws === "customs" || me.ws === "agency";
  const qs = s.customs.questions.filter((q) => (me.ws === "customs" ? !q.org : me.ws === "agency" ? q.org === me.org.id : true)).reverse();
  const person = (id: string) => L(me.st.people[id]?.name ?? { en: "—", ar: "—" });
  const asker = (q: (typeof qs)[number]) => (q.org ? L(me.st.orgs[q.org]?.short ?? { en: "", ar: "" }) : tx("Customs", "الجمارك"));
  const send = (qid: string) => { const v = reply[qid]?.trim(); if (!v) return; replyQuestion(me.actor, s.id, qid, { en: v, ar: v }, picked(qid) || undefined); setReply({ ...reply, [qid]: "" }); setAttach({ ...attach, [qid]: "" }); if (upload?.qid === qid) setUpload(null); };
  // a document asked for is the importer's side to give, or to answer another way (an inspection in Kuwait): the answer
  // settles the request, and the one who asked decides what follows
  const answer = (qid: string) => { const v = reply[qid]?.trim(); if (!v) return; answerQuestion(me.actor, s.id, qid, { en: v, ar: v }); setReply({ ...reply, [qid]: "" }); };

  return (
    <Card id="questions">
      <DocModal docId={viewing} st={me.st} me={me} onClose={() => setViewing(null)} />
      {!gov && <AddDocument s={s} me={me} open={!!upload?.open} onClose={() => setUpload((u) => (u ? { ...u, open: false } : u))} />}
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="text-[15px] font-semibold">{me.ws === "customs" ? tx("Customs questions", "أسئلة الجمارك") : me.ws === "agency" ? tx("Questions", "الأسئلة") : tx("Government questions", "أسئلة الجهات الحكومية")}{qs.length > 0 && <span className="ms-2 font-normal text-faint">{tx(`${qs.filter((q) => q.state === "open").length} open of ${qs.length}`, `${qs.filter((q) => q.state === "open").length} مفتوحة من ${qs.length}`)}</span>}</h2>
      </div>
      <ul className="divide-y divide-line">
        {qs.map((q) => {
          // the conversation: the question, then each reply (an answer from before the conversation counts as the first)
          const said: { by: string; gov: boolean; at: string; text: typeof q.text; doc?: string }[] = [{ by: q.by, gov: true, at: q.at, text: q.text }, ...(q.thread?.length ? q.thread.map((x) => ({ by: x.by, gov: !onImporterSide(s, x.org), at: x.at, text: x.text, doc: x.doc }))
            : q.answer ? [{ by: q.answer.by, gov: false, at: q.answer.at, text: q.answer.text }] : [])];
          return (
            <li key={q.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <ShieldQuestion className="size-4 text-mark" />
                {!gov && <span className="font-medium text-fg">{asker(q)}</span>}
                {q.type && <span>{gov ? "" : "· "}{tx(`About the ${lowerFirst(L(docOn(s, q.type)))}`, `بخصوص ${L(docOn(s, q.type))}`)}</span>}
                <Badge tone={q.state === "open" ? "warn" : "ok"} className="ms-auto">{q.state === "open" ? tx("Open", "مفتوح") : tx("Answered", "تمت الإجابة")}</Badge>
              </div>
              <ol className="mt-2 space-y-1.5">
                {said.map((m, i) => (
                  <li key={i} className={cx("max-w-[92%] rounded-lg px-3 py-2 text-[13px]", m.gov ? "bg-mark-soft/60" : "ms-auto bg-ice-100")}>
                    <div className="text-[11.5px] text-muted"><span className="font-medium text-fg">{person(m.by)}</span>{m.gov ? ` · ${asker(q)}` : ""} · {fmtDate(m.at, lang, true)}</div>
                    <p className="mt-0.5 whitespace-pre-line text-fg">{L(m.text)}</p>
                    {m.doc && me.st.docs[m.doc] && <p className="mt-1 text-[12.5px]">{L(docOn(s, me.st.docs[m.doc].type))} <span className="ltr font-mono text-muted">{me.st.docs[m.doc].number}</span> <button type="button" onClick={() => setViewing(m.doc!)} className="font-medium text-sea-600 hover:underline">{tx("View", "عرض")}</button></p>}
                  </li>
                ))}
                {/* answered with a document: its number, and the document itself */}
                {q.answer?.doc && me.st.docs[q.answer.doc] && !q.thread?.some((x) => x.doc === q.answer!.doc) && (
                  <li className="ms-auto max-w-[92%] rounded-lg bg-ok-soft px-3 py-2 text-[12.5px]">
                    {L(docOn(s, me.st.docs[q.answer.doc].type))} <span className="ltr font-mono text-muted">{me.st.docs[q.answer.doc].number}</span> <button onClick={() => setViewing(q.answer!.doc!)} className="font-medium text-sea-600 hover:underline">{tx("View", "عرض")}</button>
                  </li>
                )}
              </ol>
              {canReplyQuestion(me.st, me.actor, s, q) && (
                <form onSubmit={(e) => { e.preventDefault(); send(q.id); }} className="mt-2.5 flex gap-2">
                  <input value={reply[q.id] ?? ""} onChange={(e) => setReply({ ...reply, [q.id]: e.target.value })} aria-label={tx("Reply", "ردّ")}
                    placeholder={gov ? tx("Reply", "ردّ") : q.type ? tx("Reply, or send the document from the checklist", "ردّوا، أو أرسلوا المستند من القائمة") : tx("Your answer", "إجابتكم")} className={cx(field, "py-2")} />
                  {!gov && <AttachDoc s={s} st={me.st} org={me.org.id} value={picked(q.id)} onChange={(id) => { setAttach({ ...attach, [q.id]: id }); if (upload?.qid === q.id) setUpload(null); }} />}
                  {!gov && <button type="button" onClick={() => setUpload({ qid: q.id, had: seen, open: true })} title={L(uploadForAnswerWords.hint)} className={cx(btn.secondary, "shrink-0 py-2")}><Paperclip className="size-4" />{L(uploadForAnswerWords.button)}</button>}
                  <button disabled={!reply[q.id]?.trim()} className={cx(btn.primary, "py-2")}><Send className="size-4 rtl:-scale-x-100" />{tx("Send", "أرسلوا")}</button>
                  {!gov && q.state === "open" && s.checklist.some((i) => i.question === q.id && isOpen(i)) && (
                    <button type="button" disabled={!reply[q.id]?.trim()} onClick={() => answer(q.id)} className={cx(btn.secondary, "shrink-0 py-2")}>{tx("Answer without it", "أجيبوا دونه")}</button>
                  )}
                </form>
              )}
            </li>
          );
        })}
      </ul>
      {gov && (
        <div className="space-y-2 border-t border-line px-5 py-4">
          <div className="text-[13px] font-semibold">{tx("Ask the importer and its broker", "اسألوا المستورد ومخلّصه")}</div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={tx("e.g. The invoice doesn't state the goods' origin", "مثال: لا تذكر الفاتورة منشأ البضاعة")} className={field} />
          <div>
            <div className="mb-1.5 text-[12.5px] text-muted">{tx("Documents to send with the answer (optional)", "مستندات تُرسل مع الإجابة (اختياري)")}</div>
            <div className="flex flex-wrap gap-1.5">
              {askableDocs(s).map((t) => {
                const on = asking.includes(t);
                return <button key={t} type="button" aria-pressed={on} onClick={() => setAsking(on ? asking.filter((x) => x !== t) : [...asking, t])}
                  className={cx("rounded-full border px-2.5 py-1 text-[12px]", on ? "border-accent bg-accent-soft text-accent-text" : "border-line text-muted hover:text-fg")}>{L(docOn(s, t, "short"))}</button>;
              })}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            {asking.length > 0 && <AnswerBy id="ask-by" value={by} onChange={setBy} />}
            <button disabled={!text.trim()} onClick={() => {
              const v = { en: text.trim(), ar: text.trim() };
              if (asking.length) askDocuments(me.actor, s.id, asking.map((type) => ({ type, text: v })), byOf(by)); else askQuestion(me.actor, s.id, v);
              setText(""); setAsking([]); setBy("");
            }} className={btn.primary}>
              <Send className="size-4 rtl:-scale-x-100" />{say(askSendWords(asking.length))}
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
