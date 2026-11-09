"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, FileUp, Wrench } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { btn, cx } from "@/components/ui";
import { ARCHIVED, POSTS } from "@/lib/sila/catalog";
import { isLater, isOpen, isOverdue, leavesFrom, owedNow, stage, cmpDate } from "@/lib/sila/engine";
import type { Me } from "@/lib/sila/me";
import type { ChecklistItem, Mandate, Shipment, Stage } from "@/lib/sila/types";
import { laterText, MODE_ICON, notYet, nowMinute, rel, StageBadge, submitWhy, useNow, useTx, useSay } from "./bits";
import { dueWords, issuedByWords, pastFilesWords } from "@/lib/sila/broker-words";
import { brokerFiles, brokerNextStep } from "@/lib/sila/broker-words";

const TONE = { neutral: "text-muted", warn: "text-warn", bad: "text-bad", ok: "text-ok", mark: "text-mark" } as const;
/** Files that need someone first: problems, then the broker's own documents, then ready, collecting, declared. */
/** A client's past files, declared (Sila's part done) or cancelled: folded away under the open ones. */
const DONE: Stage[] = ARCHIVED;
/** Past: cancelled, or declared and filed (an approved declaration is still the broker's to file in MicroClear). */
const past = (s: Shipment) => DONE.includes(stage(s)) && s.declaration.state !== "approved";
const RANK = { problems: 0, held: 0, ready: 2, collecting: 3, declared: 4, cancelled: 7 } as const;

export type Client = { id: string; files: Shipment[]; open: Shipment[]; urgent: boolean; mandate?: Mandate };

/** Every client of this brokerage: anyone who appointed it, or has a file with it. Those that need the broker first. */
export function clientsOf(me: Me): Client[] {
  const st = me.st;
  const files = brokerFiles(st, me.org.id);
  const owes = (s: Shipment) => owedNow([s], me.org.id, nowMinute()).length > 0;
  const rank = (s: Shipment) => (owes(s) && stage(s) !== "problems" ? 1 : RANK[stage(s)]);
  // an appointment not answered yet is a request, not a client, and so is an importer's invitation it hasn't signed
  const mandates = st.mandates.filter((m) => m.broker === me.org.id && m.state !== "requested" && !(m.state === "pending" && m.invitedBy !== me.org.id));
  const ids = [...new Set([...files.map((s) => s.importer), ...mandates.map((m) => m.importer)])];
  return ids.map((id) => {
    const mine = files.filter((s) => s.importer === id).sort((a, b) => rank(a) - rank(b) || cmpDate(a.eta, b.eta));
    return { id, files: mine, open: mine.filter((s) => !past(s)), urgent: mine.some((s) => rank(s) <= 1), mandate: mandates.find((m) => m.importer === id) };
  }).sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.open.length - a.open.length);
}

/** A client's files: the open ones with what each still needs, and the past ones folded away (open when nothing else is). */
export function ClientFiles({ me, files, onSubmit }: { me: Me; files: Shipment[]; onSubmit: (file: string, key: string) => void }) {
  const tx = useTx(), say = useSay();
  const open = files.filter((s) => !past(s));
  const done = files.filter(past);
  const [showDone, setShowDone] = useState(open.length === 0);
  return (
    <>
      {open.length === 0 && <p className="px-5 py-4 text-[13px] text-muted">{tx("No open files.", "لا ملفات مفتوحة.")}</p>}
      <ul className="divide-y divide-line">
        {open.map((s) => <FileRow key={s.id} me={me} s={s} onSubmit={onSubmit} />)}
      </ul>
      {done.length > 0 && (
        <div className="border-t border-line">
          <button onClick={() => setShowDone(!showDone)} aria-expanded={showDone} className="flex w-full items-center justify-between gap-3 px-5 py-3 text-[12.5px] font-medium text-muted hover:text-fg">
            {say(pastFilesWords(done.length))}<ChevronDown className={cx("size-4 transition", showDone && "rotate-180")} />
          </button>
          {showDone && <ul className="divide-y divide-line border-t border-line">{done.map((s) => <FileRow key={s.id} me={me} s={s} onSubmit={onSubmit} />)}</ul>}
        </div>
      )}
    </>
  );
}

function FileRow({ me, s, onSubmit }: { me: Me; s: Shipment; onSubmit: (file: string, key: string) => void }) {
  const { L, lang } = useT();
  const tx = useTx(), say = useSay();
  const now = useNow();
  const st = me.st;
  const Icon = MODE_ICON[s.mode];
  const items = s.checklist.filter(isOpen);
  const groups = new Map<string, ChecklistItem[]>();
  for (const it of items) groups.set(it.owner, [...(groups.get(it.owner) ?? []), it]);
  const order = [...groups.keys()].sort((a, b) => Number(b === me.org.id) - Number(a === me.org.id));
  const n = brokerNextStep(s, st, me.org.id);
  const href = `/broker/file/?id=${s.id}`;
  return (
    <li className="px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <Link href={href} className="group min-w-0">
          <div className="text-[14px] font-semibold leading-snug text-fg group-hover:underline">{L(s.goods)}</div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
            <span className="ltr font-mono text-[12px]">{s.id}</span><span className="text-faint">·</span>
            <Icon className="size-3.5 text-faint" /><span>{L(leavesFrom(s))} <span className="inline-block text-faint rtl:-scale-x-100">→</span> {L(POSTS[s.post].name)}</span>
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
                <dt className={cx("pt-0.5 font-semibold", mine && groups.get(owner)!.some((it) => !notYet(st, s, it, now)) ? "text-warn" : "text-fg")}>{mine ? tx("From you", "منكم") : <>{tx("From", "من")} {L(st.orgs[owner]?.short ?? { en: owner, ar: owner })}</>}</dt>
                <dd className="min-w-0">
                  <ul className="space-y-1.5">
                    {groups.get(owner)!.map((it) => {
                      const late = isOverdue(it, now), fix = it.state === "needs_correction", wait = notYet(st, s, it, now);
                      return (
                        <li key={it.key} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="min-w-0 text-fg">{L(it.label)}{it.from && st.orgs[it.from] && <span className="text-muted"> · {say(issuedByWords(st.orgs[it.from].short))}</span>}</span>
                          {fix && <span className="inline-flex items-center gap-1 rounded-md bg-bad-soft px-1.5 py-0.5 text-[12px] font-medium text-bad"><Wrench className="size-3" />{tx("To correct", "للتصحيح")}</span>}
                          {(wait || late || it.dueAt) && <span className={cx(late ? "font-medium text-warn" : "text-faint")}>{wait ? laterText(it, s, st, lang, true) : late ? tx("overdue", "متأخر") : say(dueWords({ en: rel(it.dueAt, "en"), ar: rel(it.dueAt, "ar") }))}</span>}
                          {mine && !wait && !submitWhy(st, s, me.actor, it) && <button onClick={() => onSubmit(s.id, it.key)} className={cx(btn.primary, "ms-auto px-2.5 py-1 text-[12px]")}><FileUp className="size-3.5" />{fix ? tx("Send a correction", "أرسلوا التصحيح") : tx("Submit", "تقديم")}</button>}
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
