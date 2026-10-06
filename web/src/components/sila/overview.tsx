"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight, CircleCheck, FileUp } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC, POSTS } from "@/lib/sila/catalog";
import { DAY, isActionable, isClosed, isOpen, isOverdue, partiesOf, cmpDate } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx } from "../ui";
import { MODE_ICON, PartiesLine, rel, StageBadge, useNow, useTx } from "./bits";
import { planFor, type Words } from "./next-step";
import { SubmitModal } from "./submit";

/** Where a file opens for this workspace. */
export const fileLink = (me: Me, id: string) => (me.ws === "broker" ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);

/** A line that names a shipment by its number: the number shows as the link to the shipment that the line is. */
function withRef(text: string, id: string) {
  const i = text.indexOf(id);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<span className="ltr text-sea-600 underline decoration-sea-300 underline-offset-2">{id}</span>{text.slice(i + id.length)}</>;
}

/** The company papers its own shipments wait for (the import licence, the registration, the signatory), each once. */
export const papersOwed = (me: Me, files: Shipment[]) => me.ws !== "trade" ? [] : [...new Set(files.filter((s) => s.importer === me.org.id)
  .flatMap((s) => s.checklist.filter((i) => i.fromPapers && i.owner === me.org.id && isOpen(i)).map((i) => i.type)))]
  .map((type) => ({ type, files: files.filter((s) => s.importer === me.org.id && s.checklist.some((i) => i.type === type && i.fromPapers && isOpen(i))) }));

/** The files this organisation is on and that are still moving. */
export const liveFiles = (me: Me) => me.st.shipments.filter((s) => partiesOf(s).includes(me.org.id) && !isClosed(s));

/**
 * What needs this person now, across every file: the next step of each file where it is theirs to take, one line
 * each, with the button. Everything else stays out of the way.
 */
/** The files whose next step is this person's to take: the same list the overview shows and the menu counts. */
export const needsYou = (me: Me, files: Shipment[], now: number, w: Words) =>
  // (a company paper a shipment waits for is one line for the company: papersOwed)
  files.map((s) => ({ s, p: planFor(s, me, now, w) })).filter(({ p }) => (p.tone === "do" && !(p.primary?.kind === "link" && p.primary.href.startsWith("/trade/papers/"))) || (p.tone === "fix" && p.primary?.kind === "submit"))
    .sort((a, b) => cmpDate(a.s.eta, b.s.eta));

