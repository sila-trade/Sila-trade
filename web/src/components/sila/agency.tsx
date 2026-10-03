"use client";
import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, CheckCheck, CircleCheck, CircleDashed, CircleX, Eye, FileText, ShieldBan, TriangleAlert, Warehouse } from "lucide-react";
import { fmtDate } from "@/lib/format";
import { AGENCY, agencyChecks, agencyItems, agencyLines, BOOKING, checkSummary, CLASS, isRefusal, kucasClass, lineRisk, measuresFor, measureText, needsBooking, OUTCOMES, outcomeName, pathName, planMeaning, PLACES, refusals, RISK, sidesFor, suggestPath, type AgencyCheck } from "@/lib/sila/agency";
import { POSTS } from "@/lib/sila/catalog";
import { hasArrived, isOpen, stage } from "@/lib/sila/engine";
import { KYB_STATUS, kybStatus, kybTone } from "@/lib/sila/kyb";
import type { Me } from "@/lib/sila/me";
import { askQuestion, askRelease, markAgencyChecked, planAgency, recordOutcome, recordReleaseDecision } from "@/lib/sila/store";
import { agencyName, lineOf } from "@/lib/sila/tariff";
import type { Bi } from "@/lib/i18n";
import type { AgencyPath, ChecklistItem, Measure, Org, Outcome, Shipment, State } from "@/lib/sila/types";
import { useMe } from "@/lib/sila/me";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, Flag, label, Modal } from "../ui";
import { FromTo, ItemBadge, OrgLine, rel, useTx } from "./bits";

/** Before the declaration: what an agency can still act on ahead of arrival. */
export const isOpenForAgency = (s: Shipment) => ["collecting", "problems", "ready"].includes(stage(s));

/** The agency's own approval on the file (food release, conformity certificate) already issued: nothing left to plan. */
export function releaseOf(s: Shipment, o: Org) {
  const { approvals } = agencyItems(s, o);
  return approvals.length > 0 && approvals.every((i) => !isOpen(i)) ? approvals[0] : undefined;
}

/** Where the agency checks the goods: the arrival post's inspection yard, or the importer's warehouse. */
export const placesFor = (s: Shipment): Bi[] => [
  { en: `Inspection yard, ${POSTS[s.post].name.en}`, ar: `ساحة المعاينة، ${POSTS[s.post].name.ar}` },
  PLACES[1],
];

/** How many of the certificates the agency looks at are in. */
export function certCount(s: Shipment, o: Org) {
  const { certificates } = agencyItems(s, o);
  return { done: certificates.filter((i) => !isOpen(i)).length, total: certificates.length };
}

/** Arabic text with codes in it (batches, certificate numbers): each code kept left to right, in one piece. */
const isolate = (t: string, lang: string) => (lang === "ar" ? t.replace(/[A-Za-z0-9][A-Za-z0-9\-/.]*[A-Za-z0-9]/g, "\u2066$&\u2069") : t);

/** The checks, as a line in a list: problems, things to come, or in order. */
function CheckLine({ s, st, o }: { s: Shipment; st: State; o: Org }) {
  const tx = useTx();
  const c = checkSummary(agencyChecks(st, s, o));
  if (c.fail) return <Badge tone="bad">{tx(`${c.fail} document problem${c.fail === 1 ? "" : "s"}`, `${c.fail} مشكلة في المستندات`)}</Badge>;
  if (c.warn) return <Badge tone="warn">{tx(`${c.warn} to look at`, `${c.warn} للنظر`)}</Badge>;
  if (c.pending) return <span className="text-[12px] text-muted">{tx("Documents to come", "مستندات قادمة")}</span>;
  return <Badge tone="ok">{tx("Documents in order", "المستندات سليمة")}</Badge>;
}

