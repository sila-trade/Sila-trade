"use client";
import Link from "next/link";
import { useState } from "react";
import { MessageSquareReply, ShieldQuestion } from "lucide-react";
import { Badge, btn, Card, cx, Empty, field, PageHeader } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { isOpen } from "@/lib/sila/engine";
import { useMe } from "@/lib/sila/me";
import { answerQuestion } from "@/lib/sila/store";
import { useT } from "@/components/i18n-provider";

/** Questions from customs officers across this brokerage's files. Answer in words, or the owner submits the document. */
export default function BrokerQuestions() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [reply, setReply] = useState<Record<string, string>>({});
  if (!me) return null;
  const st = me.st;
  const rows = st.shipments.filter((s) => s.broker === me.org.id).flatMap((s) => s.customs.questions.map((q) => ({ s, q })))
    .sort((a, b) => Number(b.q.state === "open") - Number(a.q.state === "open") || b.q.at.localeCompare(a.q.at));
  return (
    <>
      <PageHeader eyebrow={L(me.org.short)} title={lang === "ar" ? <>أسئلة <em>الجمارك</em></> : <>Customs <em>questions</em></>}
        sub={tx("Officers ask inside the file instead of calling. A question about a document is already on the checklist of whoever owes it; you can also answer in words.", "يسأل الموظفون داخل الملف بدل الاتصال. السؤال عن مستند مضاف إلى قائمة من يلتزم به، ويمكنك أيضاً الإجابة نصياً.")} />
      <Card>
        {rows.length === 0 ? <Empty icon="inbox" title={tx("No questions", "لا أسئلة")} /> : (
          <ul className="divide-y divide-line">
            {rows.map(({ s, q }) => {
              const item = s.checklist.find((i) => i.question === q.id);
              return (
                <li key={q.id} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                    <ShieldQuestion className="size-4 text-mark" />
                    <Link href={`/broker/file/?id=${s.id}`} className="ltr font-mono text-[11.5px] text-accent-text hover:underline">{s.id}</Link>
                    <span>· {L(s.goods)} · {L(st.people[q.by]?.name ?? { en: "", ar: "" })} · {fmtDate(q.at, lang, true)}</span>
                    {q.type && <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[10.5px]">{L(DOC[q.type].short)}</span>}
                    <Badge tone={q.state === "open" ? "warn" : "ok"} className="ms-auto">{q.state === "open" ? tx("Open", "مفتوح") : tx("Answered", "تمت الإجابة")}</Badge>
                  </div>
                  <p className="mt-1.5 text-[13.5px]">{L(q.text)}</p>
                  {item && isOpen(item) && <p className="mt-1 text-[12px] text-muted">{tx("On the checklist of", "في قائمة")} {L(st.orgs[item.owner]?.short ?? { en: "", ar: "" })}</p>}
                  {q.answer && <p className="mt-2 rounded-xl bg-ok-soft px-3 py-2 text-[12.5px]"><span className="font-medium text-ok">{L(st.people[q.answer.by]?.name ?? { en: "", ar: "" })}:</span> {L(q.answer.text)}</p>}
                  {q.state === "open" && (
                    <div className="mt-2 flex gap-2">
                      <input value={reply[q.id] ?? ""} onChange={(e) => setReply({ ...reply, [q.id]: e.target.value })} placeholder={tx("Answer in words", "أجب نصياً")} className={cx(field, "py-2")} />
                      <button disabled={!reply[q.id]?.trim()} onClick={() => { const v = reply[q.id].trim(); answerQuestion(me.actor, s.id, q.id, { en: v, ar: v }); setReply({ ...reply, [q.id]: "" }); }} className={cx(btn.primary, "py-2")}><MessageSquareReply className="size-4" />{tx("Answer", "إجابة")}</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
