"use client";
import { agenciesOn } from "@/lib/sila/env";
import Link from "next/link";
import { useState } from "react";
import { MessageSquareReply, ShieldQuestion } from "lucide-react";
import { Badge, btn, Card, cx, Empty, field, PageHeader } from "@/components/ui";
import { useSay, useTx } from "@/components/sila/bits";
import { fmtDate } from "@/lib/format";
import { docOn, questionTexts } from "@/lib/sila/catalog";
import { isOpen } from "@/lib/sila/engine";
import { useMe, type Me } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { AttachDoc } from "@/components/sila/questions";
import { replyQuestion } from "@/lib/sila/store";
import { useT } from "@/components/i18n-provider";
import { waitingOnWords } from "@/lib/sila/broker-words";
import { dueOnWords } from "@/lib/sila/count-words";

/** Questions from customs officers and the agencies across this brokerage's files. Answer in words, or the owner submits the document. */
export default function BrokerQuestions() {
  const me = useMe();
  return me ? <Questions me={me} /> : null;
}

function Questions({ me }: { me: Me }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const [reply, setReply] = useState<Record<string, string>>({});
  const [attach, setAttach] = useState<Record<string, string>>({});
  const st = me.st;
  const [find, setFind] = useState("");
  const all = st.shipments.filter((s) => s.broker === me.org.id).flatMap((s) => s.customs.questions.map((q) => ({ s, q })))
    .sort((a, b) => Number(b.q.state === "open") - Number(a.q.state === "open") || b.q.at.localeCompare(a.q.at));
  // (a question found by its file, the goods, the invoice, the document asked, or its words, answer and replies)
  const rows = all.filter(({ s, q }) => found(find, ...questionTexts(s, q)));
  const { shown, top, pager } = usePages(rows, `${all.length}|${find}`);
  return (
    <>
      <PageHeader title={agenciesOn() ? tx("Government questions", "أسئلة الجهات الحكومية") : tx("Customs questions", "أسئلة الجمارك")} />
      {all.length > 0 && <div className="mb-4"><SearchBox value={find} onChange={setFind} placeholder={tx("Search by file, goods, document or question", "ابحثوا بالملف أو البضاعة أو المستند أو السؤال")} /></div>}
      <Card>
        {rows.length === 0 ? <Empty icon="inbox" title={find.trim() ? tx("Nothing found", "لم يُعثر على شيء") : tx("No questions", "لا أسئلة")} /> : (
          <><div ref={top}><ul className="divide-y divide-line">
            {shown.map(({ s, q }) => {
              const item = s.checklist.find((i) => i.question === q.id);
              // a document asked for: the document answers it; words here are a reply to the officer
              const owed = !!item && isOpen(item);
              return (
                <li key={q.id} data-row className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                    <ShieldQuestion className="size-4 text-mark" />
                    <Link href={`/broker/file/?id=${s.id}`} className="ltr font-mono text-[12px] text-accent-text hover:underline">{s.id}</Link>
                    <span>· {L(s.goods)} · {L(st.people[q.by]?.name ?? { en: "", ar: "" })}{tx(", ", "، ")}{q.org ? L(st.orgs[q.org]?.short ?? { en: "", ar: "" }) : tx("Customs", "الجمارك")} · {fmtDate(q.at, lang, true)}</span>
                    {q.type && <span className="text-faint">· {L(docOn(s, q.type, "short"))}</span>}
                    <Badge tone={q.state === "open" ? "warn" : "ok"} className="ms-auto">{q.state === "open" ? tx("Open", "مفتوح") : tx("Answered", "تمت الإجابة")}</Badge>
                  </div>
                  <p className="mt-1.5 text-[13.5px]">{L(q.text)}</p>
                  {owed && <p className="mt-1 text-[12px] text-muted">{item.owner === me.org.id ? tx("From you", "منكم") : say(waitingOnWords(L(st.orgs[item.owner]?.short ?? { en: "", ar: "" })))}{item.dueAt && <> · {say(dueOnWords(item.dueAt))}</>}</p>}
                  {q.answer && <p className="mt-2 rounded-xl bg-ok-soft px-3 py-2 text-[12.5px]"><span className="font-medium text-ok">{L(st.people[q.answer.by]?.name ?? { en: "", ar: "" })}:</span> {L(q.answer.text)}{q.answer.doc && st.docs[q.answer.doc] && <span className="text-muted"> · {L(docOn(s, st.docs[q.answer.doc].type))} <span className="ltr font-mono">{st.docs[q.answer.doc].number}</span></span>}</p>}
                  {q.state === "open" && (
                    <div className="mt-2 flex gap-2">
                      <input value={reply[q.id] ?? ""} onChange={(e) => setReply({ ...reply, [q.id]: e.target.value })} placeholder={owed ? tx("Reply", "ردّ") : tx("Answer in words", "أجيبوا نصياً")} className={cx(field, "py-2")} />
                      <AttachDoc s={s} st={st} org={me.org.id} value={attach[q.id] ?? ""} onChange={(id) => setAttach({ ...attach, [q.id]: id })} />
                      <button disabled={!reply[q.id]?.trim()} onClick={() => { const v = reply[q.id].trim(); replyQuestion(me.actor, s.id, q.id, { en: v, ar: v }, attach[q.id] || undefined); setReply({ ...reply, [q.id]: "" }); setAttach({ ...attach, [q.id]: "" }); }} className={cx(owed ? btn.secondary : btn.primary, "py-2")}><MessageSquareReply className="size-4" />{owed ? tx("Reply", "ردّ") : tx("Answer", "إجابة")}</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul></div>{pager}</>
        )}
      </Card>
    </>
  );
}