/** A file as a row in the agency's lists: what it is, from whom, its document checks, the plan, and when it lands. */
export function AgencyRow({ s, st }: { s: Shipment; st: State }) {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const side = s.agencies?.[me.org.id];
  const exp = st.orgs[s.exporter];
  const status = kybStatus(exp);
  const open = isOpenForAgency(s);
  const hint = suggestPath(st, s, me.org);
  const released = releaseOf(s, me.org);
  return (
    <Link href={`/agency/file/?id=${s.id}`} className="@container block hover:bg-surface-2">
      {/* the shipment and its two sides; where the agency stands on it (checks, exporter, plan); when it lands */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-y-2.5 px-5 py-3.5 @2xl:grid-cols-[minmax(0,1fr)_12.5rem_5.5rem] @2xl:items-center @2xl:gap-x-5">
        <div className="min-w-0">
          <div className="ltr font-mono text-[12px] text-faint">{s.id}</div>
          <div className="text-[13.5px] font-semibold leading-snug">{L(s.goods)}</div>
          <FromTo s={s} st={st} />
        </div>
        <div className="flex min-w-0 flex-wrap items-start gap-x-6 gap-y-1.5 @2xl:flex-col @2xl:gap-1.5">
        <div className="flex min-w-0 flex-col items-start gap-1">
          <CheckLine s={s} st={st} o={me.org} />
          {status !== "verified" && <Badge tone={kybTone(status)}>{tx("Exporter", "المصدّر")}: {L(KYB_STATUS[status])}</Badge>}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-0.5 text-[12px]">
          {side?.plan ? <span className="font-medium">{L(pathName(me.org.id, side.plan.path)).split(";")[0]}</span> : !released && open && hint ? <span className="text-warn">{tx("To plan", "للتخطيط")}</span> : null}
          {side?.booked && <span className="text-muted">{L(BOOKING[side.booked.kind])} · {fmtDate(side.booked.on, lang)}</span>}
          {side?.release && !side.release.answer && <span className="text-mark">{tx("Warehouse request", "طلب انتظار في المستودع")}</span>}
          {released && <span className="text-ok">{tx("Released", "أُفرج عنها")}</span>}
        </div>
        </div>
        <div className="text-[12.5px] @2xl:text-end"><span className="font-medium">{fmtDate(s.eta, lang)}</span> <span className="text-[12px] text-muted @2xl:block">{rel(s.eta, lang)}</span></div>
      </div>
    </Link>
  );
}

/** One checklist item in the agency's view: what it is, who owes it, where it stands, and the document. */
function ItemLine({ it, me, onView, own }: { it: ChecklistItem; me: Me; onView: (id: string) => void; own?: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const doc = it.doc ? me.st.docs[it.doc] : undefined;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3">
      <div className="min-w-0 flex-1 basis-56">
        <div className="text-[13.5px] font-medium">{L(it.label)}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
          <OrgLine org={me.st.orgs[it.owner]} />
          {doc ? <span>· <span className="ltr font-mono">{doc.number}</span>{doc.issuingBody ? ` · ${L(doc.issuingBody)}` : ""}</span> : <span>· {tx("due", "الموعد")} {fmtDate(it.dueAt, lang)}</span>}
          {it.progress && isOpen(it) && <span className="text-sea-600">· {tx(`applied ${fmtDate(it.progress.appliedAt, "en")}`, `قُدّم ${fmtDate(it.progress.appliedAt, "ar")}`)}{it.progress.ref ? ` · ${it.progress.ref}` : ""}</span>}
        </div>
      </div>
      {own && !isOpen(it) ? <Badge tone="ok">{tx("Issued", "صدر")}</Badge> : <ItemBadge it={it} />}
      {doc && <button onClick={() => onView(doc.id)} className={cx(btn.ghost, "px-2.5 py-1.5 text-[12.5px]")}><Eye className="size-4" />{tx("View", "عرض")}</button>}
    </li>
  );
}

/** The certificates the agency reads, and its own release item. */
export function AgencyItems({ s, me, onView }: { s: Shipment; me: Me; onView: (id: string) => void }) {
  const tx = useTx();
  const { approvals, certificates } = agencyItems(s, me.org);
  return (
    <Card>
      <CardHeader title={tx("Certificates", "الشهادات")} count={certificates.length} />
      {certificates.length ? <ul className="divide-y divide-line">{certificates.map((it) => <ItemLine key={it.key} it={it} me={me} onView={onView} />)}</ul>
        : <p className="px-5 py-4 text-[12.5px] text-muted">{tx("No certificates on the checklist yet.", "لا شهادات في القائمة بعد.")}</p>}
      {approvals.length > 0 && <>
        <div className="border-t border-line px-5 pb-1 pt-3.5 text-[13px] font-semibold">{tx("Your release", "إفراجكم")}</div>
        <ul className="divide-y divide-line">{approvals.map((it) => <ItemLine key={it.key} it={it} me={me} onView={onView} own />)}</ul>
      </>}
    </Card>
  );
}

const MARK = { pass: CircleCheck, fail: CircleX, warn: TriangleAlert, pending: CircleDashed } as const;
const MARK_TONE = { pass: "text-ok", fail: "text-bad", warn: "text-warn", pending: "text-faint" } as const;

/**
 * The documents against the agency's own rules, before the goods land: each problem is a reason to stop them on arrival,
 * and a correction asked for now arrives before the ship. Signed off once nothing is missing or wrong.
 */
export function DocumentCheck({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [sign, setSign] = useState(false);
  const checks = agencyChecks(me.st, s, me.org);
  const sum = checkSummary(checks);
  const side = s.agencies?.[me.org.id];
  const released = releaseOf(s, me.org);
  const before = isOpenForAgency(s) && !released;
  // a correction already asked for: an open question from this agency about the same document
  const asked = (c: AgencyCheck) => s.customs.questions.some((q) => q.org === me.org.id && q.state === "open" && q.type === c.doc);
  const ask = (c: AgencyCheck) => askQuestion(me.actor, s.id, { en: `${c.label.en}: ${c.detail.en}. Please send a corrected one before the goods arrive.`, ar: `${c.label.ar}: ${c.detail.ar}. يرجى إرسال نسخة مصحّحة قبل وصول البضاعة.` }, c.doc);
  return (
    <Card>
      <CardHeader title={tx("Document check", "فحص المستندات")} count={sum.total}
        action={side?.checked ? <Badge tone="ok">{tx("Checked", "رُوجع")}</Badge> : sum.fail ? <Badge tone="bad">{tx(`${sum.fail} problem${sum.fail === 1 ? "" : "s"}`, `${sum.fail} مشكلة`)}</Badge> : sum.warn ? <Badge tone="warn">{tx(`${sum.warn} to look at`, `${sum.warn} للنظر`)}</Badge> : sum.pending ? <Badge tone="neutral">{tx(`${sum.pending} to come`, `${sum.pending} قادمة`)}</Badge> : <Badge tone="ok">{tx("In order", "سليمة")}</Badge>} />
      <ul className="divide-y divide-line">
        {checks.map((c) => {
          const Icon = MARK[c.state];
          return (
            <li key={c.key} className="flex flex-wrap items-start gap-x-3 gap-y-2 px-5 py-3">
              <Icon className={cx("mt-0.5 size-4 shrink-0", MARK_TONE[c.state])} />
              <div className="min-w-0 flex-1 basis-60">
                <div className="text-[13px] font-medium">{L(c.label)}</div>
                <div className={cx("text-[12.5px]", c.state === "fail" ? "text-bad" : c.state === "warn" ? "text-warn" : "text-muted")}>{isolate(L(c.detail), lang)}</div>
                <div className="text-[12px] text-faint">{L(c.rule)}</div>
              </div>
              {(c.state === "fail" || c.state === "warn") && before && c.doc && c.fixed !== false && (asked(c)
                ? <span className="text-[12px] font-medium text-mark">{tx("Correction asked", "طُلب التصحيح")}</span>
                : <button onClick={() => ask(c)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("Ask for a correction", "اطلب التصحيح")}</button>)}
            </li>
          );
        })}
      </ul>
      <div className="border-t border-line px-5 py-4 text-[12.5px]">
        {side?.checked ? <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{tx("Documents checked", "رُوجعت المستندات")} · {L(me.st.people[side.checked.by]?.name ?? { en: "", ar: "" })} · {fmtDate(side.checked.at, lang, true)}</p>
          : before ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <button disabled={sum.fail > 0 || sum.pending > 0} onClick={() => setSign(true)} className={cx(btn.secondary, "w-full sm:w-auto")}><CheckCheck className="size-4" />{tx("Mark documents checked", "علّم المستندات كمراجَعة")}</button>
              {(sum.fail > 0 || sum.pending > 0) && <span className="text-muted">{sum.fail ? tx("Once the problems are corrected", "بعد تصحيح المشكلات") : tx("Once every document is in", "بعد وصول كل المستندات")}</span>}
            </div>
          ) : released ? <ReleasedLine it={released} me={me} /> : <p className="text-muted">{tx("Declared in MicroClear.", "قُدّم البيان في مايكروكلير.")}</p>}
      </div>
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="gov" title={tx(`Documents checked on ${s.id}`, `مراجعة مستندات الملف ${s.id}`)}
        fields={[{ label: tx("File", "الملف"), value: s.id, mono: true }, { label: tx("Goods", "البضائع"), value: L(s.goods) }, { label: tx("Agency", "الجهة"), value: L(me.org.name) }, { label: tx("Meaning", "المعنى"), value: tx("Documents checked before arrival. Not a release.", "رُوجعت المستندات قبل الوصول. ليس إفراجاً.") }]}
        confirmLabel={tx("Sign", "توقيع")} onSigned={() => markAgencyChecked(me.actor, s.id)} />
    </Card>
  );
}

/** The agency's release on the file: its number and when it was issued. */
function ReleasedLine({ it, me }: { it: ChecklistItem; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const doc = it.doc ? me.st.docs[it.doc] : undefined;
  return <p className="rounded-xl bg-ok-soft px-3 py-2 text-ok">{L(it.label)} {tx("issued", "صدر")}{doc && <> · <span className="ltr font-mono">{doc.number}</span> · {fmtDate(doc.date, lang)}</>}</p>;
}

/**
 * The plan for the goods on arrival: Sila suggests one from the risk (food) or the inspection report and the product
 * class (KUCAS goods); the inspector decides it, with the day and place expected, and the importer and broker see it.
 * The appointment itself is made in the agency's own system.
 */
export function PlanCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const side = s.agencies?.[me.org.id];
  const hint = suggestPath(me.st, s, me.org);
  const paths = AGENCY[me.org.id]?.paths ?? [];
  const places = placesFor(s);
  const released = releaseOf(s, me.org);
  const before = isOpenForAgency(s) && !released;
  const [editing, setEditing] = useState(!side?.plan);
  const [path, setPath] = useState<AgencyPath>(side?.plan?.path ?? hint?.path ?? paths[0]);
  const [day, setDay] = useState(() => (side?.booked?.on ?? s.eta).slice(0, 10));
  const [place, setPlace] = useState(() => Math.max(0, places.findIndex((p) => p.en === side?.booked?.place.en)));
  const booking = needsBooking(me.org.id, path);
  const save = () => { planAgency(me.actor, s.id, path, booking ? { on: new Date(`${day}T09:00:00+03:00`).toISOString(), place: places[place] } : undefined); setEditing(false); };
  return (
    <Card>
      <CardHeader title={tx("Plan on arrival", "الخطة عند الوصول")} action={released ? <Badge tone="ok">{tx("Released", "أُفرج عنها")}</Badge> : side?.plan ? <Badge tone="ok">{tx("Planned", "مخطط")}</Badge> : before ? <Badge tone="warn">{tx("To plan", "للتخطيط")}</Badge> : undefined} />
      <div className="space-y-3 px-5 py-4 text-[12.5px]">
        {hint && before && (!side?.plan || editing) && <p className="text-muted"><span className="font-medium text-fg">{tx("Suggested", "المقترح")}: {L(pathName(me.org.id, hint.path))}.</span> {L(hint.why)}.</p>}
        {side?.plan && !editing ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
            <span><span className="font-medium">{L(pathName(me.org.id, side.plan.path))}</span>{side.booked && <> · {tx("expected", "المتوقع")} {fmtDate(side.booked.on, lang)} · {L(side.booked.place)}</>}
              <span className="block text-[12px] text-muted">{L(me.st.people[side.plan.by]?.name ?? { en: "", ar: "" })} · {tx("the importer and broker see it", "يراه المستورد والمخلّص")}</span></span>
            {before && <button onClick={() => setEditing(true)} className={cx(btn.ghost, "px-2.5 py-1.5 text-[12.5px]")}>{tx("Change", "تغيير")}</button>}
          </div>
        ) : before ? (
          <div className="space-y-3">
            <fieldset className="space-y-1.5">
              <legend className={label}>{tx("On arrival", "عند الوصول")}</legend>
              {paths.map((p) => (
                <label key={p} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2", path === p ? "border-sea-400 bg-accent-soft" : "border-line")}>
                  <input type="radio" name="plan" checked={path === p} onChange={() => setPath(p)} className="size-4" />
                  <span className="text-[13px]">{L(pathName(me.org.id, p))}</span>
                </label>
              ))}
            </fieldset>
            {booking && (
              <div className="flex flex-wrap items-end gap-2">
                <div><label htmlFor="ag-day" className={label}>{tx("Expected on", "الموعد المتوقع")}</label><input id="ag-day" type="date" value={day} onChange={(e) => setDay(e.target.value)} className={cx(field, "w-auto py-2")} /></div>
                <div className="min-w-0 flex-1"><label htmlFor="ag-place" className={label}>{tx("Where", "المكان")}</label>
                  <select id="ag-place" value={place} onChange={(e) => setPlace(Number(e.target.value))} className={cx(field, "py-2")}>{places.map((p, i) => <option key={i} value={i}>{L(p)}</option>)}</select></div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <button disabled={booking && !day} onClick={save} className={btn.primary}><CalendarCheck className="size-4" />{tx("Save the plan", "احفظ الخطة")}</button>
              {side?.plan && <button onClick={() => setEditing(false)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>}
            </div>
          </div>
        ) : !released && <p className="text-muted">{tx("Not planned.", "لم يُخطط.")}</p>}
        {released && <ReleasedLine it={released} me={me} />}
      </div>
    </Card>
  );
}

/**
 * The importer's request to let the goods wait for the lab in its own licensed warehouse. The agency decides it in its
 * own system; here it records that decision with its reference, for the importer and the broker to see.
 */
export function ReleaseCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [agreed, setAgreed] = useState<boolean | null>(null);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const r = s.agencies?.[me.org.id]?.release;
  if (!r) return null;
  const ready = agreed !== null && !!ref.trim() && (agreed || !!note.trim());
  return (
    <Card>
      <CardHeader title={tx("Release to the importer's warehouse", "الانتظار في مستودع المستورد")} action={r.answer ? <Badge tone={r.answer.agreed ? "ok" : "bad"}>{r.answer.agreed ? tx("Agreed", "موافق") : tx("Declined", "مرفوض")}</Badge> : <Badge tone="warn">{tx("To decide", "للبت")}</Badge>} />
      <div className="space-y-3 px-5 py-4 text-[12.5px]">
        <div className="flex items-start gap-2.5"><Warehouse className="mt-0.5 size-4 shrink-0 text-sea-600" />
          <div><div className="font-medium">{r.asked.warehouse}</div><div className="text-muted">{tx("Warehouse licence", "ترخيص المستودع")} <span className="ltr font-mono">{r.asked.licence}</span> · {L(me.st.people[r.asked.by]?.name ?? { en: "", ar: "" })}, {L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" })} · {fmtDate(r.asked.at, lang)}</div>
            <div className="mt-1 text-muted">{tx("Undertakes not to sell or move any of the goods until you release them.", "يتعهد بعدم بيع أي من البضاعة أو نقلها حتى تفرجوا عنها.")}</div></div></div>
        {r.answer ? (
          <p className="text-muted">{tx("Decided in your system", "صدر القرار في نظامكم")} · <span className="ltr font-mono">{r.answer.ref}</span> · {L(me.st.people[r.answer.by]?.name ?? { en: "", ar: "" })} · {fmtDate(r.answer.at, lang)}{r.answer.note ? ` · ${r.answer.note}` : ""}</p>
        ) : (
          <div className="space-y-2.5 border-t border-line pt-3">
            <div className="text-[13px] font-medium">{tx("Record the decision made in your system", "سجّل القرار الصادر في نظامكم")}</div>
            <div className="flex flex-wrap gap-2">
              {([true, false] as const).map((v) => (
                <label key={String(v)} className={cx("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5", agreed === v ? "border-sea-400 bg-accent-soft" : "border-line")}>
                  <input type="radio" name="rel-decision" checked={agreed === v} onChange={() => setAgreed(v)} className="size-4" />{v ? tx("Agreed", "موافقة") : tx("Declined", "رفض")}
                </label>
              ))}
            </div>
            <div><label htmlFor="rel-ref" className={label}>{tx("Reference", "المرجع")}</label><input id="rel-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2")} /></div>
            {agreed === false && <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} aria-label={tx("Reason", "السبب")} className={field} placeholder={tx("Reason the importer will see", "السبب الذي سيراه المستورد")} />}
            <button disabled={!ready} onClick={() => recordReleaseDecision(me.actor, s.id, !!agreed, ref, note.trim())} className={btn.primary}>{tx("Record the decision", "سجّل القرار")}</button>
          </div>
        )}
      </div>
    </Card>
  );
}

