"use client";
import { lowerFirst } from "@/lib/i18n";
import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, CheckCheck, ChevronDown, CircleCheck, CircleDashed, CircleX, Eye, FileText, ShieldBan, TriangleAlert, Warehouse } from "lucide-react";
import { fmtDate, kwDayOf } from "@/lib/format";
import { AGENCY, agencyChecks, agencyItems, agencyLines, BOOKING, checkSummary, CLASS, isRefusal, kucasClass, lineRisk, measuresFor, measureText, needsBooking, OUTCOMES, outcomeName, pathName, planMeaning, PLACES, refusals, RISK, sidesFor, suggestPath, type AgencyCheck } from "@/lib/sila/agency";
import { POSTS } from "@/lib/sila/catalog";
import { hasArrived, isOpen } from "@/lib/sila/engine";
import { agencyDecides, flags, outcomeBlockers, refusals as stopping } from "@/lib/sila/procedure";
import type { Blocker } from "@/lib/sila/refuse";
import { GoAhead } from "./go-ahead";
import { KYB_STATUS, kybStatus, kybTone } from "@/lib/sila/kyb";
import type { Me } from "@/lib/sila/me";
import { askQuestion, askRelease, markAgencyChecked, planAgency, recordOutcome, recordReleaseDecision } from "@/lib/sila/store";
import { agencyName, lineOf } from "@/lib/sila/tariff";
import { acceptedFor, standingOf, type Proof } from "@/lib/sila/conformity";
import type { Bi } from "@/lib/i18n";
import type { AgencyPath, ChecklistItem, DocType, Measure, Org, Outcome, Shipment, State } from "@/lib/sila/types";
import { useMe } from "@/lib/sila/me";
import { SignDrawer } from "../sign-drawer";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, Flag, label, Modal, More } from "../ui";
import { ItemBadge, OrgLine, useNow, useTx } from "./bits";
import { StepList, type Step } from "./steps";

/** What an agency still acts on: a live file whose goods it hasn't decided on yet (procedure.ts). */
export const isOpenForAgency = agencyDecides;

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

/** Arabic text with codes in it (batches, certificate numbers): each code kept left to right, in one piece. */
const isolate = (t: string, lang: string) => (lang === "ar" ? t.replace(/[A-Za-z0-9][A-Za-z0-9\-/.]*[A-Za-z0-9]/g, "\u2066$&\u2069") : t);

/**
 * A file as a row in the agency's lists, in three lines: the goods and when they land; who sends them and where they
 * arrive; and the one thing that matters now (a document problem, an exporter on hold, still to plan, or the plan).
 */
export function AgencyRow({ s, st }: { s: Shipment; st: State }) {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const side = s.agencies?.[me.org.id];
  const exp = st.orgs[s.exporter];
  const status = kybStatus(exp);
  const open = isOpenForAgency(s, me.org.id);
  const released = releaseOf(s, me.org);
  const c = checkSummary(agencyChecks(st, s, me.org));
  const marks: React.ReactNode[] = [
    open && c.fail > 0 && <Badge key="f" tone="bad">{tx(`${c.fail} document problem${c.fail === 1 ? "" : "s"}`, `${c.fail} مشكلة في المستندات`)}</Badge>,
    status !== "verified" && <Badge key="e" tone={kybTone(status)}>{tx("Exporter", "المصدّر")}: {L(KYB_STATUS[status])}</Badge>,
    side?.release && !side.release.answer && <span key="w" className="font-medium text-mark">{tx("Warehouse request", "طلب انتظار في المستودع")}</span>,
    released ? <span key="r" className="text-ok">{tx("Released", "أُفرج عنها")}</span>
      : side?.plan ? <span key="p" className="text-fg">{L(pathName(me.org.id, side.plan.path)).split(";")[0]}{side.booked && <span className="text-muted"> · {L(BOOKING[side.booked.kind])} · {fmtDate(side.booked.on, lang)}</span>}</span>
      : open && suggestPath(st, s, me.org) ? <span key="t" className="font-medium text-warn">{tx("To plan", "للتخطيط")}</span> : null,
    open && !c.fail && c.pending > 0 && !side?.plan && <span key="c" className="text-muted">{tx("Documents to come", "مستندات قادمة")}</span>,
  ].filter(Boolean);
  return (
    <Link href={`/agency/file/?id=${s.id}`} className="block px-5 py-3 hover:bg-surface-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 text-[13.5px] font-semibold leading-snug">{L(s.goods)}</span>
        <span className="shrink-0 text-[12.5px] font-medium">{fmtDate(s.eta, lang)}</span>
      </div>
      <div className="mt-0.5 flex items-baseline justify-between gap-3 text-[12px] text-muted">
        <span className="min-w-0 truncate"><Flag cc={exp?.country ?? s.origin.country} /> {L(exp?.short ?? { en: "", ar: "" })} → {L(POSTS[s.post].name)}</span>
        <span className="ltr shrink-0 font-mono text-faint">{s.id}</span>
      </div>
      {marks.length > 0 && <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px]">{marks}</div>}
    </Link>
  );
}

