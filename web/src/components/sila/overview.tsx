"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight, CircleCheck, FileUp } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC, POSTS } from "@/lib/sila/catalog";
import { DAY, isActionable, isOverdue, partiesOf, stage } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx } from "../ui";
import { MODE_ICON, rel, StageBadge, useNow, useTx } from "./bits";
import { planFor } from "./next-step";
import { SubmitModal } from "./submit";

/** Where a file opens for this workspace. */
export const fileLink = (me: Me, id: string) => (me.ws === "broker" ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);

/** The files this organisation is on and that are still moving. */
export const liveFiles = (me: Me) => me.st.shipments.filter((s) => partiesOf(s).includes(me.org.id) && stage(s) !== "released");

/**
 * What needs this person now, across every file: the next step of each file where it is theirs to take, one line
 * each, with the button. Everything else stays out of the way.
 */
export function NeedsYou({ me, files, extra }: { me: Me; files: Shipment[]; extra?: React.ReactNode[] }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [sel, setSel] = useState<{ s: Shipment; key: string } | null>(null);
  const rows = files.map((s) => ({ s, p: planFor(s, me, now, { L, lang, tx }) })).filter(({ p }) => p.tone === "do" || (p.tone === "fix" && p.primary?.kind === "submit"))
    .sort((a, b) => a.s.eta.localeCompare(b.s.eta));
  const n = rows.length + (extra?.length ?? 0);
  return (
    <Card>
      <CardHeader title={tx("Needs you", "بانتظارك")} count={n || undefined} sub={n ? tx("The next step on each file where it's yours to take.", "الخطوة التالية في كل ملف حين تكون عليك.") : undefined} />
      {n === 0 ? (
        <div className="flex items-center gap-3 px-5 py-5 text-[13.5px] text-muted"><CircleCheck className="size-5 shrink-0 text-ok" />{tx("Nothing needs you right now. It shows here the moment something does.", "لا شيء بانتظارك الآن، وسيظهر هنا فور حدوثه.")}</div>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map(({ s, p }) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <Link href={fileLink(me, s.id)} className="group min-w-0 flex-1 basis-60">
                <span className="block text-[14px] font-semibold text-fg group-hover:underline">{p.title}</span>
                <span className="mt-0.5 block truncate text-[12.5px] text-muted">{L(s.goods)} · <span className="ltr font-mono text-[11.5px]">{s.id}</span></span>
              </Link>
              {p.primary?.kind === "submit"
                ? <button onClick={() => setSel({ s, key: (p.primary as { key: string }).key })} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{p.primary.label}</button>
                : <Link href={fileLink(me, s.id)} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Open", "افتح")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>}
            </li>
          ))}
          {extra}
        </ul>
      )}
      {sel && <SubmitModal key={sel.s.id + sel.key} s={sel.s} itemKey={sel.key} me={me} onClose={() => setSel(null)} />}
    </Card>
  );
}

/** Where the goods are: the journey step a file is at, in a word or two. */
function whereNow(s: Shipment, now: number, tx: (en: string, ar: string) => string) {
  const d = s.declaration;
  if (d.state === "audited") return tx("Audited", "دُقّق");
  if (d.state === "filed") return tx("Declared", "قُدّم البيان");
  const transport = s.checklist.find((i) => i.type === "BL" || i.type === "AWB" || i.type === "CMR");
  const shipped = transport ? !!transport.doc : new Date(s.etd).getTime() <= now;
  if (new Date(s.eta).getTime() <= now) return tx("Arrived", "وصلت");
  if (shipped) return s.mode === "sea" ? tx("At sea", "في البحر") : s.mode === "air" ? tx("In the air", "في الجو") : tx("On the road", "على الطريق");
  return new Date(s.etd).getTime() < now ? tx("Due to have shipped", "كان يُفترض أن تُشحن") : tx(`Ships ${fmtDate(s.etd, "en")}`, `تُشحن ${fmtDate(s.etd, "ar")}`);
}