/** The goods lines that need the agency, with their risk (food) or KUCAS class, as Kuwait's tariff names them. */
export function AgencyGoods({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const lines = agencyLines(me.st, s, me.org);
  const pl = s.checklist.find((i) => i.type === "PL" && i.doc);
  const plLines = pl ? me.st.docs[pl.doc!]?.lines ?? [] : [];
  return (
    <Card>
      <CardHeader title={tx("Goods for your release", "البضائع الخاضعة لإفراجكم")} count={lines.length} />
      {lines.length ? (
        <ul className="divide-y divide-line">
          {lines.map((l, i) => {
            const kw = lineOf(l.hs);
            const risk = me.org.id === "pafn" ? lineRisk(me.st, s, l) : undefined;
            const packed = plLines.find((x) => x.hs === l.hs);
            return (
              <li key={i} className="px-5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"><span className="text-[13.5px] font-medium">{L(l.desc)}</span><span className="ltr font-mono text-[12px] text-muted">{l.hs}</span></div>
                <div className="mt-0.5 text-[12px] text-muted"><Flag cc={l.origin ?? s.origin.country} /> {l.qty.toLocaleString("en")} {l.unit} · {l.grossKg.toLocaleString("en")} kg{l.model ? ` · ${l.model}` : ""}{kw && kw.agencies.length ? ` · ${kw.agencies.map((a) => L(agencyName(a))).join(tx(", ", "، "))}` : ""}</div>
                {packed?.batch && <div className="text-[12px] text-muted">{tx("Batch", "التشغيلة")} <span className="ltr font-mono">{packed.batch}</span>{packed.produced ? ` · ${tx("made", "الإنتاج")} ${fmtDate(packed.produced, lang)}` : ""}{packed.expires ? ` · ${tx("expires", "الانتهاء")} ${fmtDate(packed.expires, lang)}` : ""}</div>}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px]">{risk
                  ? <><Badge tone={risk.risk === "high" ? "bad" : risk.risk === "medium" ? "warn" : "neutral"}>{L(RISK[risk.risk])}</Badge><span className="text-muted first-letter:uppercase">{L(risk.reason)}</span></>
                  : <span className="text-muted">{L(CLASS[kucasClass(l.hs)])}</span>}</div>
              </li>
            );
          })}
        </ul>
      ) : <p className="px-5 py-4 text-[12.5px] text-muted">{tx("Waiting for the supplier's invoice.", "بانتظار فاتورة المورد.")}</p>}
    </Card>
  );
}