export function NeedsYou({ me, files, lead, extra }: { me: Me; files: Shipment[]; lead?: React.ReactNode[]; extra?: React.ReactNode[] }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [sel, setSel] = useState<{ s: Shipment; key: string } | null>(null);
  const rows = needsYou(me, files, now, { L, lang, tx });
  const n = rows.length + (lead?.length ?? 0) + (extra?.length ?? 0);
  return (
    <Card>
      <CardHeader title={tx("Needs you", "بانتظارك")} count={n || undefined} />
      {n === 0 ? (
        <div className="flex items-center gap-3 px-5 py-5 text-[13.5px] text-muted"><CircleCheck className="size-5 shrink-0 text-ok" />{tx("Nothing needs you right now. It shows here the moment something does.", "لا شيء بانتظارك الآن، وسيظهر هنا فور حدوثه.")}</div>
      ) : (
        <ul className="divide-y divide-line">
          {lead}
          {rows.map(({ s, p }) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <Link href={fileLink(me, s.id)} className="group min-w-0 flex-1 basis-60">
                <span className="block text-[14px] font-semibold text-fg group-hover:underline">{withRef(p.title, s.id)}</span>
                {/* a line that names its shipment says what it carries and from whom instead */}
                {p.title.includes(s.id)
                  ? <span className="mt-0.5 block truncate text-[12.5px] text-muted">{L(s.goods)} {tx("from", "من")} {L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}</span>
                  : <span className="mt-0.5 block truncate text-[12.5px] text-muted">{L(s.goods)} · <span className="ltr font-mono text-[12px] text-sea-600 underline decoration-sea-300 underline-offset-2">{s.id}</span></span>}
              </Link>
              {p.primary?.kind === "submit"
                ? <button onClick={() => setSel({ s, key: (p.primary as { key: string }).key })} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{p.primary.label}</button>
                // the broker is chosen on the shipment itself
                : p.primary?.kind === "broker" ? <Link href={`${fileLink(me, s.id)}#broker`} className={cx(btn.primary, "px-3 py-1.5")}>{p.primary.label}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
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
  const transport = s.checklist.find((i) => i.type === "BL" || i.type === "AWB" || i.type === "CMR");
  const shipped = transport ? !!transport.doc : !!s.etd && new Date(s.etd).getTime() <= now;
  if (s.eta && new Date(s.eta).getTime() <= now) return tx("Arrived", "وصلت");
  if (shipped) return s.mode === "sea" ? tx("At sea", "في البحر") : s.mode === "air" ? tx("In the air", "في الجو") : tx("On the road", "على الطريق");
  if (!s.etd) return tx("Not booked yet", "لم تُحجز بعد");
  return new Date(s.etd).getTime() < now ? tx("Due to have shipped", "كان يُفترض أن تُشحن") : tx(`Ships ${fmtDate(s.etd, "en")}`, `تُشحن ${fmtDate(s.etd, "ar")}`);
}

/** Every live file by arrival date: where the goods are, and who the file is waiting on. */
export function Arriving({ me, files, title }: { me: Me; files: Shipment[]; title?: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const sorted = [...files].sort((a, b) => cmpDate(a.eta, b.eta));
  return (
    <Card>
      <CardHeader title={title ?? tx("Arriving", "الوصول")} count={sorted.length || undefined} />
      {sorted.length === 0 ? <p className="px-5 py-5 text-[13.5px] text-muted">{tx("Nothing on the way.", "لا شحنات في الطريق.")}</p> : (
        <ul className="@container divide-y divide-line">
          {sorted.map((s) => {
            const Icon = MODE_ICON[s.mode];
            const p = planFor(s, me, now, { L, lang, tx });
            return (
              <li key={s.id}>
                <Link href={fileLink(me, s.id)} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 hover:bg-surface-2">
                  <span className="w-14 shrink-0 text-center">
                    <span className="block text-[17px] font-semibold leading-none tabular-nums text-fg">{s.eta ? new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-GB", { day: "numeric", timeZone: "Asia/Kuwait" }).format(new Date(s.eta)) : "—"}</span>
                    <span className="mt-1 block text-[12px] text-muted">{s.eta ? new Intl.DateTimeFormat(lang === "ar" ? "ar-KW" : "en-GB", { month: "short", timeZone: "Asia/Kuwait" }).format(new Date(s.eta)) : tx("no date", "بلا موعد")}</span>
                  </span>
                  <span className="min-w-0 flex-1 basis-0">
                    <span className="block truncate text-[14px] font-semibold text-fg">{L(s.goods)}</span>
                    <PartiesLine s={s} st={me.st} self={me.org.id} className="mt-0.5" />
                    <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12.5px] text-muted"><Icon className="size-3.5 shrink-0 text-faint rtl:-scale-x-100" /><span className="truncate">{whereNow(s, now, tx)} · {L(POSTS[s.post].name)}</span></span>
                    <span className={cx("mt-0.5 line-clamp-2 text-[12.5px]", p.tone === "do" || p.tone === "fix" ? "font-medium text-fg" : "text-muted")}>{withRef(p.title, s.id)}</span>
                  </span>
                  {/* a narrow list (a phone, the desk's side column) puts the stage under the text, so the names keep their room */}
                  <span className="flex shrink-0 items-center gap-2 @max-md:basis-full @max-md:ps-[4.5rem] @md:flex-col @md:items-end @md:gap-1.5"><StageBadge s={s} /><span className="text-[12px] text-faint">{rel(s.eta, lang)}</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

/**
 * Documents due in the next two weeks across every file, from anyone: the deadlines to keep an eye on, one line per file
 * and party, so a supplier owing four documents is one line, not four.
 */
export function DueSoon({ me, files }: { me: Me; files: Shipment[] }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const rows: { s: Shipment; i: ChecklistItem }[] = files.flatMap((s) => s.checklist.filter((i) => isActionable(i, s, now) && !!i.dueAt && new Date(i.dueAt).getTime() - now < 14 * DAY).map((i) => ({ s, i })))
    .sort((a, b) => cmpDate(a.i.dueAt, b.i.dueAt));
  const groups: { s: Shipment; owner: string; items: ChecklistItem[] }[] = [];
  for (const { s, i } of rows) {
    const g = groups.find((x) => x.s.id === s.id && x.owner === i.owner);
    if (g) g.items.push(i); else groups.push({ s, owner: i.owner, items: [i] });
  }
  const names = (items: ChecklistItem[]) => items.map((i, n) => { const x = L(items.length > 1 && !i.question ? DOC[i.type].short : i.label); return lang === "en" && n > 0 ? `${x.charAt(0).toLowerCase()}${x.slice(1)}` : x; }).join(lang === "ar" ? "، " : ", ");
  return (
    <Card>
      <CardHeader title={tx("Due in the next two weeks", "المستحق خلال أسبوعين")} count={rows.length || undefined} />
      {rows.length === 0 ? <p className="px-5 py-5 text-[13.5px] text-muted">{tx("Nothing due in the next two weeks.", "لا شيء مستحق خلال الأسبوعين القادمين.")}</p> : (
        <ul className="divide-y divide-line">
          {groups.slice(0, 8).map(({ s, owner, items }) => {
            const late = items.some((i) => isOverdue(i, now));
            return (
              <li key={s.id + owner}>
                <Link href={`${fileLink(me, s.id)}#documents`} className="block px-5 py-3 hover:bg-surface-2">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-[13px] font-medium text-fg">{owner === me.org.id ? tx("You", "أنت") : L(me.st.orgs[owner]?.short ?? { en: "", ar: "" })}<span className="font-normal text-muted"> · {L(s.goods)}</span></span>
                    <span className={cx("shrink-0 text-[12px]", late ? "font-medium text-warn" : "text-faint")}>{late ? tx("overdue", "متأخر") : rel(items[0].dueAt, lang)}</span>
                  </span>
                  <span className="mt-0.5 block text-[12.5px] text-muted">{names(items)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
