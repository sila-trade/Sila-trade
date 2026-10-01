"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, FileUp, Wrench } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { MODE_ICON, OrgLine, rel, StageBadge, useNow, useTx } from "@/components/sila/bits";
import { brokerFiles, nextStep } from "@/components/sila/broker";
import { SubmitModal } from "@/components/sila/submit";
import { btn, Card, cx, Empty, PageHeader } from "@/components/ui";
import { POSTS } from "@/lib/sila/catalog";
import { isOpen, isOverdue, stage } from "@/lib/sila/engine";
import { useMe, type Me } from "@/lib/sila/me";
import type { ChecklistItem, Shipment } from "@/lib/sila/types";

const TONE = { neutral: "text-muted", warn: "text-warn", bad: "text-bad", ok: "text-ok", mark: "text-mark" } as const;
/** Files that need someone first: problems, then the broker's own documents, then ready, collecting, declared. */
const RANK = { problems: 0, ready: 2, collecting: 3, declared: 4, released: 5 } as const;

/**
 * The broker's desk, by client: each client's open files, and for each file the documents still needed,
 * grouped by who owes them. The broker's own documents can be submitted from here.
 */
export default function Desk() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [client, setClient] = useState("all");
  const [sel, setSel] = useState<{ id: string; key: string } | null>(null);
  if (!me) return null;
  const st = me.st;
  const files = brokerFiles(st, me.org.id);
  const owes = (s: Shipment) => s.checklist.some((i) => i.owner === me.org.id && isOpen(i));
  const rank = (s: Shipment) => (owes(s) && stage(s) !== "problems" ? 1 : RANK[stage(s)]);
  const live = files.filter((s) => stage(s) !== "released");

  const clients = [...new Set(files.map((s) => s.importer))].map((id) => {
    const mine = files.filter((s) => s.importer === id).sort((a, b) => rank(a) - rank(b) || a.eta.localeCompare(b.eta));
    return { id, files: mine, open: mine.filter((s) => stage(s) !== "released"), urgent: mine.some((s) => rank(s) <= 1) };
  }).sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.open.length - a.open.length || L(st.orgs[a.id].short).localeCompare(L(st.orgs[b.id].short)));
  const shown = client === "all" ? clients : clients.filter((c) => c.id === client);

  const count = (k: ReturnType<typeof stage>) => live.filter((s) => stage(s) === k).length;
  const myItems = live.reduce((n, s) => n + s.checklist.filter((i) => i.owner === me.org.id && isOpen(i)).length, 0);
  const summary: [number, string, string][] = [
    [count("problems"), tx("to fix", "للتصحيح"), "text-bad"],
    [myItems, tx("documents you owe", "مستندات عليك"), "text-warn"],
    [count("ready"), tx("ready to declare", "جاهز للبيان"), "text-ok"],
    [count("collecting"), tx("collecting", "قيد الجمع"), "text-fg"],
    [count("declared"), tx("declared", "مقدّم البيان"), "text-fg"],
  ];
  const selFile = sel ? st.shipments.find((x) => x.id === sel.id) : undefined;

  return (
    <>
      <PageHeader title={tx("Client files", "ملفات العملاء")}
        sub={tx("By client: each open file, and the documents still needed from each party.", "حسب العميل: كل ملف مفتوح، والمستندات التي ما زالت مطلوبة من كل طرف.")} />

      <div className="-mt-1 mb-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px] text-muted">
        {summary.filter(([n]) => n > 0).map(([n, label, tone]) => <span key={label}><span className={cx("font-semibold tabular-nums", tone)}>{n}</span> {label}</span>)}
      </div>

      <div className="sticky top-[61px] z-10 -mx-4 mb-6 border-b border-line bg-bg/92 px-4 backdrop-blur-xl sm:-mx-8 sm:px-8">
        <div role="tablist" aria-label={tx("Clients", "العملاء")} className="scroll-row -mb-px flex gap-1 overflow-x-auto">
          {[{ id: "all", name: tx("All clients", "كل العملاء"), n: live.length }, ...clients.map((c) => ({ id: c.id, name: L(st.orgs[c.id].short), n: c.open.length }))].map((t) => (
            <button key={t.id} role="tab" aria-selected={client === t.id} onClick={() => setClient(t.id)}
              className={cx("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-3 text-[13.5px] font-medium transition",
                client === t.id ? "border-navy-800 text-fg" : "border-transparent text-muted hover:text-fg")}>
              {t.name}<span className="min-w-5 rounded-full bg-surface-2 px-1.5 text-center text-[11.5px] font-semibold tabular-nums text-muted">{t.n}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? <Card><Empty icon="queue" title={tx("No client files yet", "لا ملفات عملاء بعد")} sub={tx("Files appear here when a client appoints you on a shipment.", "تظهر الملفات هنا عندما يعيّنك عميل على شحنة.")} /></Card> : (
        <div className="space-y-6">
          {shown.map((c) => <ClientSection key={c.id} me={me} id={c.id} files={c.files} onSubmit={(id, key) => setSel({ id, key })} />)}
        </div>
      )}

      {sel && selFile && <SubmitModal key={sel.id + sel.key} s={selFile} itemKey={sel.key} me={me} onClose={() => setSel(null)} />}
    </>
  );
}

function ClientSection({ me, id, files, onSubmit }: { me: Me; id: string; files: Shipment[]; onSubmit: (file: string, key: string) => void }) {
  const tx = useTx();
  const [showDone, setShowDone] = useState(false);
  const st = me.st;
  const open = files.filter((s) => stage(s) !== "released");
  const done = files.filter((s) => stage(s) === "released");
  const outstanding = open.reduce((n, s) => n + s.checklist.filter(isOpen).length, 0);
  const mandate = st.mandates.find((m) => m.importer === id && m.broker === me.org.id);
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-[16px] font-semibold"><OrgLine org={st.orgs[id]} /></h2>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {tx(`${open.length} open file${open.length === 1 ? "" : "s"}`, `${open.length} ملفات مفتوحة`)}
            {" · "}{outstanding ? tx(`${outstanding} document${outstanding === 1 ? "" : "s"} still needed`, `${outstanding} مستندات ما زالت مطلوبة`) : tx("nothing outstanding", "لا شيء مطلوب")}
            {mandate && mandate.state !== "active" && <> · <span className="text-warn">{tx("appointment not yet signed", "التفويض لم يوقَّع بعد")}</span></>}
          </p>
        </div>
        <Link href="/broker/clients/" className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text">{tx("Client profile", "ملف العميل")}<ArrowUpRight className="size-3.5 rtl:-scale-x-100" /></Link>
      </div>
      {open.length === 0 && <p className="px-5 py-4 text-[13px] text-muted">{tx("No open files.", "لا ملفات مفتوحة.")}</p>}
      <ul className="divide-y divide-line">
        {open.map((s) => <FileRow key={s.id} me={me} s={s} onSubmit={onSubmit} />)}
      </ul>
      {done.length > 0 && (
        <div className="border-t border-line">
          <button onClick={() => setShowDone(!showDone)} aria-expanded={showDone} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-[12.5px] font-medium text-muted hover:text-fg">
            {tx(`Released · ${done.length}`, `أُفرج عنها · ${done.length}`)}<ChevronDown className={cx("size-4 transition", showDone && "rotate-180")} />
          </button>
          {showDone && <ul className="divide-y divide-line border-t border-line">{done.map((s) => <FileRow key={s.id} me={me} s={s} onSubmit={onSubmit} />)}</ul>}
        </div>
      )}
    </Card>
  );
}