/** The agency's views of the file, which the trader sees too. */
export function AgencyViews({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const views = s.agencies?.[me.org.id]?.views ?? [];
  return (
    <Card>
      <CardHeader title={tx("Access log", "سجل الاطلاع")} count={views.length} sub={tx("Visible to the trader", "يراه التاجر")} action={<FileText className="size-4 text-faint" />} />
      <ul className="divide-y divide-line text-[12.5px]">
        {[...views].reverse().slice(0, 12).map((v, i) => <li key={i} className="flex justify-between gap-3 px-5 py-2.5"><span>{L(me.st.people[v.by]?.name ?? { en: "", ar: "" })}</span><span className="text-faint">{fmtDate(v.at, lang, true)}</span></li>)}
      </ul>
    </Card>
  );
}

/** On an approval, for the importer and the broker: what the agency plans and checked ahead of arrival. */
export function AgencyNote({ s, st, it, className }: { s: Shipment; st: State; it: ChecklistItem; className?: string }) {
  const { L } = useT();
  const tx = useTx();
  const sides = sidesFor(st, s, it);
  if (!sides.length) return null;
  return (
    <>
      {sides.map(({ o, side }) => (
        <div key={o.id} className={cx("mt-1 text-[12px] font-medium text-sea-600", className)}>
          {[side.plan && `${L(o.short)}: ${L(pathName(o.id, side.plan.path)).split(";")[0]}`,
            side.booked && tx(`${BOOKING[side.booked.kind].en} expected ${fmtDate(side.booked.on, "en")}, ${side.booked.place.en}`, `${BOOKING[side.booked.kind].ar} متوقعة ${fmtDate(side.booked.on, "ar")}، ${side.booked.place.ar}`),
            side.checked && tx(`${o.short.en} checked the documents`, `راجعت ${o.short.ar} المستندات`)]
            .filter(Boolean).join(" · ")}
        </div>
      ))}
    </>
  );
}

/**
 * For the importer and the broker: each agency on the file, what it plans for the goods and when, and, when the goods
 * will wait for the lab, the importer's request to let them wait in its own licensed warehouse.
 */
export function AgenciesCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [asking, setAsking] = useState<string | null>(null);
  const [warehouse, setWarehouse] = useState("");
  const [licence, setLicence] = useState("");
  const [pledge, setPledge] = useState(false);
  const measures = measuresFor(me.st, s);
  const ids = [...new Set([...Object.keys(s.agencies ?? {}), ...measures.map((m) => m.org)])];
  const sides = ids.map((id) => ({ o: me.st.orgs[id], side: s.agencies?.[id] ?? { views: [] }, ms: measures.filter((m) => m.org === id) }))
    .filter((x) => x.o && (x.side.plan || x.side.checked || x.side.release || x.side.outcome || x.ms.length));
  if (!s.customs.shared || !sides.length) return null;
  const importer = me.org.id === s.importer;
  return (
    <Card>
      <CardHeader title={tx("Agencies", "الجهات الرقابية")} count={sides.length} />
      <ul className="divide-y divide-line">
        {sides.map(({ o, side, ms }) => (
          <li key={o.id} className="space-y-1.5 px-5 py-3.5 text-[12.5px]">
            <div className="flex items-center justify-between gap-2"><span className="text-[13px] font-semibold">{L(o.name)}</span>{side.outcome ? <Badge tone={isRefusal(side.outcome.kind) ? "bad" : side.outcome.kind === "released" ? "ok" : "warn"}>{L(outcomeName(o.id, side.outcome.kind)).split(":")[0]}</Badge> : side.checked && <Badge tone="ok">{tx("Documents checked", "المستندات مراجَعة")}</Badge>}</div>
            {ms.map((m) => <p key={m.id} className={cx("flex items-start gap-1.5", m.action === "ban" ? "font-medium text-bad" : "text-fg")}><ShieldBan className="mt-0.5 size-3.5 shrink-0" /><span>{L(measureText(me.st, m))} <span className="ltr font-mono text-[12px] text-muted">{m.ref}</span></span></p>)}
            {side.outcome && <p className="text-muted">{tx("Decided in", "صدر في نظام")} {L(o.short)}{tx("'s system", "")}: {L(outcomeName(o.id, side.outcome.kind))} · <span className="ltr font-mono">{side.outcome.ref}</span> · {fmtDate(side.outcome.at, lang)}{side.outcome.note ? ` · ${side.outcome.note}` : ""}</p>}
            {side.plan && <p><span className="font-medium">{L(pathName(o.id, side.plan.path))}</span>{side.booked && <> · {tx("expected", "المتوقع")} {fmtDate(side.booked.on, lang)} · {L(side.booked.place)}</>}</p>}
            {side.plan && <p className="text-muted">{L(planMeaning(o.id, side.plan.path))}</p>}
            {side.release ? (
              <p className={side.release.answer ? (side.release.answer.agreed ? "text-ok" : "text-bad") : "text-muted"}>
                {side.release.answer ? (side.release.answer.agreed ? tx(`${o.short.en} agreed (ref ${side.release.answer.ref}): the goods wait in ${side.release.asked.warehouse}`, `وافقت ${o.short.ar} (المرجع ${side.release.answer.ref}): تنتظر البضاعة في ${side.release.asked.warehouse}`) : tx(`${o.short.en} declined the warehouse request (ref ${side.release.answer.ref})${side.release.answer.note ? `: ${side.release.answer.note}` : ""}`, `رفضت ${o.short.ar} طلب المستودع (المرجع ${side.release.answer.ref})${side.release.answer.note ? `: ${side.release.answer.note}` : ""}`))
                  : tx(`Request sent for ${side.release.asked.warehouse}; waiting for ${o.short.en}'s decision`, `أُرسل طلب الانتظار في ${side.release.asked.warehouse}؛ بانتظار قرار ${o.short.ar}`)}
              </p>
            ) : importer && side.plan?.path === "sample" && isOpenForAgency(s) && (
              <button onClick={() => setAsking(o.id)} className={cx(btn.secondary, "mt-1 px-2.5 py-1.5 text-[12.5px]")}><Warehouse className="size-4" />{tx("Request to wait in your warehouse", "اطلب الانتظار في مستودعك")}</button>
            )}
          </li>
        ))}
      </ul>
      <Modal open={!!asking} onClose={() => setAsking(null)} title={tx("Wait for the lab in your warehouse", "انتظار نتائج المختبر في مستودعك")}
        footer={<><button onClick={() => setAsking(null)} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!warehouse.trim() || !licence.trim() || !pledge} onClick={() => { if (asking) askRelease(me.actor, s.id, asking, warehouse.trim(), licence.trim()); setAsking(null); }} className={btn.primary}>{tx("Send the request", "أرسل الطلب")}</button></>}>
        <div className="space-y-3 text-[12.5px]">
          <div><label htmlFor="rel-wh" className={label}>{tx("Licensed warehouse", "المستودع المرخّص")}</label><input id="rel-wh" value={warehouse} onChange={(e) => setWarehouse(e.target.value)} className={field} placeholder={tx("e.g. Al-Rai, block 1, plot 48", "مثال: الري، قطعة 1، قسيمة 48")} /></div>
          <div><label htmlFor="rel-lic" className={label}>{tx("Warehouse licence", "ترخيص المستودع")}</label><input id="rel-lic" value={licence} onChange={(e) => setLicence(e.target.value)} className={cx(field, "ltr")} /></div>
          <label className="flex items-start gap-2"><input type="checkbox" checked={pledge} onChange={(e) => setPledge(e.target.checked)} className="mt-0.5 size-4" /><span>{tx("We won't sell, move or open any of the goods until the agency releases them.", "نتعهد بعدم بيع أي من البضاعة أو نقلها أو فتحها حتى تفرج عنها الجهة.")}</span></label>
        </div>
      </Modal>
    </Card>
  );
}