/** Every live file by arrival date: where the goods are, and who the file is waiting on. */
export function Arriving({ me, files, title, by = "eta" }: { me: Me; files: Shipment[]; title?: string; by?: "etd" | "eta" }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const sorted = [...files].sort((a, b) => a[by].localeCompare(b[by]));
  return (
    <Card>
      <CardHeader title={title ?? tx("Arriving", "الوصول")} count={sorted.length || undefined} sub={by === "etd" ? tx("By ship date. Tap one for its steps and documents.", "حسب موعد الشحن. اضغط على أي منها لترى خطواتها ومستنداتها.") : tx("By arrival date. Tap one for its steps and documents.", "حسب موعد الوصول. اضغط على أي منها لترى خطواتها ومستنداتها.")} />
      {sorted.length === 0 ? <p className="px-5 py-5 text-[13.5px] text-muted">{tx("Nothing on the way.", "لا شحنات في الطريق.")}</p> : (
        <ul className="divide-y divide-line">
          {sorted.map((s) => {
            const Icon = MODE_ICON[s.mode];
            const p = planFor(s, me, now, { L, lang, tx });
            return (
              <li key={s.id}>
                <Link href={fileLink(me, s.id)} className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-2">
                  <span className="w-14 shrink-0 text-center">
                    <span className="block text-[17px] font-semibold leading-none tabular-nums text-fg">{new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB", { day: "numeric", timeZone: "Asia/Kuwait" }).format(new Date(s[by]))}</span>
                    <span className="mt-1 block text-[11.5px] text-muted">{new Intl.DateTimeFormat(lang === "ar" ? "ar-KW" : "en-GB", { month: "short", timeZone: "Asia/Kuwait" }).format(new Date(s[by]))}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-fg">{L(s.goods)}</span>
                    <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12.5px] text-muted"><Icon className="size-3.5 shrink-0 text-faint rtl:-scale-x-100" /><span className="truncate">{whereNow(s, now, tx)} · {L(POSTS[s.post].name)}</span></span>
                    <span className={cx("mt-0.5 block truncate text-[12.5px]", p.tone === "do" || p.tone === "fix" ? "font-medium text-fg" : "text-muted")}>{p.title}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5"><StageBadge s={s} /><span className="text-[11.5px] text-faint">{rel(s[by], lang)}</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/** Documents due in the next two weeks across every file, from anyone: the deadlines to keep an eye on. */
export function DueSoon({ me, files }: { me: Me; files: Shipment[] }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  // the importer and its broker follow every document; the others, the ones they owe
  const follows = (s: Shipment, i: ChecklistItem) => me.ws === "broker" || me.org.id === s.importer || i.owner === me.org.id;
  const rows: { s: Shipment; i: ChecklistItem }[] = files.flatMap((s) => s.checklist.filter((i) => follows(s, i) && isActionable(i, s, now) && new Date(i.dueAt).getTime() - now < 14 * DAY).map((i) => ({ s, i })))
    .sort((a, b) => a.i.dueAt.localeCompare(b.i.dueAt));
  return (
    <Card>
      <CardHeader title={tx("Due in the next two weeks", "المستحق خلال أسبوعين")} count={rows.length || undefined} />
      {rows.length === 0 ? <p className="px-5 py-5 text-[13.5px] text-muted">{tx("Nothing due in the next two weeks.", "لا شيء مستحق خلال الأسبوعين القادمين.")}</p> : (
        <ul className="divide-y divide-line">
          {rows.slice(0, 10).map(({ s, i }) => {
            const late = isOverdue(i, now);
            return (
              <li key={s.id + i.key}>
                <Link href={`${fileLink(me, s.id)}#documents`} className="block px-5 py-3 hover:bg-surface-2">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-[13px] font-medium text-fg">{L(DOC[i.type].name)}</span>
                    <span className={cx("shrink-0 text-[12px]", late ? "font-medium text-warn" : "text-faint")}>{late ? tx("overdue", "متأخر") : rel(i.dueAt, lang)}</span>
                  </span>
                  <span className="mt-0.5 block truncate text-[12px] text-muted">{i.owner === me.org.id ? tx("You", "أنت") : L(me.st.orgs[i.owner]?.short ?? { en: "", ar: "" })} · {L(s.goods)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