/** One checklist item in the agency's view: what it is, who sends it and its number, where it stands; the row opens it. */
function ItemLine({ it, s, me, onView, own }: { it: ChecklistItem; s: Shipment; me: Me; onView: (id: string) => void; own?: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const doc = it.doc ? me.st.docs[it.doc] : undefined;
  // a corrected copy asked for: the request's own row carries the status
  const correcting = !!doc && !it.question && s.checklist.some((x) => x.question && x.type === it.type && isOpen(x));
  const body = (
    <>
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] font-medium">{L(it.label)}</div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[12px] text-muted">
          <OrgLine org={me.st.orgs[it.owner]} />
          {doc ? <span>· <span className="ltr font-mono">{doc.number}</span>{doc.issuingBody ? ` · ${L(doc.issuingBody)}` : ""}</span> : it.dueAt && <span>· {tx("due", "الموعد")} {fmtDate(it.dueAt, lang)}</span>}
          {it.progress && isOpen(it) && <span className="text-sea-600">· {tx(`applied ${fmtDate(it.progress.appliedAt, "en")}`, `قُدّم ${fmtDate(it.progress.appliedAt, "ar")}`)}{it.progress.ref ? ` · ${it.progress.ref}` : ""}</span>}
        </div>
      </div>
      {correcting ? <span className="shrink-0 text-[12px] text-muted">{tx("Correction asked", "طُلب تصحيحه")}</span> : own && !isOpen(it) ? <Badge tone="ok">{tx("Issued", "صدر")}</Badge> : <ItemBadge it={it} />}
      {doc && <Eye className="size-4 shrink-0 text-faint" />}
    </>
  );
  return (
    <li>{doc
      ? <button onClick={() => onView(doc.id)} aria-label={`${L(it.label)} · ${tx("View", "عرض")}`} className="flex w-full items-start gap-3 px-5 py-3 text-start hover:bg-surface-2">{body}</button>
      : <div className="flex items-start gap-3 px-5 py-3">{body}</div>}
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
      {certificates.length ? <ul className="divide-y divide-line">{certificates.map((it) => <ItemLine key={it.key} it={it} s={s} me={me} onView={onView} />)}</ul>
        : <p className="px-5 py-4 text-[12.5px] text-muted">{tx("No certificates on the checklist yet.", "لا شهادات في القائمة بعد.")}</p>}
      {approvals.length > 0 && <>
        <div className="border-t border-line px-5 pb-1 pt-3.5 text-[13px] font-semibold">{tx("Your release", "إفراجكم")}</div>
        <ul className="divide-y divide-line">{approvals.map((it) => <ItemLine key={it.key} it={it} s={s} me={me} onView={onView} own />)}</ul>
      </>}
    </Card>
  );
}

const MARK = { pass: CircleCheck, fail: CircleX, warn: TriangleAlert, pending: CircleDashed } as const;
const MARK_TONE = { pass: "text-ok", fail: "text-bad", warn: "text-warn", pending: "text-faint" } as const;