/**
 * The outcome on the goods, decided in the agency's own system and recorded here with its reference: release, re-test,
 * re-export or destruction. A refusal goes on the supplier's record.
 */
export function OutcomeCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const side = s.agencies?.[me.org.id];
  const kinds = OUTCOMES[me.org.id] ?? [];
  const [kind, setKind] = useState<Outcome | null>(null);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const o = side?.outcome;
  if (!o && !hasArrived(s)) return null;
  const refused = kind ? isRefusal(kind) : false;
  const ready = !!kind && !!ref.trim() && (!refused || !!note.trim());
  return (
    <Card>
      <CardHeader title={tx("Outcome", "النتيجة")} action={o ? <Badge tone={isRefusal(o.kind) ? "bad" : o.kind === "released" ? "ok" : "warn"}>{L(outcomeName(me.org.id, o.kind)).split(":")[0]}</Badge> : <Badge tone="warn">{tx("To record", "للتسجيل")}</Badge>} />
      <div className="space-y-3 px-5 py-4 text-[12.5px]">
        {o ? (
          <p className="text-muted"><span className="font-medium text-fg">{L(outcomeName(me.org.id, o.kind))}</span> · {tx("decided in your system", "صدر في نظامكم")} · <span className="ltr font-mono">{o.ref}</span> · {L(me.st.people[o.by]?.name ?? { en: "", ar: "" })} · {fmtDate(o.at, lang)}{o.note ? ` · ${o.note}` : ""}</p>
        ) : (
          <div className="space-y-2.5">
            <div className="text-[13px] font-medium">{tx("Record the outcome decided in your system", "سجّل النتيجة الصادرة في نظامكم")}</div>
            <fieldset className="space-y-1.5">
              <legend className="sr-only">{tx("Outcome", "النتيجة")}</legend>
              {kinds.map((k) => (
                <label key={k} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2", kind === k ? "border-sea-400 bg-accent-soft" : "border-line")}>
                  <input type="radio" name="outcome" checked={kind === k} onChange={() => setKind(k)} className="size-4" /><span className="text-[13px]">{L(outcomeName(me.org.id, k))}</span>
                </label>
              ))}
            </fieldset>
            <div><label htmlFor="out-ref" className={label}>{tx("Reference", "المرجع")}</label><input id="out-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2")} /></div>
            {refused && <div><label htmlFor="out-note" className={label}>{tx("Reason", "السبب")}</label><input id="out-note" value={note} onChange={(e) => setNote(e.target.value)} className={cx(field, "py-2")} placeholder={tx("e.g. Aflatoxins above the limit", "مثال: الأفلاتوكسينات فوق الحد")} /></div>}
            {refused && <p className="text-muted">{tx(`A refusal goes on ${L(me.st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "" })}'s record: its consignments are high risk for 12 months.`, `يُسجَّل الرفض في سجل ${L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "المورد" })}: تُعد شحناته عالية الخطورة لمدة 12 شهراً.`)}</p>}
            <button disabled={!ready} onClick={() => kind && recordOutcome(me.actor, s.id, kind, ref, note.trim())} className={btn.primary}>{tx("Record the outcome", "سجّل النتيجة")}</button>
          </div>
        )}
      </div>
    </Card>
  );
}

