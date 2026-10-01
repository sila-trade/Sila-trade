"use client";
import { useState } from "react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { isOpenForCustoms, PackRow, postOf, sharedAt } from "@/components/sila/customs";
import { Card, Empty, PageHeader, Tabs } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";

/** Shared files due at the post: the pre-arrival queue of the pilot lane. */
export default function Arrivals() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const [tab, setTab] = useState<"todo" | "problems" | "reviewed" | "arrived">("todo");
  if (!me) return null;
  const post = postOf(me);
  const all = sharedAt(me.st, post).sort((a, b) => a.eta.localeCompare(b.eta));
  const open = all.filter(isOpenForCustoms);
  const groups = {
    todo: open.filter((s) => !s.customs.reviewed),
    problems: open.filter((s) => s.checks.some((c) => c.state === "fail")),
    reviewed: open.filter((s) => s.customs.reviewed),
    arrived: all.filter((s) => !isOpenForCustoms(s)),
  };
  const rows = groups[tab];
  return (
    <>
      <PageHeader eyebrow={`${L(POSTS[post].name)} · ${tx("pilot lane", "مسار التجربة")}`} title={lang === "ar" ? <>قائمة <em>ما قبل الوصول</em></> : <>The <em>pre-arrival</em> queue</>}
        sub={tx("Today the sea manifest reaches customs 36 hours after the ship arrives. These files reach you days before. Review them, ask early, and the reviewed ones are prioritised in MicroClear.", "اليوم يصل البيان البحري إلى الجمارك بعد 36 ساعة من وصول السفينة. هذه الملفات تصلك قبل ذلك بأيام. راجعها واسأل مبكراً، وتحصل المراجَعة على أولوية في المايكروكلير.")} />
      <div className="mb-4">
        <Tabs value={tab} onChange={setTab} items={[
          { value: "todo", label: tx("To review", "للمراجعة"), count: groups.todo.length },
          { value: "problems", label: tx("With problems", "بها مشكلات"), count: groups.problems.length },
          { value: "reviewed", label: tx("Reviewed", "رُوجعت"), count: groups.reviewed.length },
          { value: "arrived", label: tx("Declared or released", "مقدّمة أو مُفرج عنها"), count: groups.arrived.length },
        ]} />
      </div>
      <Card>{rows.length ? <div className="divide-y divide-line">{rows.map((s) => <PackRow key={s.id} s={s} st={me.st} />)}</div> : <Empty icon="filings" title={tx("Nothing here", "لا شيء هنا")} />}</Card>
    </>
  );
}
