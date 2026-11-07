"use client";
import Link from "next/link";
import { cloneElement, isValidElement, useState } from "react";
import { ChevronRight, CircleCheck, FileUp } from "lucide-react";
import { dateFormat } from "@/lib/format";
import {  onImporterSide } from "@/lib/sila/policy";
import {  POSTS } from "@/lib/sila/catalog";
import { fileParties,  isDone,  cmpDate } from "@/lib/sila/engine";
import { guaranteeKeeps } from "@/lib/sila/policy";
import type { Me } from "@/lib/sila/me";
import type {  Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, Card, CardHeader, cx } from "../ui";
import { MODE_ICON, PartBadge, PartiesLine, rel, StageBadge, useNow, useSay, useTx } from "./bits";
import { planFor, type Words } from "@/lib/sila/plan";
import { dueAcross, whereNow } from "@/lib/sila/desk-card";
import { SubmitModal } from "./submit";
import { HOME } from "@/lib/sila/home";
import { usePages } from "./pages";

/** Where a file opens for this workspace. */
export const fileLink = (me: Me, id: string) => (me.ws === "broker" ? `/broker/file/?id=${id}` : `/trade/shipment/?id=${id}`);

/** A line that names a shipment by its number: the number shows as the link to the shipment that the line is. */
function withRef(text: string, id: string) {
  const i = text.indexOf(id);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<span className="ltr text-sea-600 underline decoration-sea-300 underline-offset-2">{id}</span>{text.slice(i + id.length)}</>;
}

/** The files this organisation is on that aren't done: until they are cancelled or their goods released (engine.ts isDone). */
// (a company off the importer's side keeps a file too until the goods are released, in case more is asked of it: the
// owner, 1 November; it reads its own part on it, never the clearance: bits.tsx PartBadge)
// (the bank's shipping guarantee still out keeps it, released or not: policy.ts guaranteeKeeps)
export const liveFiles = (me: Me) => me.st.shipments.filter((s) => fileParties(s).includes(me.org.id) && (!isDone(s) || guaranteeKeeps(me.st, s, me.org.id)));

/**
 * What needs this person now, across every file: the next step of each file where it is theirs to take, one line
 * each, with the button. Everything else stays out of the way.
 */
/** The files whose next step is this person's to take: the same list the overview shows and the menu counts. */
export const needsYou = (me: Me, files: Shipment[], now: number, w: Words) =>
  files.map((s) => ({ s, p: planFor(s, me, now, w) })).filter(({ p }) => yours(p)).sort((a, b) => cmpDate(a.s.eta, b.s.eta));
/** a next step that is this person's to take: listed under "Needs you" */
const yours = (p: ReturnType<typeof planFor>) => p.tone === "do" || (p.tone === "fix" && p.primary?.kind === "submit");

export function NeedsYou({ me, files, lead, extra }: { me: Me; files: Shipment[]; lead?: React.ReactNode[]; extra?: React.ReactNode[] }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const [sel, setSel] = useState<{ s: Shipment; key: string } | null>(null);
  const rows = needsYou(me, files, now, { L, lang, tx });
  const n = rows.length + (lead?.length ?? 0) + (extra?.length ?? 0);
  // (the lines a desk puts before and after the files' own, in pages with them)
  const items: ({ node: React.ReactNode } | { r: (typeof rows)[number] })[] = [...(lead ?? []).map((node) => ({ node })), ...rows.map((r) => ({ r })), ...(extra ?? []).map((node) => ({ node }))];
  const { shown, top, pager } = usePages(items, n);
  return (
    <Card>
      <CardHeader title={tx("Needs you", "بانتظاركم")} count={n || undefined} />
      {n === 0 ? (
        <div className="flex items-center gap-3 px-5 py-5 text-[13.5px] text-muted"><CircleCheck className="size-5 shrink-0 text-ok" />{tx("Nothing needs you right now. It shows here the moment something does.", "لا شيء بانتظاركم الآن، وسيظهر هنا فور حدوثه.")}</div>
      ) : (
        <div ref={top}><ul className="divide-y divide-line">
          {shown.map((x) => "node" in x ? (isValidElement(x.node) ? cloneElement(x.node as React.ReactElement<{ "data-row"?: boolean }>, { "data-row": true }) : x.node) : (({ s, p }) => (
            <li key={s.id} data-row className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
              <Link href={fileLink(me, s.id)} className="group min-w-0 flex-1 basis-60">
                <span className="block text-[14px] font-semibold text-fg group-hover:underline">{withRef(p.title, s.id)}</span>
                {/* a line that names its shipment says what it carries and from whom instead */}
                {p.title.includes(s.id)
                  ? <span className="mt-0.5 block truncate text-[12.5px] text-muted">{L(s.goods)} {tx("from", "من")} {L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "" })}</span>
                  // a long name gives way: the file's reference always shows
                  : <span className="mt-0.5 flex min-w-0 text-[12.5px] text-muted"><span className="truncate">{L(s.goods)}</span><span className="shrink-0">&nbsp;· <span className="ltr font-mono text-[12px] text-sea-600 underline decoration-sea-300 underline-offset-2">{s.id}</span></span></span>}
              </Link>
              {p.primary?.kind === "submit"
                ? <button onClick={() => setSel({ s, key: (p.primary as { key: string }).key })} className={cx(btn.primary, "px-3 py-1.5")}><FileUp className="size-4" />{p.primary.label}</button>
                // the broker is chosen on the shipment itself
                : p.primary?.kind === "broker" ? <Link href={`${fileLink(me, s.id)}#broker`} className={cx(btn.primary, "px-3 py-1.5")}>{p.primary.label}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
                // a card on the file's own page (the order to answer): the file, opened at it
                : p.primary?.kind === "link" && p.primary.href.startsWith("#") ? <Link href={`${fileLink(me, s.id)}${p.primary.href}`} className={cx(btn.primary, "px-3 py-1.5")}>{p.primary.label}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>
                : <Link href={fileLink(me, s.id)} className={cx(btn.secondary, "px-3 py-1.5")}>{tx("Open", "افتحوا")}<ChevronRight className="size-4 rtl:-scale-x-100" /></Link>}
            </li>
          ))(x.r))}
        </ul></div>
      )}
      {n > 0 && pager}
      {sel && <SubmitModal key={sel.s.id + sel.key} s={sel.s} itemKey={sel.key} me={me} onClose={() => setSel(null)} />}
    </Card>
  );
}