/** The document checks as rows: what each is, what Sila found, the rule behind it, and asking for a correction. */
function CheckRows({ s, me, checks, before }: { s: Shipment; me: Me; checks: AgencyCheck[]; before: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  // a correction already asked for: an open question from this agency about the same document
  const asked = (c: AgencyCheck) => s.customs.questions.some((q) => q.org === me.org.id && q.state === "open" && q.type === c.doc);
  // "before the goods arrive" only while they haven't
  const now = useNow();
  const ahead = before && !hasArrived(s, now);
  const ask = (c: AgencyCheck) => askQuestion(me.actor, s.id, ahead
    ? { en: `${c.label.en}: ${c.detail.en}. Please send a corrected one before the goods arrive.`, ar: `${c.label.ar}: ${c.detail.ar}. يرجى إرسال نسخة مصحّحة قبل وصول البضاعة.` }
    : { en: `${c.label.en}: ${c.detail.en}. Please send a corrected one.`, ar: `${c.label.ar}: ${c.detail.ar}. يرجى إرسال نسخة مصحّحة.` }, c.doc);
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-surface-solid">
      {checks.map((c) => {
        const Icon = MARK[c.state];
        return (
          <li key={c.key} className="flex flex-wrap items-start gap-x-2.5 gap-y-2 px-3 py-2.5">
            <Icon className={cx("mt-0.5 size-4 shrink-0", MARK_TONE[c.state])} />
            <div className="min-w-0 flex-1 basis-52">
              <div className="font-medium text-fg">{L(c.label)}</div>
              <div className={c.state === "fail" ? "text-bad" : c.state === "warn" ? "text-warn" : "text-muted"}>{isolate(L(c.detail), lang)}</div>
              <div className="text-[12px] text-faint">{L(c.rule)}</div>
            </div>
            {(c.state === "fail" || c.state === "warn") && before && c.doc && c.fixed !== false && (asked(c)
              ? <span className="text-[12px] font-medium text-mark">{tx("Correction asked", "طُلب التصحيح")}</span>
              : <button onClick={() => ask(c)} className={cx(btn.secondary, "shrink-0 px-2.5 py-1.5 text-[12.5px]")}>{tx("Ask for a correction", "اطلب التصحيح")}</button>)}
          </li>
        );
      })}
    </ul>
  );
}

/** How the checks add up, in a few words: "5 agree · 1 problem". */
function checkWords(sum: ReturnType<typeof checkSummary>, tx: (en: string, ar: string) => string) {
  const ok = sum.total - sum.fail - sum.warn - sum.pending;
  return [
    ok && tx(`${ok} agree`, `${ok} مطابقة`),
    sum.fail && tx(`${sum.fail} problem${sum.fail === 1 ? "" : "s"}`, `${sum.fail} مشكلة`),
    sum.warn && tx(`${sum.warn} to look at`, `${sum.warn} للنظر`),
    sum.pending && tx(`${sum.pending} to come`, `${sum.pending} قادمة`),
  ].filter(Boolean).join(" · ");
}

/**
 * The agency's work on a shared file, as steps: check the documents against its rules before the goods land, plan
 * what happens on arrival, decide the importer's warehouse request if there is one, and record the outcome its own
 * system decided. Planning doesn't wait for the documents, so more than one step can be in hand at once.
 */
