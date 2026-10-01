"use client";
import Link from "next/link";
import { ShieldQuestion } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { postOf, sharedAt } from "@/components/sila/customs";
import { Badge, Card, Empty, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { useT } from "@/components/i18n-provider";

/** Questions this post sent to brokers, open first. Answers come back inside Sila, often with the document. */
export default function CustomsQuestions() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const st = me.st;
  const rows = sharedAt(st, postOf(me)).flatMap((s) => s.customs.questions.map((q) => ({ s, q })))
    .sort((a, b) => Number(b.q.state === "open") - Number(a.q.state === "open") || b.q.at.localeCompare(a.q.at));
  return (
    <>
      <PageHeader eyebrow={tx("Kuwait Customs", "الجمارك الكويتية")} title={lang === "ar" ? <>الأسئلة <em>للمخلّصين</em></> : <>Questions <em>to brokers</em></>}
        sub={tx("A question about a document becomes a checklist item for whoever owes it, so it is tracked like any other document. No phone calls, no counter visits.", "السؤال عن مستند يصبح بنداً في قائمة من يلتزم به، فيُتابع كأي مستند. دون اتصالات أو مراجعة الكاونتر.")} />
      <Card>
        {rows.length === 0 ? <Empty icon="inbox" title={tx("No questions yet", "لا أسئلة بعد")} sub={tx("Ask from any shared file.", "اسأل من أي ملف مشارك.")} /> : (
          <ul className="divide-y divide-line">
            {rows.map(({ s, q }) => (
              <li key={q.id}>
                <Link href={`/customs/pack/?id=${s.id}`} className="block px-5 py-4 hover:bg-surface-2">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                    <ShieldQuestion className="size-4 text-mark" />
                    <span className="ltr font-mono text-[11.5px]">{s.id}</span>
                    <span>· {L(s.goods)}</span>
                    {q.type && <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[10.5px]">{L(DOC[q.type].short)}</span>}
                    <span>· {L(st.people[q.by]?.name ?? { en: "", ar: "" })} · {fmtDate(q.at, lang, true)}</span>
                    <Badge tone={q.state === "open" ? "warn" : "ok"} className="ms-auto">{q.state === "open" ? tx("Open", "مفتوح") : tx("Answered", "تمت الإجابة")}</Badge>
                  </div>
                  <p className="mt-1.5 text-[13.5px] text-fg">{L(q.text)}</p>
                  {q.answer && <p className="mt-1.5 rounded-xl bg-ok-soft px-3 py-2 text-[12.5px]"><span className="font-medium text-ok">{L(st.people[q.answer.by]?.name ?? { en: "", ar: "" })}:</span> {L(q.answer.text)}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