/** Every live file by arrival date: where the goods are, and who the file is waiting on. */
export function Arriving({ me, files, title }: { me: Me; files: Shipment[]; title?: string }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const now = useNow();
  const sorted = [...files].sort((a, b) => cmpDate(a.eta, b.eta));
  const { shown, top, pager } = usePages(sorted, sorted.length);
  return (
    <Card>
      <CardHeader title={title ?? tx("Arriving", "الوصول")} count={sorted.length || undefined} />
      {sorted.length === 0 ? <p className="px-5 py-5 text-[13.5px] text-muted">{tx("Nothing on the way.", "لا شحنات في الطريق.")}</p> : (
        <div ref={top}><ul className="@container divide-y divide-line">
          {shown.map((s) => {
            const Icon = MODE_ICON[s.mode];
            const p = planFor(s, me, now, { L, lang, tx });
            return (
              <li key={s.id} data-row>
                <Link href={fileLink(me, s.id)} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5 hover:bg-surface-2">
                  <span className="w-14 shrink-0 text-center">
                    <span className="block text-[17px] font-semibold leading-none tabular-nums text-fg">{s.eta ? dateFormat(HOME.locale[lang], { day: "numeric", timeZone: HOME.timeZone }).format(new Date(s.eta)) : "—"}</span>
                    <span className="mt-1 block text-[12px] text-muted">{s.eta ? dateFormat(HOME.locale[lang as "en" | "ar"], { month: "short", timeZone: HOME.timeZone }).format(new Date(s.eta)) : null}</span>
                  </span>
                  <span className="min-w-0 flex-1 basis-0">
                    <span className="block truncate text-[14px] font-semibold text-fg"><bdi>{L(s.goods)}</bdi></span>
                    <PartiesLine s={s} st={me.st} self={me.org.id} className="mt-0.5" />
                    <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12.5px] text-muted"><Icon className="size-3.5 shrink-0 text-faint rtl:-scale-x-100" /><span className="truncate"><span className="ltr font-mono text-[12px]">{s.id}</span> · {say(whereNow(s, now))} · {L(POSTS[s.post].name)}</span></span>
                    {/* a step that is yours is listed under "Needs you" above; here, who else the file waits on */}
                    {!yours(p) && <span className={cx("mt-0.5 line-clamp-2 text-[12.5px]", p.tone === "fix" ? "font-medium text-fg" : "text-muted")}>{withRef(p.title, s.id)}</span>}
                  </span>
                  {/* a narrow list (a phone, the desk's side column) puts the stage under the text, so the names keep their room */}
                  <span className="flex shrink-0 items-center gap-2 @max-md:basis-full @max-md:ps-[4.5rem] @md:flex-col @md:items-end @md:gap-1.5">{onImporterSide(s, me.org.id) ? <StageBadge s={s} /> : <PartBadge s={s} org={me.org.id} />}{s.eta && <span className="text-[12px] text-faint">{rel(s.eta, lang)}</span>}</span>
                </Link>
              </li>
            );
          })}
        </ul></div>
      )}
      {pager}
    </Card>
  );
}

/**
 * Every document still owed with a due date, across every file and from anyone, soonest first (the overdue lead): the
 * deadlines to keep an eye on, one line per file and party, so a supplier owing four documents is one line, not four. A shipping line or agent sees only its own.
 */
export function DueSoon({ me, files, own }: { me: Me; files: Shipment[]; own?: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  // each file's documents owed with a due date, a line per party that owes them, soonest first (desk-card.ts)
  const groups = dueAcross(me.st, files, me.org.id, me.actor, now, own);
  const say = useSay();
  const { shown, top, pager } = usePages(groups, groups.length);
  return (
    <Card>
      {/* one line per file and party, counted as shown */}
      <CardHeader title={tx("Documents due", "المستندات المستحقة")} count={groups.length || undefined} />
      {groups.length === 0 ? <p className="px-5 py-5 text-[13.5px] text-muted">{tx("No documents due.", "لا مستندات مستحقة.")}</p> : (
        <div ref={top}><ul className="divide-y divide-line">
          {shown.map(({ s, data: { owner }, who, names, late, when }) => {
            return (
              <li key={s.id + owner} data-row>
                <Link href={`${fileLink(me, s.id)}#documents`} className="block px-5 py-3 hover:bg-surface-2">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-[13px] font-medium text-fg">{say(who)}<span className="font-normal text-muted"> · {L(s.goods)}</span></span>
                    <span className={cx("shrink-0 text-[12px]", late ? "font-medium text-warn" : "text-faint")}>{say(when)}</span>
                  </span>
                  {/* which file: two of a supplier's files of the same goods read alike without it (W6) */}
                  <span className="mt-0.5 flex min-w-0 gap-1 text-[12.5px] text-muted"><span className="ltr shrink-0 font-mono text-[12px] text-sea-600">{s.id}</span><span className="truncate">· {say(names)}</span></span>
                </Link>
              </li>
            );
          })}
        </ul></div>
      )}
      {pager}
    </Card>
  );
}
