"use client";
import Link from "next/link";
import { useState } from "react";
import { ShieldQuestion } from "lucide-react";
import { useTx } from "@/components/sila/bits";
import { ALL_POSTS, sharedAt } from "@/components/sila/customs";
import { Card, Empty, PageHeader, TabBar, useHashTab } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { docOn } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { usePages } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { useT } from "@/components/i18n-provider";

/** Questions this post sent to the importer's side, open first. Answers come back inside Sila, often with the document. */
export default function CustomsQuestions() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const all = me ? sharedAt(me.st, ALL_POSTS).flatMap((s) => s.customs.questions.filter((q) => !q.org).map((q) => ({ s, q }))).sort((a, b) => b.q.at.localeCompare(a.q.at)) : [];
  const waiting = all.filter(({ q }) => q.state === "open");
  // opens on the questions still waiting on a broker, or on the answers when none are
  const { tab, go, bar } = useHashTab(["open", "answered"] as const, waiting.length || !all.length ? "open" : "answered");
  const [find, setFind] = useState("");
  // (a question found by its file, the goods, the invoice, the document asked, or its words and answer)
  const rows = (tab === "open" ? waiting : all.filter(({ q }) => q.state !== "open")).filter(({ s, q }) => found(find, s.id, s.goods.en, s.goods.ar, s.refs.invoice, q.text.en, q.text.ar, q.answer?.text.en, q.answer?.text.ar, q.type && docOn(s, q.type, "short").en, q.type && docOn(s, q.type, "short").ar));
  const { shown, top, pager } = usePages(rows, `${tab}|${find}`);
  if (!me) return null;
  const st = me.st;
  return (
    <>
      <PageHeader title={tx("Questions", "الأسئلة")} />
      {all.length > 0 && <div className="mb-4"><SearchBox value={find} onChange={setFind} placeholder={tx("Search by file, goods, document or question", "ابحثوا بالملف أو البضاعة أو المستند أو السؤال")} /></div>}
      <TabBar barRef={bar} label={tx("Questions", "الأسئلة")} value={tab} onChange={go} items={[
        { value: "open", label: tx("Waiting on the importer's side", "بانتظار المستورد ومخلّصه"), count: waiting.length, tone: waiting.length ? "warn" : undefined },
        { value: "answered", label: tx("Answered", "تمت الإجابة"), count: all.length - waiting.length },
      ]} />
      <Card>
        {rows.length === 0 ? <Empty icon="inbox" title={find.trim() ? tx("Nothing found", "لم يُعثر على شيء") : tab === "open" ? tx("Nothing waiting on a broker", "لا شيء بانتظار المخلّصين") : tx("No answers yet", "لا إجابات بعد")} sub={tx("Ask from a file's Questions tab.", "اسألوا من تبويب الأسئلة في الملف.")} /> : (
          <><div ref={top}><ul className="divide-y divide-line">
            {shown.map(({ s, q }) => (
              <li key={q.id} data-row>
                <Link href={`/customs/pack/?id=${s.id}#questions`} className="block px-5 py-4 hover:bg-surface-2">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                    <ShieldQuestion className="size-4 text-mark" />
                    <span className="ltr font-mono text-[12px]">{s.id}</span>
                    <span>· {L(s.goods)}</span>
                    {q.type && <span className="text-faint">· {L(docOn(s, q.type, "short"))}</span>}
                    <span>· {L(st.people[q.by]?.name ?? { en: "", ar: "" })} · {fmtDate(q.at, lang, true)}</span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] text-fg">{L(q.text)}</p>
                  {q.answer && <p className="mt-1.5 rounded-xl bg-ok-soft px-3 py-2 text-[12.5px]"><span className="font-medium text-ok">{L(st.people[q.answer.by]?.name ?? { en: "", ar: "" })}:</span> {L(q.answer.text)}</p>}
                </Link>
              </li>
            ))}
          </ul></div>{pager}</>
        )}
      </Card>
    </>
  );
}
