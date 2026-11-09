"use client";
import { useT } from "@/components/i18n-provider";
import { useSay, useTx } from "@/components/sila/bits";
import { Card, CardHeader, cx, field, label, PageHeader } from "@/components/ui";
import { agencyWhen, backstopDays } from "@/lib/sila/agency";
import { useMe } from "@/lib/sila/me";
import { PERIODS } from "@/lib/sila/periods";
import { setBackstop } from "@/lib/sila/store";
import { canSetBackstop } from "@/lib/sila/policy";
import { agenciesAct } from "@/lib/sila/env";
import { backstopDefaultWords, backstopSetWords } from "@/lib/sila/agency-words";

/**
 * The desk's own way of working, for its head: how many days before arrival it gets a file at the latest, where the
 * goods haven't shipped and their documents aren't all in and checked yet (agency.ts agencyDue).
 */
export default function DeskSettings() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx(), say = useSay();
  if (!me) return null;
  const head = <Card className="p-8 text-center text-muted">{tx("For the head of the desk.", "لرئيس المكتب.")}</Card>;
  if (!me.admin) return head;
  // (agencies only view on Sila: nothing to set, the timing stands as the law and Sila give it)
  if (!agenciesAct()) return <PageHeader title={tx("Desk settings", "إعدادات المكتب")} sub={L(agencyWhen(me.org))} />;
  if (!canSetBackstop(me.st, me.actor)) return head;
  const set = me.org.backstop?.days;
  return (
    <>
      <PageHeader title={tx("Desk settings", "إعدادات المكتب")} sub={L(agencyWhen(me.org))} />
      <Card className="max-w-2xl">
        <CardHeader title={tx("When files reach the desk", "موعد تسلّم الملفات")} />
        <div className="px-5 py-4 text-[13px]">
          <label className={label} htmlFor="backstop">{tx("Days before arrival, at the latest", "عدد الأيام قبل الوصول، كحد أقصى")}</label>
          <input id="backstop" type="number" min={1} max={30} value={set ?? ""} placeholder={String(PERIODS.agencyBackstopDays)}
            onChange={(e) => setBackstop(me.actor, Math.max(0, Math.min(30, Math.round(Number(e.target.value) || 0))))} className={cx(field, "mt-1 w-32")} />
          <p className="mt-2 text-[12.5px] text-muted">{set
            ? say(backstopSetWords(backstopDays(me.org), PERIODS.agencyBackstopDays))
            : say(backstopDefaultWords(PERIODS.agencyBackstopDays))}</p>
        </div>
      </Card>
    </>
  );
}