/** The supplier's consignments this agency refused in the last 12 months: its record, which raises the risk. */
export function RecordCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const exp = me.st.orgs[s.exporter];
  if (!exp) return null;
  const rs = refusals(me.st, exp.id, me.org.id);
  return (
    <Card>
      <CardHeader title={tx("Supplier's record", "سجل المورد")} count={rs.length || undefined} sub={L(exp.short)} />
      {rs.length ? (
        <ul className="divide-y divide-line text-[12.5px]">
          {rs.map((r, i) => (
            <li key={i} className="px-5 py-2.5">
              <div className="flex items-center justify-between gap-2"><span className="font-medium">{L(r.goods)}</span><span className="text-faint">{fmtDate(r.at, lang)}</span></div>
              <div className="text-muted">{L(outcomeName(me.org.id, r.outcome))} · <span className="ltr whitespace-nowrap font-mono">{r.ref}</span>{r.file ? <> · <span className="ltr font-mono">{r.file}</span></> : null}</div>
            </li>
          ))}
        </ul>
      ) : <p className="px-5 py-4 text-[12.5px] text-muted">{tx("No consignment refused in the last 12 months.", "لم تُرفض أي شحنة خلال آخر 12 شهراً.")}</p>}
    </Card>
  );
}

/** One measure in a list: what it covers, since when, under which reference. */
export function MeasureRow({ m, st, action }: { m: Measure; st: State; action?: React.ReactNode }) {
  const { L, lang } = useT();
  const tx = useTx();
  return (
    <li className="flex items-start justify-between gap-3 px-5 py-3 text-[12.5px]">
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2"><span className="font-medium">{L(m.product)}</span>{m.action === "ban" ? <Badge tone="bad">{tx("Suspended", "موقوف")}</Badge> : <Badge tone="warn">{tx("Every consignment sampled", "عينات من كل شحنة")}</Badge>}</span>
        <span className="mt-0.5 block text-muted">{L(measureText(st, m))}</span>
        <span className="block text-[12px] text-faint"><span className="ltr font-mono">{m.ref}</span> · HS <span className="ltr font-mono">{m.hs}</span> · {tx("since", "منذ")} {fmtDate(m.since, lang)}</span>
      </span>
      {action}
    </li>
  );
}
