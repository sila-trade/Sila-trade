"use client";
import { BellRing, Eye, FileUp, MessagesSquare, Wrench } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { availableFrom, isDueSoon, isLater, isOpen } from "@/lib/sila/engine";
import { SHEET } from "@/lib/sila/guide";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, Modal } from "../ui";
import { ItemBadge, OrgLine, rel, useNow, useTx } from "./bits";

/**
 * Everything about one document on this file, in plain words: what it is, what it must show, who provides it, where
 * it comes from and when, with the one action that moves it on (submit it, remind or message whoever owes it, or
 * open what was sent).
 */
export function RequirementSheet({ s, me, itemKey, onClose, onSubmit, onRemind, onMessage, onView }: {
  s: Shipment; me: Me; itemKey: string | null; onClose: () => void;
  onSubmit: (key: string) => void; onRemind: (owner: string, keys: string[]) => void; onMessage: (org: string) => void; onView: (doc: string) => void;
}) {
  const { L } = useT();
  const tx = useTx();
  const now = useNow();
  const it = itemKey ? s.checklist.find((i) => i.key === itemKey) : undefined;
  if (!it) return null;
  const g = SHEET[it.type];
  const rule = me.st.rules.find((r) => r.id === it.rule);
  const mine = it.owner === me.org.id;
  const owner = me.st.orgs[it.owner];
  const later = isLater(it, s, now);
  const open = isOpen(it);
  const from = availableFrom(it, s);
  const canChase = !mine && open && !later && (me.ws === "broker" || me.org.id === s.importer);
  const section = (title: string, body: React.ReactNode) => (
    <div><h3 className="text-[12.5px] font-semibold text-fg">{title}</h3><div className="mt-1 text-[13.5px] leading-relaxed text-muted">{body}</div></div>
  );
  return (
    <Modal open onClose={onClose} title={L(DOC[it.type].name)}
      footer={<>
        {it.doc && <button onClick={() => { onClose(); onView(it.doc!); }} className={btn.secondary}><Eye className="size-4" />{tx("Open what was sent", "افتح ما أُرسل")}</button>}
        {canChase && owner?.member && <button onClick={() => { onClose(); onMessage(it.owner); }} className={btn.secondary}><MessagesSquare className="size-4" />{tx(`Message ${L(owner.short)}`, `راسل ${L(owner.short)}`)}</button>}
        {canChase && isDueSoon(it, now) && <button onClick={() => { onRemind(it.owner, [it.key]); onClose(); }} className={btn.primary}><BellRing className="size-4" />{tx("Remind", "ذكّر")}</button>}
        {mine && open && <button onClick={() => { onClose(); onSubmit(it.key); }} className={later ? btn.secondary : btn.primary}>{it.state === "needs_correction" ? <><Wrench className="size-4" />{tx("Send a correction", "أرسل التصحيح")}</> : <><FileUp className="size-4" />{it.type === "DO" && me.org.id === s.agent ? tx("Issue the delivery order", "أصدر إذن التسليم") : tx("Submit", "قدّم")}</>}</button>}
      </>}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-surface-2 px-3.5 py-3 text-[13px]">
          <ItemBadge it={it} />
          <span className="inline-flex items-center gap-1.5">{mine ? <span className="font-medium text-fg">{tx("From you", "منك")}</span> : <><span className="text-muted">{tx("From", "من")}</span><OrgLine org={owner} className="font-medium text-fg" /></>}</span>
          <span className="text-muted">
            {!open && it.doc ? tx(`Sent ${fmtDate(me.st.docs[it.doc]?.at ?? "", "en")}`, `أُرسل ${fmtDate(me.st.docs[it.doc]?.at ?? "", "ar")}`)
              : later && from ? tx(`Can be sent from ${fmtDate(from, "en")}`, `يمكن إرساله من ${fmtDate(from, "ar")}`)
                : tx(`Due ${fmtDate(it.dueAt, "en")} (${rel(it.dueAt, "en")})`, `الموعد ${fmtDate(it.dueAt, "ar")} (${rel(it.dueAt, "ar")})`)}
          </span>
        </div>
        {it.state === "needs_correction" && it.reason && (
          <div className="flex items-start gap-2 rounded-xl bg-bad-soft px-3.5 py-3 text-[13px] text-bad"><Wrench className="mt-0.5 size-4 shrink-0" /><span>{L(it.reason)}</span></div>
        )}
        {g ? (
          <>
            {section(tx("What it is", "ما هو"), L(g.what))}
            {g.shows && section(tx("It must show", "يجب أن يتضمن"), (
              <ul className="space-y-1">{g.shows.map((x) => <li key={x.en} className="flex gap-2"><span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-faint" />{L(x)}</li>)}</ul>
            ))}
            {section(tx("Who provides it", "من يقدّمه"), L(g.who))}
            {g.where && section(tx("Where", "أين"), L(g.where))}
            {section(tx("When", "متى"), L(g.when))}
            {g.tip && <p className="rounded-xl border border-line px-3.5 py-3 text-[13px] leading-relaxed text-muted">{L(g.tip)}</p>}
          </>
        ) : rule ? section(tx("What it needs", "ما يلزم"), L(rule.note)) : null}
        {rule && <p className="text-[12px] text-faint">{tx("Required by", "مطلوب بموجب")}: {L(rule.source)}</p>}
      </div>
    </Modal>
  );
}

/** A document name as a button that opens its sheet. */
export function SheetLink({ label, onClick, className }: { label: string; onClick: () => void; className?: string }) {
  return <button onClick={onClick} className={cx("text-start underline decoration-line-strong decoration-1 underline-offset-[3px] hover:decoration-fg", className)}>{label}</button>;
}
