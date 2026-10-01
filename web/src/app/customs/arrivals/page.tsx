"use client";
import { useState } from "react";
import { useTx } from "@/components/sila/bits";
import { isOpenForCustoms, PackRow, postOf, sharedAt } from "@/components/sila/customs";
import { Card, Empty, PageHeader, Tabs } from "@/components/ui";
import { useMe } from "@/lib/sila/me";

/** Shared files due at the post: the pre-arrival queue of the pilot lane. */
export default function Arrivals() {
  const me = useMe();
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
      <PageHeader title={tx("The pre-arrival queue", "قائمة ما قبل الوصول")}
        sub={tx("By law the sea manifest is due within 36 hours after the ship enters port. Shared files reach you days before arrival. Officers can ask the broker a question inside the file instead of calling. The customs decision stays in MicroClear.", "بحكم القانون يُقدَّم بيان الحمولة خلال 36 ساعة من دخول السفينة الميناء، وتصلك الملفات المشاركة قبل الوصول بأيام. يمكن لموظفي الجمارك أن يسألوا المخلّص داخل الملف بدلاً من الاتصال، ويبقى القرار الجمركي في نظام مايكروكلير.")} />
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
