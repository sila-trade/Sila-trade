"use client";
import { useState } from "react";
import { BellRing, Eye, FileUp, MessagesSquare, Wrench } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { DOC } from "@/lib/sila/catalog";
import { availableFrom, isDueSoon, isLater, isOpen } from "@/lib/sila/engine";
import { AGENCY, isApproval } from "@/lib/sila/process";
import { trackApproval } from "@/lib/sila/store";
import { sheetFor } from "@/lib/sila/guide";
import type { Me } from "@/lib/sila/me";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, field, label, Modal } from "../ui";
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
  const g = sheetFor(it.type, s.mode);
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
        {mine && open && <button onClick={() => { onClose(); onSubmit(it.key); }} className={later ? btn.secondary : btn.primary}>{it.state === "needs_correction" ? <><Wrench className="size-4" />{tx("Send a correction", "أرسل التصحيح")}</> : <><FileUp className="size-4" />{tx("Submit", "قدّم")}</>}</button>}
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
        {isApproval(it.type) && open && <Progress s={s} me={me} itemKey={it.key} mine={mine} />}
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

/** Where an approval stands while the agency processes it: applied (with its reference), then an inspection date. */
function Progress({ s, me, itemKey, mine }: { s: Shipment; me: Me; itemKey: string; mine: boolean }) {
  const { L } = useT();
  const tx = useTx();
  const it = s.checklist.find((i) => i.key === itemKey)!;
  const [ref, setRef] = useState("");
  const [on, setOn] = useState("");
  const p = it.progress;
  const agency = AGENCY[it.type] ? L(AGENCY[it.type]!) : tx("the agency", "الجهة");
  return (
    <div className="rounded-xl border border-line px-3.5 py-3 text-[13px]">
      <h3 className="text-[12.5px] font-semibold text-fg">{tx("The application", "الطلب")}</h3>
      {p ? (
        <div className="mt-1 space-y-2 text-muted">
          <p>{tx(`Applied to ${agency} on ${fmtDate(p.appliedAt, "en")}${p.ref ? `, reference ${p.ref}` : ""}.`, `قُدّم إلى ${agency} في ${fmtDate(p.appliedAt, "ar")}${p.ref ? `، المرجع ${p.ref}` : ""}.`)}{p.inspectionOn ? tx(` Inspection or sample on ${fmtDate(p.inspectionOn, "en")}.`, ` المعاينة أو العينة في ${fmtDate(p.inspectionOn, "ar")}.`) : ""}</p>
          {mine && !p.inspectionOn && (
            <div className="flex flex-wrap items-end gap-2">
              <div><label className={label}>{tx("Inspection or sample on, if booked", "موعد المعاينة أو العينة، إن حُدد")}</label><input type="date" value={on} onChange={(e) => setOn(e.target.value)} aria-label={tx("Inspection or sample date", "موعد المعاينة أو العينة")} className={field} /></div>
              <button disabled={!on} onClick={() => trackApproval(me.actor, s.id, it.key, { inspectionOn: new Date(`${on}T09:00:00+03:00`).toISOString() })} className={btn.secondary}>{tx("Save", "احفظ")}</button>
            </div>
          )}
          <p>{mine ? tx("When it's approved, submit the certificate.", "عند الموافقة قدّم الشهادة.") : tx(`${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} submits the certificate once it's approved.`, `تقدّم ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} الشهادة بعد الموافقة.`)}</p>
        </div>
      ) : mine ? (
        <div className="mt-1 space-y-2">
          <p className="text-muted">{tx(`Applied to ${agency} already? Note it, so everyone on the file can see where it stands.`, `قدّمت الطلب إلى ${agency}؟ سجّله ليرى كل أطراف الملف أين وصل.`)}</p>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1"><label className={label}>{tx("Application reference", "مرجع الطلب")}</label><input value={ref} onChange={(e) => setRef(e.target.value)} aria-label={tx("Application reference", "مرجع الطلب")} className={cx(field, "ltr")} /></div>
            <button onClick={() => trackApproval(me.actor, s.id, it.key, { ref: ref.trim() })} className={btn.secondary}>{tx("Mark applied", "سجّل التقديم")}</button>
          </div>
        </div>
      ) : <p className="mt-1 text-muted">{tx(`Not applied for yet. ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} applies to ${agency}.`, `لم يُقدَّم بعد. تتقدّم ${L(me.st.orgs[it.owner]?.short ?? { en: "", ar: "" })} إلى ${agency}.`)}</p>}
    </div>
  );
}

/** A document name as a button that opens its sheet. */
export function SheetLink({ label, onClick, className }: { label: string; onClick: () => void; className?: string }) {
  return <button onClick={onClick} className={cx("text-start underline decoration-line-strong decoration-1 underline-offset-[3px] hover:decoration-fg", className)}>{label}</button>;
}