export function AgencySteps({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [sign, setSign] = useState(false);
  const [editingPlan, setEditingPlan] = useState(false);
  const st = me.st;
  const side = s.agencies?.[me.org.id];
  const checks = agencyChecks(st, s, me.org);
  const sum = checkSummary(checks);
  const released = releaseOf(s, me.org);
  const before = isOpenForAgency(s, me.org.id) && !released;
  // what the agency's outcome usually waits for (procedure.ts): the declaration filed, the goods here. The decision is the
  // agency's: it may record it before, and the file records what was open
  const toDecide = outcomeBlockers(st, s, me.org.id, "-");
  const who = (p?: string) => L(st.people[p ?? ""]?.name ?? { en: "", ar: "" });
  const day = (iso: string) => fmtDate(iso, lang);
  const problems = checks.filter((c) => c.state === "fail" || c.state === "warn"), fine = checks.filter((c) => c.state === "pass");
  // checks still waiting, one line per document they wait for
  const waits = [...checks.filter((c) => c.state === "pending").reduce((m, c) => m.set(c.detail.en, [c.detail, (m.get(c.detail.en)?.[1] ?? 0) + 1] as [Bi, number]), new Map<string, [Bi, number]>()).values()];
  const r = side?.release;
  const o = side?.outcome;
  // a re-test isn't the outcome yet: the agency records another once the result is in
  const final = o && o.kind !== "retest" ? o : undefined;
  const relDoc = released?.doc ? st.docs[released.doc] : undefined;

  // where the file stands for the agency, in one line
  const status = final ? tx(`${L(outcomeName(me.org.id, final.kind)).split(":")[0]} on ${fmtDate(final.at, "en")} · ${final.ref}`, `${L(outcomeName(me.org.id, final.kind)).split(":")[0]} في ${fmtDate(final.at, "ar")} · ${final.ref}`)
    : !toDecide.length ? (o ? tx(`Re-test asked (${o.ref}). Record the outcome your system decides`, `طُلبت إعادة الفحص (${o.ref}). سجّل النتيجة التي يقررها نظامكم`) : tx("Declared and arrived. Record the outcome your system decides", "قُدّم البيان ووصلت البضاعة. سجّل النتيجة التي يقررها نظامكم"))
    : r && !r.answer ? tx("The importer asks to keep the goods in its warehouse", "يطلب المستورد إبقاء البضاعة في مستودعه")
    : before && sum.fail ? tx(`${sum.fail} document problem${sum.fail === 1 ? "" : "s"}: ask for corrections before arrival`, `${sum.fail} مشكلة في المستندات: اطلب التصحيح قبل الوصول`)
    : before && !side?.plan ? tx(`To plan before arrival on ${fmtDate(s.eta, "en")}`, `للتخطيط قبل الوصول في ${fmtDate(s.eta, "ar")}`)
    : before && !side?.checked ? (sum.pending ? tx(`Waiting for ${sum.pending} document${sum.pending === 1 ? "" : "s"}`, `بانتظار ${sum.pending} مستند`) : tx("Documents to sign off", "مستندات للمراجعة"))
    : tx(`Ready for arrival on ${fmtDate(s.eta, "en")}`, `جاهز للوصول في ${fmtDate(s.eta, "ar")}`);

  const allChecks = <More show={tx(`Show all ${checks.length} checks`, `اعرض الفحوصات الـ${checks.length}`)} hide={tx("Hide the checks", "أخفِ الفحوصات")}><div className="my-2"><CheckRows s={s} me={me} checks={checks} before={before} /></div></More>;
  const steps: Step[] = [
    side?.checked ? {
      name: tx("Check the documents", "مراجعة المستندات"), done: tx("Documents checked", "رُوجعت المستندات"), state: "done",
      meta: <><span className="block">{checkWords(sum, tx)} · {who(side.checked.by)} · {fmtDate(side.checked.at, lang, true)}</span>{allChecks}</>,
    } : before ? {
      name: tx("Check the documents", "مراجعة المستندات"), state: "current",
      body: <>
        <p className="text-muted">{checkWords(sum, tx) || tx("No checks for these goods.", "لا فحوصات لهذه البضاعة.")}</p>
        {problems.length > 0 && <CheckRows s={s} me={me} checks={problems} before={before} />}
        {waits.map(([what, n]) => <p key={what.en} className="flex items-center gap-2 text-muted"><CircleDashed className="size-4 shrink-0 text-faint" />{L(what)}{n > 1 ? tx(` (${n} checks)`, ` (${n} فحوصات)`) : ""}</p>)}
        {fine.length > 0 && <div><More show={tx(`Show the ${fine.length} that agree`, `اعرض المطابقة (${fine.length})`)} hide={tx("Hide them", "أخفِها")}><div className="my-2"><CheckRows s={s} me={me} checks={fine} before={before} /></div></More></div>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <button disabled={sum.fail > 0 || sum.pending > 0} onClick={() => setSign(true)} className={cx(btn.primary, "w-full sm:w-auto")}><CheckCheck className="size-4" />{tx("Mark documents checked", "علّم المستندات كمراجَعة")}</button>
          {(sum.fail > 0 || sum.pending > 0) && <span className="text-muted">{sum.fail ? tx("Once the problems are corrected", "بعد تصحيح المشكلات") : tx("Once every document is in", "بعد وصول كل المستندات")}</span>}
        </div>
      </>,
    } : {
      name: tx("Check the documents", "مراجعة المستندات"), state: "skipped",
      meta: <><span className="block">{released ? tx("Not signed off here before your certificate was issued", "لم تُراجع هنا قبل إصدار شهادتكم") : tx("Not signed off before the declaration", "لم تُراجع قبل تقديم البيان")} · {checkWords(sum, tx)}</span>{allChecks}</>,
    },
    side?.plan && !editingPlan ? {
      name: tx("Plan on arrival", "الخطة عند الوصول"), done: tx("Planned", "خُطّط"), state: "done",
      meta: <>
        <span className="block font-medium text-fg">{L(pathName(me.org.id, side.plan.path))}</span>
        <span className="block">{side.booked && <>{tx("expected", "المتوقع")} {day(side.booked.on)} · {L(side.booked.place)} · </>}{who(side.plan.by)} · {tx("the importer and broker see it", "يراه المستورد والمخلّص")}</span>
        {before && <button onClick={() => setEditingPlan(true)} className="mt-1 text-[12.5px] font-medium text-accent-text hover:underline">{tx("Change the plan", "غيّر الخطة")}</button>}
      </>,
    } : before ? {
      name: tx("Plan on arrival", "الخطة عند الوصول"), state: "current",
      body: <PlanForm s={s} me={me} onDone={() => setEditingPlan(false)} onCancel={side?.plan ? () => setEditingPlan(false) : undefined} />,
    } : { name: tx("Plan on arrival", "الخطة عند الوصول"), state: "skipped", meta: released ? tx("Your certificate was issued: nothing to plan", "صدرت شهادتكم: لا شيء للتخطيط") : tx("Not planned before the declaration", "لم يُخطط قبل تقديم البيان") },
    ...(r ? [r.answer ? {
      name: tx("Warehouse request", "طلب الانتظار في المستودع"), done: r.answer.agreed ? tx("Warehouse request agreed", "وافقتم على الانتظار في المستودع") : tx("Warehouse request declined", "رفضتم الانتظار في المستودع"), state: "done",
      meta: <>{r.asked.warehouse} · {tx("decided in your system", "صدر في نظامكم")} · <span className="ltr font-mono">{r.answer.ref}</span> · {day(r.answer.at)}{r.answer.note ? ` · ${r.answer.note}` : ""}</>,
    } as Step : { name: tx("Warehouse request", "طلب الانتظار في المستودع"), state: "current", body: <ReleaseDecision s={s} me={me} /> } as Step] : []),
    final ? {
      name: tx("Outcome", "النتيجة"), done: L(outcomeName(me.org.id, final.kind)), state: "done",
      meta: <>{tx("decided in your system", "صدر في نظامكم")} · <span className="ltr font-mono">{final.ref}</span> · {who(final.by)} · {day(final.at)}{final.note ? ` · ${final.note}` : ""}{relDoc && relDoc.number !== final.ref && <span className="block">{L(released!.label)} {tx("issued", "صدر")} · <span className="ltr font-mono">{relDoc.number}</span></span>}</>,
    } : !toDecide.length ? { name: tx("Outcome", "النتيجة"), state: "current", body: <>
      {o && <p className="text-muted">{L(outcomeName(me.org.id, o.kind))} · <span className="ltr font-mono">{o.ref}</span> · {day(o.at)}</p>}
      <OutcomeForm s={s} me={me} />
    </> }
    : !stopping(toDecide).length ? { name: tx("Outcome", "النتيجة"), state: "later", hint: <EarlyOutcome s={s} me={me} open={flags(toDecide)} /> }
    : { name: tx("Outcome", "النتيجة"), state: "later", hint: L(toDecide[0].reason) },
  ];
  return (
    <>
      <StepList title={tx("Steps", "الخطوات")} status={status} steps={steps} />
      <SignDrawer open={sign} onClose={() => setSign(false)} tone="gov" title={tx(`Documents checked on ${s.id}`, `مراجعة مستندات الملف ${s.id}`)}
        fields={[{ label: tx("File", "الملف"), value: s.id, mono: true }, { label: tx("Goods", "البضائع"), value: L(s.goods) }, { label: tx("Agency", "الجهة"), value: L(me.org.name) }, { label: tx("Meaning", "المعنى"), value: hasArrived(s) ? tx("Documents checked. Not a release.", "رُوجعت المستندات. ليس إفراجاً.") : tx("Documents checked before arrival. Not a release.", "رُوجعت المستندات قبل الوصول. ليس إفراجاً.") }]}
        confirmLabel={tx("Sign", "توقيع")} onSigned={() => markAgencyChecked(me.actor, s.id)} />
    </>
  );
}

/**
 * The plan for the goods on arrival: Sila suggests one from the risk (food) or the inspection report and the product
 * class (KUCAS goods); the inspector decides it, with the day and place expected, and the importer and broker see it.
 * The appointment itself is made in the agency's own system.
 */
function PlanForm({ s, me, onDone, onCancel }: { s: Shipment; me: Me; onDone: () => void; onCancel?: () => void }) {
  const { L } = useT();
  const tx = useTx();
  const side = s.agencies?.[me.org.id];
  const hint = suggestPath(me.st, s, me.org);
  const paths = AGENCY[me.org.id]?.paths ?? [];
  const places = placesFor(s);
  const [path, setPath] = useState<AgencyPath>(side?.plan?.path ?? hint?.path ?? paths[0]);
  const [day, setDay] = useState(() => kwDayOf(side?.booked?.on ?? s.eta));
  const [place, setPlace] = useState(() => Math.max(0, places.findIndex((p) => p.en === side?.booked?.place.en)));
  const booking = needsBooking(me.org.id, path);
  const save = () => { planAgency(me.actor, s.id, path, booking ? { on: new Date(`${day}T09:00:00+03:00`).toISOString(), place: places[place] } : undefined); onDone(); };
  return (
    <div className="space-y-3">
      {hint && <p className="text-muted"><span className="font-medium text-fg">{tx("Suggested", "المقترح")}: {L(pathName(me.org.id, hint.path))}.</span> {L(hint.why)}.</p>}
      <fieldset className="space-y-1.5">
        <legend className={label}>{tx("On arrival", "عند الوصول")}</legend>
        {paths.map((p) => (
          <label key={p} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border bg-surface-solid px-3 py-2", path === p ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="plan" checked={path === p} onChange={() => setPath(p)} className="size-4" />
            <span className="text-[13px]">{L(pathName(me.org.id, p))}</span>
          </label>
        ))}
      </fieldset>
      {path === "sample" && <p className="text-[12.5px]"><a href="#goods" className="font-medium text-accent-text hover:underline">{tx("Certificates and tests", "الشهادات والاختبارات")}</a></p>}
      {booking && (
        <div className="flex flex-wrap items-end gap-2">
          <div><label htmlFor="ag-day" className={label}>{tx("Expected on", "الموعد المتوقع")}</label><input id="ag-day" type="date" value={day} onChange={(e) => setDay(e.target.value)} className={cx(field, "w-auto py-2")} /></div>
          <div className="min-w-0 flex-1"><label htmlFor="ag-place" className={label}>{tx("Where", "المكان")}</label>
            <select id="ag-place" value={place} onChange={(e) => setPlace(Number(e.target.value))} className={cx(field, "py-2")}>{places.map((p, i) => <option key={i} value={i}>{L(p)}</option>)}</select></div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button disabled={booking && !day} onClick={save} className={btn.primary}><CalendarCheck className="size-4" />{tx("Save the plan", "احفظ الخطة")}</button>
        {onCancel && <button onClick={onCancel} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>}
      </div>
    </div>
  );
}

/**
 * The importer's request to let the goods wait for the lab in its own licensed warehouse. The agency decides it in its
 * own system; here it records that decision with its reference, for the importer and the broker to see.
 */
function ReleaseDecision({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [agreed, setAgreed] = useState<boolean | null>(null);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const r = s.agencies?.[me.org.id]?.release;
  if (!r) return null;
  const ready = agreed !== null && !!ref.trim() && (agreed || !!note.trim());
  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2.5"><Warehouse className="mt-0.5 size-4 shrink-0 text-sea-600" />
        <div><div className="font-medium text-fg">{r.asked.warehouse}</div><div className="text-muted">{tx("Warehouse licence", "ترخيص المستودع")} <span className="ltr font-mono">{r.asked.licence}</span> · {L(me.st.people[r.asked.by]?.name ?? { en: "", ar: "" })}, {L(me.st.orgs[s.importer]?.short ?? { en: "", ar: "" })} · {fmtDate(r.asked.at, lang)}</div>
          <div className="mt-1 text-muted">{tx("Undertakes not to sell or move any of the goods until you release them.", "يتعهد بعدم بيع أي من البضاعة أو نقلها حتى تفرجوا عنها.")}</div></div></div>
      <div className="text-[13px] font-medium text-fg">{tx("Record the decision made in your system", "سجّل القرار الصادر في نظامكم")}</div>
      <div className="flex flex-wrap gap-2">
        {([true, false] as const).map((v) => (
          <label key={String(v)} className={cx("flex cursor-pointer items-center gap-2 rounded-lg border bg-surface-solid px-3 py-1.5", agreed === v ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="rel-decision" checked={agreed === v} onChange={() => setAgreed(v)} className="size-4" />{v ? tx("Agreed", "موافقة") : tx("Declined", "رفض")}
          </label>
        ))}
      </div>
      <div><label htmlFor="rel-ref" className={label}>{tx("Reference", "المرجع")}</label><input id="rel-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2")} /></div>
      {agreed === false && <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} aria-label={tx("Reason", "السبب")} className={field} placeholder={tx("Reason the importer will see", "السبب الذي سيراه المستورد")} />}
      <button disabled={!ready} onClick={() => recordReleaseDecision(me.actor, s.id, !!agreed, ref, note.trim())} className={btn.primary}>{tx("Record the decision", "سجّل القرار")}</button>
    </div>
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

/**
 * Proof of conformity, for each kind of regulated goods on the file: what Kuwait accepts in place of testing again, what
 * of it is on the file and what is missing (asked of the broker in one press), when the agency tests, and, on demand,
 * what the inspector checks on every consignment, the tests and the rule. The decisions are the agency's.
 */
/** One list of the conformity card, opened under its own heading. */
function Opens({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text hover:underline">
        {label}<ChevronDown className={cx("size-3.5 transition", open && "rotate-180")} />
      </button>
      {open && <div className="mb-2 mt-1.5">{children}</div>}
    </div>
  );
}

export function AgencyConformity({ s, me }: { s: Shipment; me: Me }) {
  const { L } = useT();
  const tx = useTx();
  const { consignment, groups } = standingOf(me.st, s, me.org);
  if (!groups.length) return null;
  const asked = (type?: DocType) => s.customs.questions.find((q) => q.org === me.org.id && q.type === type && q.state === "open");
  const ask = (p: Proof, goods: Bi) => askQuestion(me.actor, s.id, { en: `Please add the ${lowerFirst(p.what.en)} for the ${goods.en.toLowerCase()} to the file.`, ar: `يرجى إضافة ${p.what.ar} الخاصة بـ${goods.ar} إلى الملف.` }, p.doc);
  const b = (en: string, ar: string): Bi => ({ en, ar });
  const head = "mb-1 mt-3 text-[12px] font-semibold text-muted first:mt-0";
  return (
    <div data-show="agency-tests" className="scroll-mt-28"><Card>
      <CardHeader title={tx("Certificates and tests", "الشهادات والاختبارات")} />
      <ul className="divide-y divide-line">
        {consignment && (
          <li className="px-5 py-3.5 text-[13px]">
            <div className="mb-1.5 font-semibold">{tx("This shipment", "هذه الشحنة")}</div>
            {consignment.missing ? <MissingProof p={consignment.missing} q={asked(consignment.missing.doc)} onAsk={() => ask(consignment.missing!, b("shipment", "الشحنة"))} />
              : consignment.onFile && <OnFileProof p={consignment.onFile} />}
          </li>
        )}
        {groups.map(({ group, lines, missing, onFile, testing, tests }) => (
          <li key={group.id} className="px-5 py-4 text-[13px]">
            <div className="font-semibold">{L(group.goods)}</div>
            <ul className="mt-2 space-y-2">
              {/* what comes inside the shipment's missing report is asked for there, once */}
              {missing.map((p, i) => <li key={`m${i}`}><MissingProof p={p} q={asked(p.doc)} onAsk={consignment?.missing?.doc === p.doc ? undefined : () => ask(p, group.goods)} /></li>)}
              {onFile.map((p, i) => <li key={`f${i}`}><OnFileProof p={p} /></li>)}
            </ul>
            <p className="mt-2 text-fg">{L(testing)}</p>
            <div className="mt-2">
              <Opens label={tx("Details", "التفاصيل")}>
                <div className="rounded-xl bg-surface-2/60 px-4 py-3 text-[12.5px]">
                  <div className={head}>{tx("What Kuwait accepts", "ما تقبله الكويت")}</div>
                  <ul className="list-disc space-y-0.5 ps-5 text-fg">{acceptedFor(group, lines).map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
                  <div className={head}>{tx("Checked on arrival", "يُفحص عند الوصول")}</div>
                  <ul className="list-disc space-y-0.5 ps-5 text-fg">{group.inspect.map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
                  <div className={head}>{tests === "needed" ? tx("The test covers", "يشمل الاختبار") : tx("If sampled, the lab checks", "إن سُحبت عينة يفحص المختبر")}</div>
                  <ul className="space-y-1">
                    {group.tests.map((t, i) => (
                      <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <span className="min-w-0 flex-1 basis-56 text-fg">{L(t.what)}</span><span className="ltr shrink-0 text-muted">{t.basis}</span>
                      </li>
                    ))}
                  </ul>
                  <div className={head}>{tx("Tariff lines", "بنود التعرفة")}</div>
                  <p className="ltr text-start font-mono text-muted">{lines.map((l) => l.hs).join(" · ")}</p>
                  <div className={head}>{tx("Sources", "المصادر")}</div>
                  <ul className="space-y-0.5">{group.sources.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer noopener" className="ltr text-accent-text hover:underline">{x.name}</a></li>)}</ul>
                </div>
              </Opens>
            </div>
          </li>
        ))}
      </ul>
    </Card></div>
  );
}

/** Proof Kuwait accepts that isn't on the file: what it is, and the question to the broker (or when it was asked). */
function MissingProof({ p, q, onAsk }: { p: Proof; q?: { at: string }; onAsk?: () => void }) {
  const { L } = useT();
  const tx = useTx();
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" />
      <span className="min-w-0 flex-1 basis-48"><span className="font-medium text-fg">{tx("Missing: ", "ناقص: ")}{L(p.what)}</span>{p.detail && <span className="block text-[12.5px] text-muted">{L(p.detail)}</span>}</span>
      {onAsk && (q ? <span className="shrink-0 text-muted">{tx(`Asked ${fmtDate(q.at, "en")}`, `طُلب ${fmtDate(q.at, "ar")}`)}</span>
        : <button type="button" onClick={onAsk} className={cx(btn.secondary, "shrink-0 px-2.5 py-1 text-[12.5px]")}>{tx("Ask the broker", "اطلب من المخلّص")}</button>)}
    </div>
  );
}

function OnFileProof({ p }: { p: Proof }) {
  const { L } = useT();
  return (
    <div className="flex items-start gap-3">
      <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />
      <span className="min-w-0"><span className="text-fg">{L(p.what)}</span>{p.detail && <span className="block text-[12.5px] text-muted">{L(p.detail)}</span>}</span>
    </div>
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
            ) : importer && side.plan?.path === "sample" && isOpenForAgency(s, o.id) && (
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
/** The agency's outcome before the procedure expects it (the declaration not filed, the goods not here): its own call. */
function EarlyOutcome({ s, me, open }: { s: Shipment; me: Me; open: Blocker[] }) {
  const { L } = useT();
  const tx = useTx();
  const [shown, setShown] = useState(false);
  return (
    <>
      <span className="block">{L(open[0].reason)}</span>
      {!shown ? <button onClick={() => setShown(true)} className={cx(btn.secondary, "mt-2 px-3 py-1.5 text-[12.5px]")}>{tx("Record it now", "سجّلها الآن")}</button>
        : <div className="mt-2 text-fg"><OutcomeForm s={s} me={me} open={open} /></div>}
    </>
  );
}

function OutcomeForm({ s, me, open = [] }: { s: Shipment; me: Me; open?: Blocker[] }) {
  const { L } = useT();
  const tx = useTx();
  const kinds = OUTCOMES[me.org.id] ?? [];
  const [kind, setKind] = useState<Outcome | null>(null);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const refused = kind ? isRefusal(kind) : false;
  const ready = !!kind && !!ref.trim() && (!refused || !!note.trim());
  return (
    <div className="space-y-2.5">
      <div className="text-[13px] font-medium text-fg">{tx("Record the outcome decided in your system", "سجّل النتيجة الصادرة في نظامكم")}</div>
      <fieldset className="space-y-1.5">
        <legend className="sr-only">{tx("Outcome", "النتيجة")}</legend>
        {kinds.map((k) => (
          <label key={k} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border bg-surface-solid px-3 py-2", kind === k ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="outcome" checked={kind === k} onChange={() => setKind(k)} className="size-4" /><span className="text-[13px]">{L(outcomeName(me.org.id, k))}</span>
          </label>
        ))}
      </fieldset>
      <div><label htmlFor="out-ref" className={label}>{tx("Reference", "المرجع")}</label><input id="out-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2")} /></div>
      {refused && <div><label htmlFor="out-note" className={label}>{tx("Reason", "السبب")}</label><input id="out-note" value={note} onChange={(e) => setNote(e.target.value)} className={cx(field, "py-2")} placeholder={tx("e.g. Aflatoxins above the limit", "مثال: الأفلاتوكسينات فوق الحد")} /></div>}
      {refused && <p className="text-muted">{tx(`A refusal goes on ${L(me.st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "" })}'s record: its consignments are high risk for 12 months.`, `يُسجَّل الرفض في سجل ${L(me.st.orgs[s.exporter]?.short ?? { en: "", ar: "المورد" })}: تُعد شحناته عالية الخطورة لمدة 12 شهراً.`)}</p>}
      <GoAhead disabled={!ready} open={open} anyway={tx("Record it anyway", "سجّلها على أي حال")} onGo={() => kind && recordOutcome(me.actor, s.id, kind, ref, note.trim())} className={btn.primary}>{tx("Record the outcome", "سجّل النتيجة")}</GoAhead>
    </div>
  );
}

/** The supplier's consignments this agency refused in the last 12 months (its record, which raises the risk), as lines. */
export function SupplierRecord({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const rs = refusals(me.st, s.exporter, me.org.id);
  return (
    <div className="border-t border-line px-5 py-3 text-[12.5px]">
      {rs.length ? <>
        <div className="font-medium text-bad">{tx(`Refused by you ${rs.length === 1 ? "once" : `${rs.length} times`} in the last 12 months`, `رفضتم شحناته ${rs.length} مرة خلال آخر 12 شهراً`)}</div>
        <ul className="mt-1 space-y-0.5 text-muted">
          {rs.map((r, i) => <li key={i}>{L(r.goods)} · {fmtDate(r.at, lang)} · {L(outcomeName(me.org.id, r.outcome))} · <span className="ltr whitespace-nowrap font-mono">{r.ref}</span></li>)}
        </ul>
      </> : <span className="text-muted">{tx("No consignment refused by you in the last 12 months.", "لم ترفضوا أي شحنة له خلال آخر 12 شهراً.")}</span>}
    </div>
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