function FileRow({ me, s, onSubmit }: { me: Me; s: Shipment; onSubmit: (file: string, key: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const st = me.st;
  const Icon = MODE_ICON[s.mode];
  const items = s.checklist.filter(isOpen);
  const groups = new Map<string, ChecklistItem[]>();
  for (const it of items) groups.set(it.owner, [...(groups.get(it.owner) ?? []), it]);
  const order = [...groups.keys()].sort((a, b) => Number(b === me.org.id) - Number(a === me.org.id));
  const n = nextStep(s, st, me.org.id);
  const href = `/broker/file/?id=${s.id}`;
  return (
    <li className="px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <Link href={href} className="group min-w-0">
          <div className="text-[14px] font-semibold leading-snug text-fg group-hover:underline">{L(s.goods)}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
            <span className="ltr font-mono text-[11.5px]">{s.id}</span><span className="text-faint">·</span>
            <Icon className="size-3.5 text-faint" /><span>{L(s.origin.place)} <span className="inline-block text-faint rtl:-scale-x-100">→</span> {L(POSTS[s.post].name)}</span>
            <span className="text-faint max-sm:hidden">·</span><span className="max-sm:basis-full">{tx("arrives", "الوصول")} {rel(s.eta, lang)}</span>
          </div>
        </Link>
        <StageBadge s={s} className="shrink-0" />
      </div>

      {order.length > 0 ? (
        <dl className="mt-3 grid gap-x-6 gap-y-2.5 text-[12.5px] sm:grid-cols-[11rem_minmax(0,1fr)]">
          {order.map((owner) => {
            const mine = owner === me.org.id;
            return (
              <div key={owner} className="contents">
                <dt className={cx("pt-0.5 font-semibold", mine ? "text-warn" : "text-fg")}>{mine ? tx("From you", "منك") : <>{tx("From", "من")} {L(st.orgs[owner]?.short ?? { en: owner, ar: owner })}</>}</dt>
                <dd className="min-w-0">
                  <ul className="space-y-1.5">
                    {groups.get(owner)!.map((it) => {
                      const late = isOverdue(it, now), fix = it.state === "needs_correction";
                      return (
                        <li key={it.key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="min-w-0 text-fg">{L(it.label)}</span>
                          {fix && <span className="inline-flex items-center gap-1 rounded-md bg-bad-soft px-1.5 py-0.5 text-[11.5px] font-medium text-bad"><Wrench className="size-3" />{tx("To correct", "للتصحيح")}</span>}
                          <span className={cx(late ? "font-medium text-warn" : "text-faint")}>{late ? tx("overdue", "متأخر") : tx(`due ${rel(it.dueAt, lang)}`, `الموعد ${rel(it.dueAt, lang)}`)}</span>
                          {mine && <button onClick={() => onSubmit(s.id, it.key)} className={cx(btn.primary, "ms-auto px-2.5 py-1 text-[12px]")}><FileUp className="size-3.5" />{fix ? tx("Fix", "تصحيح") : tx("Submit", "تقديم")}</button>}
                          {fix && it.reason && <span className="basis-full text-[12px] text-bad">{L(it.reason)}</span>}
                        </li>
                      );
                    })}
                  </ul>
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <div className={cx("mt-2.5 text-[12.5px] font-medium", TONE[n.tone])}>{L(n.text)}</div>
      )}
    </li>
  );
}
