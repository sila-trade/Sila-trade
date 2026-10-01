"use client";
import { useState } from "react";
import { useTx } from "@/components/sila/bits";
import { isOpenForCustoms, PackRow, postsOf, sharedAt } from "@/components/sila/customs";
import { Card, Empty, PageHeader, TabBar, Tabs } from "@/components/ui";
import { useT } from "@/components/i18n-provider";
import { POSTS } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";

/** Shared files due at the post: the pre-arrival queue of the pilot lane. */
export default function Arrivals() {
  const me = useMe();
  const tx = useTx();
  const { L } = useT();
  const [tab, setTab] = useState<"todo" | "problems" | "reviewed" | "arrived">("todo");
  const [sel, setSel] = useState("all");
  if (!me) return null;
  const covered = postsOf(me);
  const many = covered.length > 1;
  const post = many ? sel : covered[0];
  const all = sharedAt(me.st, post === "all" ? covered : post).sort((a, b) => a.eta.localeCompare(b.eta));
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
      <PageHeader title={many ? tx("The pre-arrival queue", "قائمة ما قبل الوصول") : tx(`Before arrival at ${L(POSTS[covered[0]].name)}`, `قبل الوصول إلى ${L(POSTS[covered[0]].name)}`)}
        sub={tx("By law the sea manifest is due within 36 hours after the ship enters port. Shared files reach you days before arrival. Officers can ask the broker a question inside the file instead of calling. The customs decision stays in MicroClear.", "بحكم القانون يُقدَّم بيان الحمولة خلال 36 ساعة من دخول السفينة الميناء، وتصلك الملفات المشاركة قبل الوصول بأيام. يمكن لموظفي الجمارك أن يسألوا المخلّص داخل الملف بدلاً من الاتصال، ويبقى القرار الجمركي في نظام مايكروكلير.")} />
      {many && (
        <TabBar label={tx("Customs posts", "المنافذ الجمركية")} value={sel} onChange={setSel}
          items={[{ value: "all", label: tx("All posts", "كل المنافذ"), count: sharedAt(me.st, covered).filter(isOpenForCustoms).length },
            ...covered.map((p) => ({ value: p, label: L(POSTS[p].name), count: sharedAt(me.st, p).filter(isOpenForCustoms).length }))]} />
      )}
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
