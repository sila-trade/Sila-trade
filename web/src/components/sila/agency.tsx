"use client";
import { agencyActs, atCustoms } from "@/lib/sila/policy";
import { partAr } from "@/lib/sila/parties";
import { lowerFirst, arDocsOf, arN, arProblems, owns } from "@/lib/i18n";
import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, CheckCheck, ChevronDown, CircleCheck, CircleDashed, CircleX, FileText, ShieldBan, TriangleAlert } from "lucide-react";
import { fmtDate, homeAt, kwDayOf } from "@/lib/format";
import { decisionOf, agencyScope, agencyChecks, finalFor, agencyItems, agencyLines, releaseOf, deciders, forAgency, BOOKING, checkSummary, CLASS, isRefusal, kucasClass, lineRisk, measuresFor, measureText, needsBooking, outcomesOf, regimeOf, outcomeName, pathName, PLAN_RULES, planMeaning, PLACES, refusals, RISK, sidesFor, suggestPath, type AgencyCheck } from "@/lib/sila/agency";
import { againName, DOC, docOn, POSTS, reissuedByIssuer } from "@/lib/sila/catalog";
import { seesDoc } from "@/lib/sila/view";
import { hasArrived, isOpen } from "@/lib/sila/engine";
import { agencyDecides, flags, outcomeBlockers, refusals as stopping } from "@/lib/sila/procedure";
import type { Blocker } from "@/lib/sila/refuse";
import { GoAhead } from "./go-ahead";
import type { Me } from "@/lib/sila/me";
import { askDocuments, askQuestion, markAgencyChecked, planAgency, recordOutcome } from "@/lib/sila/store";
import { agencyNames, lineOf } from "@/lib/sila/tariff";
import { acceptedFor, standingOf, type Proof } from "@/lib/sila/conformity";
import { authority, type Cite, govName } from "@/lib/sila/law";
import { endingOf } from "@/lib/sila/ending";
import { agenciesAct, agenciesOn } from "@/lib/sila/env";
import { Cites } from "./law";
import type { Bi } from "@/lib/i18n";
import type { AgencyPath, ChecklistItem, DocType, Measure, Outcome, Shipment, State } from "@/lib/sila/types";
import { useMe } from "@/lib/sila/me";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, Flag, label, More } from "../ui";
import { AnswerBy, byOf, useNow, useTx, WithRefs } from "./bits";
import { StepList, type Step } from "./steps";

/** What an agency still acts on: a live file whose goods it hasn't decided on yet (procedure.ts). */
export const isOpenForAgency = agencyDecides;

export { agencyLive, releaseOf } from "@/lib/sila/agency";

/** Where the agency checks the goods: the arrival post's inspection yard, or the importer's warehouse. */
export const placesFor = (s: Shipment, path?: AgencyPath): Bi[] => path === "quarantine"
  // live animals go to the post's veterinary quarantine (Decree 151/2015, Arts. 5, 7)
  ? [{ en: `Veterinary quarantine, ${POSTS[s.post].name.en}`, ar: `المحجر البيطري، ${POSTS[s.post].name.ar}` }]
  : [{ en: `Inspection yard, ${POSTS[s.post].name.en}`, ar: `ساحة المعاينة، ${POSTS[s.post].name.ar}` }, PLACES[1]];

/**
 * A file as a row in the agency's lists, in three lines: the goods and when they land; who sends them and where they
 * arrive; and the one thing that matters now (a document problem, still to plan, or the plan).
 */
export function AgencyRow({ s, st, inTodo }: { s: Shipment; st: State; inTodo?: boolean }) {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const side = s.agencies?.[me.org.id];
  const exp = st.orgs[s.exporter];
  const open = isOpenForAgency(s, me.org.id);
  const released = releaseOf(s, me.org);
  const c = checkSummary(agencyChecks(st, s, me.org));
  const marks: React.ReactNode[] = [
    open && c.fail > 0 && <Badge key="f" tone="bad">{tx(`${c.fail} document problem${c.fail === 1 ? "" : "s"}`, `${arProblems(c.fail)} في المستندات`)}</Badge>,
    released ? <span key="r" className="text-ok">{tx("Released", "أُفرج عنها")}</span>
      : side?.plan ? <span key="p" className="text-fg">{L(pathName(me.org, side.plan.path)).split(/[;؛،]/)[0]}{side.booked && <span className="text-muted"> · {L(BOOKING[side.booked.kind])} · {fmtDate(side.booked.on, lang)}</span>}</span>
      // its decision as the broker recorded it from its notice
      : s.after?.[`decision:${authority(me.org)}`] ? <span key="d" className={s.after[`decision:${authority(me.org)}`].kind === "refused" ? "text-bad" : "text-ok"}>{s.after[`decision:${authority(me.org)}`].kind === "refused" ? tx("Refused", "مرفوضة") : tx("Released", "أُفرج عنها")}</span>
      // (not on the list of files to check and plan: the list says it; while only viewing, the plan its rules give)
      : open && !agenciesAct() && suggestPath(st, s, me.org)?.path ? <span key="t" className="text-muted">{L(pathName(me.org, suggestPath(st, s, me.org)!.path!)).split(/[;؛،]/)[0]}</span>
      : open && !inTodo && suggestPath(st, s, me.org)?.path ? <span key="t" className="font-medium text-warn">{tx("To plan", "للتخطيط")}</span> : null,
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

const MARK = { pass: CircleCheck, fail: CircleX, warn: TriangleAlert, pending: CircleDashed } as const;
const MARK_TONE = { pass: "text-ok", fail: "text-bad", warn: "text-warn", pending: "text-faint" } as const;

/** Everything Sila checked on the documents, on demand: each check, what it found, and the rule behind it. */
function CheckRows({ checks }: { checks: AgencyCheck[] }) {
  const { L, lang } = useT();
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-surface-solid">
      {checks.map((c) => {
        const Icon = MARK[c.state];
        return (
          <li key={c.key} className="flex items-start gap-2.5 px-3 py-2.5">
            <Icon className={cx("mt-0.5 size-4 shrink-0", MARK_TONE[c.state])} />
            <div className="min-w-0 flex-1">
              <div className="font-medium text-fg">{L(c.label)}</div>
              <div className={c.state === "fail" ? "text-bad" : c.state === "warn" ? "text-warn" : "text-muted"}><WithRefs text={L(c.detail)} /></div>
              <Cites cs={c.cite} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** The checks by what they are about: each document in turn, then the goods themselves (shelf life, a measure). */
type About = { key: string; name: Bi; doc?: DocType; checks: AgencyCheck[] };
function byDocument(checks: AgencyCheck[]): About[] {
  const out = new Map<string, About>();
  for (const c of checks) {
    const goods = !c.doc || c.fixed === false;
    const key = goods ? "goods" : c.doc!;
    const a = out.get(key) ?? { key, name: goods ? { en: "The goods", ar: "البضاعة" } : DOC[c.doc!].name, doc: goods ? undefined : c.doc, checks: [] };
    a.checks.push(c);
    out.set(key, a);
  }
  return [...out.values()];
}
/** The agency's request for a document, while the document it asked for is still owed (a reply in words doesn't settle it). */
const askedFor = (s: Shipment, org: string, doc?: DocType) =>
  s.customs.questions.find((q) => q.org === org && q.type === doc && s.checklist.some((i) => i.question === q.id && isOpen(i)));
const worst = (a: About) => (a.checks.some((c) => c.state === "fail") ? "fail" : a.checks.some((c) => c.state === "warn") ? "warn" : a.checks.some((c) => c.state === "pending") ? "pending" : "pass");

/**
 * The documents as the agency needs to know them: what's wrong with each, in plain words, and one press that asks the
 * importer's side for every correction (one question per document, onto the checklist of whoever sent it). What's still
 * to come and what's in order are one line each; every check and its rule open on demand.
 */
function DocumentCheck({ s, me, checks, ahead, readOnly }: { s: Shipment; me: Me; checks: AgencyCheck[]; ahead: boolean; readOnly?: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const groups = byDocument(checks);
  const wrong = groups.filter((g) => worst(g) === "fail" || worst(g) === "warn");
  const coming = groups.filter((g) => worst(g) === "pending");
  // the documents in order (the goods themselves only say something when something is wrong with them)
  const fine = groups.filter((g) => worst(g) === "pass" && !!g.doc);
  const asked = (g: About) => askedFor(s, me.org.id, g.doc);
  const toAsk = readOnly ? [] : wrong.filter((g) => g.doc && !asked(g));
  const [by, setBy] = useState("");
  const askAll = () => askDocuments(me.actor, s.id, toAsk.map((g) => {
    const said = g.checks.filter((c) => c.state === "fail" || c.state === "warn");
    const en = said.map((c) => c.detail.en).join("; "), ar = said.map((c) => c.detail.ar).join("؛ ");
    // a certificate is replaced by whoever issued it; the supplier's own papers are amended
    const please = reissuedByIssuer(g.doc!)
      ? { en: "Please send a replacement from the authority that issued it", ar: "يرجى إرسال نسخة بديلة من الجهة التي أصدرتها" }
      : { en: "Please send an amended one", ar: "يرجى إرسال نسخة معدّلة" };
    return { type: g.doc!, text: ahead
      ? { en: `${en}. ${please.en} before the goods arrive.`, ar: `${ar}. ${please.ar} قبل وصول البضاعة.` }
      : { en: `${en}. ${please.en}.`, ar: `${ar}. ${please.ar}.` } };
  }), byOf(by));
  const names = (gs: About[]) => gs.map((g) => L(g.name)).join(tx(", ", "، "));
  return (
    <div className="space-y-3">
      {wrong.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface-solid">
          {wrong.map((g) => {
            const q = asked(g);
            return (
              <li key={g.key} className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  {worst(g) === "fail" ? <CircleX className="size-4 shrink-0 text-bad" /> : <TriangleAlert className="size-4 shrink-0 text-warn" />}
                  <span className="min-w-0 flex-1 font-medium text-fg">{L(g.name)}</span>
                  {q ? <span className="shrink-0 text-[12px] text-muted">{tx(`Requested ${fmtDate(q.at, "en")}`, `طُلب ${fmtDate(q.at, "ar")}`)}</span>
                    : !g.doc && <span className="shrink-0 text-[12px] text-muted">{tx("Can't be corrected on paper", "لا يُصحَّح بمستند")}</span>}
                </div>
                <ul className="mt-1 space-y-0.5 ps-6">
                  {g.checks.filter((c) => c.state === "fail" || c.state === "warn").map((c) => <li key={c.key} className={c.state === "fail" ? "text-bad" : "text-warn"}><WithRefs text={L(c.detail)} /></li>)}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
      {coming.length > 0 && <p className="flex items-start gap-2 text-muted"><CircleDashed className="mt-0.5 size-4 shrink-0 text-faint" /><span>{tx("Not sent yet: ", "لم تُرسل بعد: ")}{names(coming)}</span></p>}
      {fine.length > 0 && <p className="flex items-start gap-2 text-muted"><CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /><span>{tx("In order: ", "سليمة: ")}{names(fine)}</span></p>}
      {toAsk.length > 0 && <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><button onClick={askAll} className={cx(btn.primary, "w-full sm:w-auto")}>{toAsk.length === 1 ? tx(`Ask for ${reissuedByIssuer(toAsk[0].doc!) ? "a" : "an"} ${lowerFirst(againName(toAsk[0].doc!).en)}`, `اطلبوا ${againName(toAsk[0].doc!).ar}`) : tx(`Ask for the ${toAsk.length} documents again`, `اطلبوا المستندات مجدداً (${toAsk.length})`)}</button>
        <AnswerBy id="agency-by" value={by} onChange={setBy} /></div>}
      <div><More show={tx(`What Sila checked (${checks.length})`, `ما فحصته صلة (${checks.length})`)} hide={tx("Hide", "إخفاء")}><div className="my-2"><CheckRows checks={checks} /></div></More></div>
    </div>
  );
}

/**
 * The agency's work on a shared file, as steps: check the documents against its rules before the goods land, plan
 * what happens on arrival, decide the importer's warehouse request if there is one, and record the outcome its own
 * system decided. Planning doesn't wait for the documents, so more than one step can be in hand at once.
 */
export function AgencySteps({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [editingPlan, setEditingPlan] = useState(false);
  const st = me.st;
  const side = s.agencies?.[me.org.id];
  const checks = agencyChecks(st, s, me.org);
  const sum = checkSummary(checks);
  const released = releaseOf(s, me.org);
  const before = isOpenForAgency(s, me.org.id) && !released;
  // what the agency's outcome usually waits for (procedure.ts): the goods here. The decision is the agency's: it may
  // record it before, and the file records what was open
  const toDecide = outcomeBlockers(st, s, me.org.id, "-");
  const who = (p?: string) => L(st.people[p ?? ""]?.name ?? { en: "", ar: "" });
  const day = (iso: string) => fmtDate(iso, lang);
  const o = side?.outcome;
  // a re-test isn't the outcome yet: the agency records another once the result is in
  const final = o && finalFor(me.org, o.kind) ? o : undefined;
  const relDoc = released?.doc ? st.docs[released.doc] : undefined;
  // what the agency asked for and is still owed, and the problems it hasn't asked about yet
  const owed = s.checklist.filter((i) => i.question && isOpen(i) && s.customs.questions.some((q) => q.id === i.question && q.org === me.org.id));
  const unasked = byDocument(checks).filter((g) => worst(g) === "fail" && (!g.doc || !askedFor(s, me.org.id, g.doc)));
  const owing = [...new Set(owed.map((i) => L(st.orgs[i.owner]?.short ?? { en: "", ar: "" })))].join(tx(" and ", " و"));
  // a body without its own scheme here has no plan step: it decides in its own system
  const plans = (agencyScope(me.org)?.paths.length ?? 0) > 0;
  const now = useNow();

  // where the file stands for the agency, in one line
  const status = final ? tx(`${L(outcomeName(me.org, final.kind)).split(":")[0]} on ${fmtDate(final.at, "en")} · ${final.ref}`, `${L(outcomeName(me.org, final.kind)).split(":")[0]} في ${fmtDate(final.at, "ar")} · ${final.ref}`)
    // a release under undertaking or a re-test stands until the final outcome, even recorded before the goods arrived
    : o ? tx(`${L(outcomeName(me.org, o.kind))} (${o.ref}). The final outcome is decided in your system; you may record it here`, `${L(outcomeName(me.org, o.kind))} (${o.ref}). تُقرَّر النتيجة النهائية في نظامكم، ويمكنكم تسجيلها هنا`)
    : !toDecide.length ? (s.declaration.finalNo ?? s.declaration.tempNo) ? tx(`Filed in the customs system as ${(s.declaration.finalNo ?? s.declaration.tempNo)}. The outcome is decided in your system; you may record it here`, `قُدّم في النظام الجمركي برقم ${(s.declaration.finalNo ?? s.declaration.tempNo)}. تُقرَّر النتيجة في نظامكم، ويمكنكم تسجيلها هنا`) : tx("Arrived. The outcome is decided in your system; you may record it here", "وصلت البضاعة. تُقرَّر النتيجة في نظامكم، ويمكنكم تسجيلها هنا")
    : before && sum.fail && unasked.length ? tx(`${sum.fail} problem${sum.fail === 1 ? "" : "s"} in the documents: ask for them to be put right before arrival`, `${arProblems(sum.fail)} في المستندات: اطلبوا تصحيحها قبل الوصول`)
    : before && owed.length ? tx(`Documents requested: waiting on ${owing}, due ${fmtDate(owed[0].dueAt!, "en")}`, `طُلبت المستندات: بانتظار ${owing}، الموعد ${fmtDate(owed[0].dueAt!, "ar")}`)
    : before && plans && !side?.plan ? (hasArrived(s, now) ? tx("To plan", "للتخطيط") : s.eta ? tx(`To plan before arrival on ${fmtDate(s.eta, "en")}`, `للتخطيط قبل الوصول في ${fmtDate(s.eta, "ar")}`) : tx("To plan before arrival", "للتخطيط قبل الوصول"))
    : before && !side?.checked ? (sum.pending ? tx(`Waiting for ${sum.pending} document${sum.pending === 1 ? "" : "s"}`, `بانتظار ${arDocsOf(sum.pending)}`) : tx("Documents to sign off", "مستندات للمراجعة"))
    : s.eta && hasArrived(s, now) ? tx(`Arrived on ${fmtDate(s.eta, "en")}${side?.booked ? ` · ${BOOKING[side.booked.kind].en} on ${fmtDate(side.booked.on, "en")}` : ""}`, `وصلت في ${fmtDate(s.eta, "ar")}${side?.booked ? ` · ${BOOKING[side.booked.kind].ar} في ${fmtDate(side.booked.on, "ar")}` : ""}`)
    : s.eta ? tx(`Ready for arrival on ${fmtDate(s.eta, "en")}`, `جاهز للوصول في ${fmtDate(s.eta, "ar")}`) : tx("Ready for arrival", "جاهز للوصول");

  const ahead = before && !hasArrived(s, now);
  const yours = s.checklist.filter((i) => i.doc && seesDoc(me.st, s, me.org.id, i.doc)).map((i) => docOn(s, i.type));
  const allChecks = <More show={tx(`What Sila checked (${checks.length})`, `ما فحصته صلة (${checks.length})`)} hide={tx("Hide", "إخفاء")}><div className="my-2"><CheckRows checks={checks} /></div></More>;
  const steps: Step[] = [
    side?.checked ? {
      name: tx("Check the documents", "مراجعة المستندات"), done: tx("Documents checked", "رُوجعت المستندات"), state: "done",
      meta: <><span className="block">{who(side.checked.by)} · {fmtDate(side.checked.at, lang, true)}</span>{checks.length > 0 && allChecks}</>,
    } : before ? {
      name: tx("Check the documents", "مراجعة المستندات"), state: "current",
      body: <>
        {checks.length ? <DocumentCheck s={s} me={me} checks={checks} ahead={ahead} /> : <p className="text-muted">{yours.length
          // a body whose rules Sila doesn't check: the documents it has on the file, to check in its own terms
          ? tx(`Yours to check, under Documents: ${yours.map((x) => x.en).join(", ")}.`, `للمراجعة، في المستندات: ${yours.map((x) => x.ar).join("، ")}.`)
          : tx("Nothing to check on the documents for these goods.", "لا شيء يُفحص في مستندات هذه البضاعة.")}</p>}
        {!sum.fail && !sum.pending && <button onClick={() => markAgencyChecked(me.actor, s.id)} className={cx(btn.primary, "w-full sm:w-auto")}><CheckCheck className="size-4" />{tx("Mark the documents checked", "علّموا المستندات مراجَعةً")}</button>}
        {(sum.fail > 0 || sum.pending > 0) && <p className="text-[12px] text-faint">{sum.fail ? tx("You mark them checked once they're put right.", "تعلّمونها مراجَعةً بعد تصحيحها.") : tx("You mark them checked once they're all in.", "تعلّمونها مراجَعةً بعد وصولها كلها.")}</p>}
      </>,
    } : {
      name: tx("Check the documents", "مراجعة المستندات"), state: "skipped",
      meta: <><span className="block">{released ? tx("Not checked here before your certificate was issued", "لم تُراجع هنا قبل إصدار شهادتكم") : tx("Not checked before the declaration", "لم تُراجع قبل تقديم البيان")}</span>{allChecks}</>,
    },
    ...(!plans ? [] : [side?.plan && !editingPlan ? {
      name: tx("Plan on arrival", "الخطة عند الوصول"), done: tx("Planned", "خُطّط لها"), state: "done" as const,
      meta: <>
        <span className="block font-medium text-fg">{L(pathName(me.org, side.plan.path))}</span>
        <span className="block">{side.booked && <>{L(BOOKING[side.booked.kind])} {tx("on", "في")} {day(side.booked.on)} · {L(side.booked.place)} · </>}{who(side.plan.by)} · {tx("the importer and broker see it", "يراه المستورد والمخلّص")}</span>
        {/* the arrival moved past the day planned: the goods aren't there on it */}
        {before && side.booked && s.eta && kwDayOf(side.booked.on) < kwDayOf(s.eta) && <span className="block font-medium text-warn">{tx(`The goods now arrive on ${fmtDate(s.eta, "en")}, after this day.`, `تصل البضاعة الآن في ${fmtDate(s.eta, "ar")}، بعد هذا اليوم.`)}</span>}
        {before && <button onClick={() => setEditingPlan(true)} className="mt-1 text-[12.5px] font-medium text-accent-text hover:underline">{tx("Change the plan", "غيّروا الخطة")}</button>}
      </>,
    } : before && (side?.checked || editingPlan || !ahead) ? {
      name: tx("Plan on arrival", "الخطة عند الوصول"), state: "current",
      body: <PlanForm s={s} me={me} onDone={() => setEditingPlan(false)} onCancel={side?.plan ? () => setEditingPlan(false) : undefined} />,
    } : before ? {
      // one step at a time: the plan follows the documents, unless the agency plans ahead of them
      name: tx("Plan on arrival", "الخطة عند الوصول"), state: "later" as const,
      hint: <>{tx("Once the documents are checked.", "بعد مراجعة المستندات.")} <button onClick={() => setEditingPlan(true)} className="font-medium text-accent-text hover:underline">{tx("Plan now", "خطّط الآن")}</button></>,
    } : { name: tx("Plan on arrival", "الخطة عند الوصول"), state: "skipped" as const, meta: released ? tx("Your certificate was issued: nothing to plan", "صدرت شهادتكم: لا شيء للتخطيط") : tx("Not planned before the declaration", "لم يُخطط قبل تقديم البيان") }] as Step[]),
    final ? {
      name: tx("Outcome", "النتيجة"), done: L(outcomeName(me.org, final.kind)), state: "done",
      meta: <>{tx("decided in your system", "صدر في نظامكم")} · <span className="ltr font-mono">{final.ref}</span> · {who(final.by)} · {day(final.at)}{final.note ? ` · ${final.note}` : ""}{relDoc && relDoc.number !== final.ref && <span className="block">{L(released!.label)} {tx("issued", "صدر")} · <span className="ltr font-mono">{relDoc.number}</span></span>}</>,
    } : !toDecide.length ? { name: tx("Outcome", "النتيجة"), state: "current", body: <>
      {o && <p className="text-muted">{L(outcomeName(me.org, o.kind))} · <span className="ltr font-mono">{o.ref}</span> · {day(o.at)}</p>}
      <OutcomeForm s={s} me={me} />
    </> }
    : !stopping(toDecide).length ? { name: tx("Outcome", "النتيجة"), state: "later", hint: <>
      {o && <span className="block text-fg">{L(outcomeName(me.org, o.kind))} · <span className="ltr font-mono">{o.ref}</span> · {day(o.at)}</span>}
      <EarlyOutcome s={s} me={me} open={flags(toDecide)} />
    </> }
    : { name: tx("Outcome", "النتيجة"), state: "later", hint: L(toDecide[0].reason) },
  ];
  return (
    <>
      <StepList title={tx("Steps", "الخطوات")} status={status} steps={steps} />
    </>
  );
}

/**
 * The plan for the goods on arrival: Sila suggests one from the risk (food) or the inspection report and the product
 * class (KUCAS goods); the inspector decides it, with the day and place expected, and the importer and broker see it.
 * The appointment itself is made in the agency's own system.
 */
function PlanForm({ s, me, onDone, onCancel }: { s: Shipment; me: Me; onDone: () => void; onCancel?: () => void }) {
  const { L, lang } = useT();
  const tx = useTx();
  const side = s.agencies?.[me.org.id];
  const call = suggestPath(me.st, s, me.org);
  const paths = agencyScope(me.org)?.paths ?? [];
  const [path, setPath] = useState<AgencyPath>(side?.plan?.path ?? call?.path ?? paths[0]);
  const places = placesFor(s, path);
  const [day, setDay] = useState(() => kwDayOf(side?.booked?.on ?? s.eta));
  const [place, setPlace] = useState(() => Math.max(0, places.findIndex((p) => p.en === side?.booked?.place.en)));
  // the rule's plan, confirmed in one press; another plan, the one the agency set in its own system, is recorded under "Your system set another plan"
  const [choosing, setChoosing] = useState(!call?.path || !!side?.plan);
  const booking = needsBooking(me.org, path);
  // the plan stands without a day: the day is added once the arrival date is known
  const save = (p: AgencyPath) => { planAgency(me.actor, s.id, p, needsBooking(me.org, p) && day ? { on: homeAt(day, "09:00"), place: places[place] } : undefined); onDone(); };
  const reasons = (rs: { text: Bi; cite: Cite[] }[] | undefined, tone?: "bad") => <Reasons rs={rs} tone={tone} />;
  const how = <AllRules me={me} call={call} />;
  const hasRules = (PLAN_RULES[authority(me.org)] ?? []).length > 0 || !!call?.always?.length;
  const missing = <Missing call={call} />;
  const why = <Why call={call} />;
  // the goods can't come in: nothing to plan
  if (call && !call.path) return <div className="space-y-3"><NoEntry call={call} />{missing}{why}{how}</div>;
  const or = <Or me={me} call={call} />;
  if (call?.path && !choosing) {
    const book = needsBooking(me.org, call.path) || (!!call.alt && needsBooking(me.org, call.alt));
    return (
      <div className="space-y-3">
        {/* the plan once, in the law's words; whether the law requires it, and where; then when and where it happens */}
        <div className="rounded-xl bg-accent-soft px-3 py-2.5">
          <div className="font-medium text-fg">{L(call.required ?? pathName(me.org, call.path))}</div>
          <div className="mt-0.5 text-[12.5px] text-muted">{call.set ? tx("Required by law", "مطلوب قانوناً") : tx("Default under the law", "الخطة الافتراضية بموجب القانون")} · <Cites cs={call.cite} /></div>
          {book && <div className="mt-0.5 text-muted">{day ? <>{tx("Expected", "المتوقع")} {fmtDate(homeAt(day, "09:00"), lang)} · {L(places[place])}</> : tx("The day is added once the arrival date is known", "يُضاف اليوم عند معرفة موعد الوصول")}</div>}
        </div>
        {missing}
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => save(call.path!)} className={btn.primary}><CalendarCheck className="size-4" />{call.set ? tx("Confirm the plan", "أكّدوا الخطة") : L(pathName(me.org, call.path)).split(/[;؛،]/)[0]}</button>
          {call.alt && !call.set && <button onClick={() => save(call.alt!)} className={btn.secondary}>{L(pathName(me.org, call.alt)).split(/[;؛،]/)[0]}</button>}
          {/* the agency decides in its own system: what it set there is recorded, whatever the rules give */}
          {call.set && <button onClick={() => setChoosing(true)} className={btn.ghost}>{tx("Your system set another plan", "حدّد نظامكم خطة أخرى")}</button>}
        </div>
        {or}
        {(!!call.triggers?.length || hasRules) && (
          <More show={tx("Why this plan", "لماذا هذه الخطة")} hide={tx("Hide", "إخفاء")}>
            <div className="my-2 space-y-3">
              {!!call.triggers?.length && reasons(call.triggers)}
              {how}
            </div>
          </More>
        )}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {missing}
      {call?.path && <p className="text-muted">{call.set ? tx("Required by law", "مطلوب قانوناً") : tx("Default under the law, unless the condition below applies", "الخطة الافتراضية بموجب القانون، ما لم ينطبق الشرط أدناه")}: <span className="font-medium text-fg">{L(call.required ?? pathName(me.org, call.path))}</span> <Cites cs={call.cite} /></p>}
      {or}
      {call?.path && call.set && <p className="text-muted">{tx("Record the plan your system set.", "سجّلوا الخطة التي حددها نظامكم.")}</p>}
      {why}
      <fieldset className="space-y-1.5">
        <legend className={label}>{tx("On arrival", "عند الوصول")}</legend>
        {paths.map((p) => (
          <label key={p} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border bg-surface-solid px-3 py-2", path === p ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="plan" checked={path === p} onChange={() => setPath(p)} className="size-4" />
            <span className="text-[13px]">{L(pathName(me.org, p))}</span>
          </label>
        ))}
      </fieldset>
      {booking && (
        <div className="flex flex-wrap items-end gap-2">
          <div><label htmlFor="ag-day" className={label}>{tx("Expected on", "الموعد المتوقع")}</label><input id="ag-day" type="date" value={day} min={s.eta ? kwDayOf(s.eta) : undefined} onChange={(e) => setDay(e.target.value)} className={cx(field, "w-auto py-2")} /></div>
          <div className="min-w-0 flex-1"><label htmlFor="ag-place" className={label}>{tx("Where", "المكان")}</label>
            <select id="ag-place" value={place} onChange={(e) => setPlace(Number(e.target.value))} className={cx(field, "py-2")}>{places.map((p, i) => <option key={i} value={i}>{L(p)}</option>)}</select></div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => save(path)} className={btn.primary}><CalendarCheck className="size-4" />{tx("Save the plan", "احفظوا الخطة")}</button>
        {(onCancel || (call?.path && !side?.plan)) && <button onClick={() => (onCancel ? onCancel() : setChoosing(false))} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button>}
      </div>
      {how}
    </div>
  );
}

type Call = ReturnType<typeof suggestPath>;
/** Reasons the rules give, each with its law. */
function Reasons({ rs, tone }: { rs?: { text: Bi; cite: Cite[] }[]; tone?: "bad" }) {
  const { L } = useT();
  if (!rs?.length) return null;
  return (
    <ul className={cx("space-y-1.5 text-[12.5px]", tone === "bad" ? "text-bad" : "text-fg")}>
      {rs.map((r, i) => <li key={i}><span className="first-letter:uppercase">{L(r.text)}</span> <Cites cs={r.cite} /></li>)}
    </ul>
  );
}
/** Every rule that sets the agency's plan, in order, and what applies to every consignment, on demand. */
function AllRules({ me, call }: { me: Me; call: Call }) {
  const { L } = useT();
  const tx = useTx();
  const rules = PLAN_RULES[authority(me.org)] ?? [];
  if (!rules.length && !call?.always?.length) return null;
  return (
    <More show={tx("All the rules", "كل القواعد")} hide={tx("Hide", "إخفاء")}>
      {!!call?.always?.length && (
        <div className="my-2">
          <div className="mb-1 text-[12px] font-medium text-muted">{tx("On every consignment, whatever the plan", "على كل إرسالية، أياً كانت الخطة")}</div>
          <Reasons rs={call.always} />
        </div>
      )}
      <ol className="my-2 divide-y divide-line rounded-lg border border-line bg-surface-solid text-[12.5px]">
        {rules.map((r, i) => (
          <li key={i} className="px-3 py-2">
            <div className="text-fg">{L(r.when)} <span className="text-muted">{tx("→", "←")} {L(r.then)}</span></div>
            <Cites cs={r.cite} />
          </li>
        ))}
      </ol>
      <p className="text-[12px] text-faint">{tx("The first rule that applies sets the plan.", "أول قاعدة تنطبق تحدد الخطة.")}</p>
    </More>
  );
}
/** What's missing comes first: the plan is what it therefore takes. */
function Missing({ call }: { call: Call }) {
  const tx = useTx();
  if (!call?.seizure?.length) return null;
  return <div className="rounded-xl bg-bad-soft px-3 py-2.5"><div className="mb-1 text-[12px] font-medium text-bad">{tx("Missing: the consignment may be held until it is put right", "ناقص: قد تُحجز الإرسالية حتى يُصحَّح")}</div><Reasons rs={call.seizure} tone="bad" /></div>;
}
function Why({ call }: { call: Call }) {
  const tx = useTx();
  if (!call?.triggers?.length) return null;
  return <div><div className="mb-1 text-[12px] font-medium text-muted">{tx("Why, on this file", "السبب في هذا الملف")}</div><Reasons rs={call.triggers} /></div>;
}
/** The goods can't come in: nothing to plan. */
function NoEntry({ call }: { call: NonNullable<Call> }) {
  const { L } = useT();
  return <div className="rounded-xl bg-bad-soft px-3 py-2.5 text-bad"><div className="font-medium">{L(call.required ?? call.why)}</div><Cites cs={call.cite} /></div>;
}
/** The condition under which the rules allow the other plan. */
function Or({ me, call }: { me: Me; call: Call }) {
  const { L } = useT();
  const tx = useTx();
  if (!call?.path || call.set || !call.alt || !call.altWhen) return null;
  return <p className="text-[12.5px] text-muted"><span className="font-medium text-fg">{tx("Or", "أو")} {L(pathName(me.org, call.alt)).split(/[;؛،]/)[0].toLowerCase()}</span>: {L(call.altWhen.text)} <Cites cs={call.altWhen.cite} /></p>;
}

/**
 * The file as the agency's desk shows it while agencies only view on Sila (env.ts): its decision as the broker recorded
 * it from the agency's notice, Sila's checks on the documents it reads, and the plan its rules give for arrival. The
 * agency decides in its own system.
 */
export function AgencyReview({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const st = me.st;
  const checks = agencyChecks(st, s, me.org);
  const sum = checkSummary(checks);
  const body = authority(me.org);
  const end = endingOf(st, s, now);
  const decision = end.find((x) => x.id === `decision:${body}`), hold = end.find((x) => x.id === `hold:${body}`);
  const call = suggestPath(st, s, me.org);
  const plans = (agencyScope(me.org)?.paths.length ?? 0) > 0;
  const filed = s.declaration.finalNo ?? s.declaration.tempNo;
  const who = (org?: string) => L(st.orgs[org ?? ""]?.short ?? { en: "", ar: "" });
  const yours = s.checklist.filter((i) => i.doc && seesDoc(st, s, me.org.id, i.doc)).map((i) => docOn(s, i.type));
  const rec = decision?.state === "done" ? decision.rec : undefined;
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={tx("Decision", "القرار")} sub={rec
          ? <>{L(rec.what ?? decision!.done)}{rec.ref && <> · <span className="ltr font-mono">{rec.ref}</span></>} · {fmtDate(rec.on, lang)}</>
          : filed ? tx(`Filed in the customs system as ${filed}`, `قُدّم في النظام الجمركي برقم ${filed}`)
          : s.eta ? hasArrived(s, now) ? tx(`Arrived on ${fmtDate(s.eta, "en")}`, `وصلت في ${fmtDate(s.eta, "ar")}`) : tx(`Arrives on ${fmtDate(s.eta, "en")}`, `تصل في ${fmtDate(s.eta, "ar")}`)
          : tx("Arrival date not known yet", "لم يُعرف موعد الوصول بعد")} />
        <div className="space-y-2 px-5 py-4 text-[13px]">
          <p className="text-muted">{rec
            ? tx(`Recorded by ${who(rec.org)} from your notice.`, `سجّلها ${partAr(s, rec.org, st.orgs[rec.org ?? ""]?.kind)} ${who(rec.org)} من إشعاركم.`)
            : tx("You decide in your own system. The broker records your decision here, with its reference, from your notice.", "تبتّون في نظامكم، ويسجّل المخلّص قراركم هنا بمرجعه من إشعاركم.")}</p>
          {hold && <p><span className="font-medium text-fg">{L(hold.state === "done" ? hold.done : hold.name)}</span>{hold.rec?.ref && <> · <span className="ltr font-mono">{hold.rec.ref}</span></>}{hold.state !== "done" && hold.hint && <span className="text-muted"> · {L(hold.hint)}</span>}</p>}
        </div>
      </Card>
      <Card>
        <CardHeader title={tx("Documents", "المستندات")} sub={sum.fail ? tx(`${sum.fail} problem${sum.fail === 1 ? "" : "s"}`, arProblems(sum.fail)) : sum.pending ? tx(`Waiting for ${sum.pending} document${sum.pending === 1 ? "" : "s"}`, `بانتظار ${arDocsOf(sum.pending)}`) : checks.length ? tx("In order", "سليمة") : undefined} />
        <div className="px-5 py-4 text-[13px]">
          {checks.length ? <DocumentCheck s={s} me={me} checks={checks} ahead={false} readOnly />
            : <p className="text-muted">{yours.length ? tx(`On the file: ${yours.map((x) => x.en).join(", ")}.`, `في الملف: ${yours.map((x) => x.ar).join("، ")}.`) : tx("Nothing to check on the documents for these goods.", "لا شيء يُفحص في مستندات هذه البضاعة.")}</p>}
        </div>
      </Card>
      {plans && call && (
        <Card>
          <CardHeader title={tx("Arrival plan", "خطة الوصول")} sub={call.path ? (call.set ? tx("Required by law", "مطلوب قانوناً") : tx("Default under the law", "الخطة الافتراضية بموجب القانون")) : undefined} />
          <div className="space-y-3 px-5 py-4 text-[13px]">
            {call.path ? <div className="font-medium text-fg">{L(call.required ?? pathName(me.org, call.path))} <Cites cs={call.cite} /></div> : <NoEntry call={call} />}
            <Missing call={call} />
            <Or me={me} call={call} />
            <Why call={call} />
            <AllRules me={me} call={call} />
          </div>
        </Card>
      )}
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
            const risk = regimeOf(me.org)?.scheme === "food" ? lineRisk(me.st, s, l, me.org) : undefined;
            const packed = plLines.find((x) => x.hs === l.hs);
            return (
              <li key={i} className="px-5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"><span className="text-[13.5px] font-medium">{L(l.desc)}</span><span className="ltr font-mono text-[12px] text-muted">{l.hs}</span></div>
                <div className="mt-0.5 text-[12px] text-muted"><Flag cc={l.origin ?? s.origin.country} /> {l.qty.toLocaleString("en")} {l.unit}{l.grossKg > 0 ? ` · ${l.grossKg.toLocaleString("en")} kg` : ""}{l.model ? ` · ${l.model}` : ""}{kw && kw.agencies.length ? ` · ${agencyNames(kw.agencies).map(L).join(tx(", ", "، "))}` : ""}</div>
                {packed?.batch && <div className="text-[12px] text-muted">{tx("Batch", "التشغيلة")} <span className="ltr font-mono">{packed.batch}</span>{packed.produced ? ` · ${tx("made", "الإنتاج")} ${fmtDate(packed.produced, lang)}` : ""}{packed.expires ? ` · ${tx("expires", "الانتهاء")} ${fmtDate(packed.expires, lang)}` : ""}</div>}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px]">{risk
                  ? <><Badge tone={risk.risk === "high" ? "bad" : risk.risk === "medium" ? "warn" : "neutral"}>{L(RISK[risk.risk])}</Badge><span className="text-muted first-letter:uppercase">{L(risk.reason)}</span></>
                  : regimeOf(me.org)?.scheme === "conformity" && <span className="text-muted">{L(CLASS[kucasClass(l.hs)])}</span>}</div>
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
  // (asking the broker is an act: only where agencies act on Sila)
  const acts = agencyActs(me.st, me.actor, s);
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
            {consignment.missing ? <MissingProof p={consignment.missing} q={asked(consignment.missing.doc)} onAsk={acts ? () => ask(consignment.missing!, b("shipment", "الشحنة")) : undefined} />
              : consignment.onFile && <OnFileProof p={consignment.onFile} />}
          </li>
        )}
        {groups.map(({ group, lines, missing, onFile, testing, tests }) => (
          <li key={group.id} className="px-5 py-4 text-[13px]">
            <div className="font-semibold">{L(group.goods)}</div>
            <ul className="mt-2 space-y-2">
              {/* what comes inside the shipment's missing report is asked for there, once */}
              {missing.map((p, i) => <li key={`m${i}`}><MissingProof p={p} q={asked(p.doc)} onAsk={!acts || consignment?.missing?.doc === p.doc ? undefined : () => ask(p, group.goods)} /></li>)}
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
                        <span className="min-w-0 flex-1 basis-56 text-fg">{L(t.what)}</span>{t.cite ? <Cites cs={t.cite} className="min-w-0" /> : <span className="ltr min-w-0 text-muted">{t.basis}</span>}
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
        : <button type="button" onClick={onAsk} className={cx(btn.secondary, "shrink-0 px-2.5 py-1 text-[12.5px]")}>{tx("Ask the broker", "اطلبوا من المخلّص")}</button>)}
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
      <CardHeader title={tx("Access log", "سجل الاطلاع")} count={views.length} action={<FileText className="size-4 text-faint" />} />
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
          {[side.plan && `${L(o.short)}: ${L(pathName(o, side.plan.path)).split(/[;؛،]/)[0]}`,
            side.booked && tx(`${BOOKING[side.booked.kind].en} expected ${fmtDate(side.booked.on, "en")}, ${side.booked.place.en}`, `${BOOKING[side.booked.kind].ar} متوقعة ${fmtDate(side.booked.on, "ar")}، ${side.booked.place.ar}`),
            side.checked && tx(`${o.short.en} checked the documents`, `راجعت ${o.short.ar} المستندات`)]
            .filter(Boolean).join(" · ")}
        </div>
      ))}
    </>
  );
}

/**
 * Every agency whose release the goods need, and where it stands: for the importer and the broker what it plans and
 * when, and for customs too, whose release of the goods follows the agencies' (the declaration is held for them).
 * An agency that hasn't acted yet is listed all the same.
 */
export function AgenciesCard({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const measures = measuresFor(me.st, s);
  const needed = Object.values(me.st.orgs).filter((o) => o.kind === "agency" && !o.removed && forAgency(me.st, s, o)).map((o) => o.id);
  const ids = [...new Set([...needed, ...Object.keys(s.agencies ?? {}), ...measures.map((m) => m.org)])];
  const sides = ids.map((id) => ({ o: me.st.orgs[id], side: s.agencies?.[id] ?? { views: [] }, ms: measures.filter((m) => m.org === id) })).filter((x) => x.o);
  // the bodies the tariff names that the file doesn't reach on Sila: they decide on the declaration in their own systems
  const off = deciders(me.st, s).filter((d) => !d.org || !sides.some((x) => x.o.id === d.org!.id));
  if (!atCustoms(s) || (!sides.length && !off.length)) return null;
  // (no agency in the MVP: none on Sila, and none on the trade's, the broker's or customs' screens)
  if (!agenciesOn()) return null;
  const customs = me.ws === "customs";
  // each body's decision as the file holds it: from its desk, or as the broker or the importer recorded it from its notice
  const bodies = deciders(me.st, s);
  const decided = (o: { id: string }) => { const x = bodies.find((d) => d.org?.id === o.id); return x ? decisionOf(me.st, s, x) : undefined; };
  return (
    <Card>
      <CardHeader title={tx("Agencies", "الجهات الرقابية")} count={sides.length + off.length} sub={customs ? tx("Their release comes before customs releases the goods", "يسبق إفراجُها إفراجَ الجمارك عن البضاعة") : undefined} />
      <ul className="divide-y divide-line">
        {sides.map(({ o, side, ms }) => {
          const release = agencyItems(s, o).approvals[0], dec = decided(o);
          const status = dec ? <Badge tone={isRefusal(dec.kind) ? "bad" : dec.kind === "released" ? "ok" : "warn"}>{L(outcomeName(o, dec.kind)).split(":")[0]}</Badge>
            : side.plan ? <Badge tone="neutral">{tx("Planned", "مخطط لها")}</Badge>
              // a body without a plan step here: nothing to badge until it decides
              : agencyScope(o)?.paths.length ? <Badge tone="warn">{tx("Not planned yet", "لم يُخطط بعد")}</Badge> : null;
          return (
            <li key={o.id} className="space-y-1.5 px-5 py-3.5 text-[12.5px]">
              <div className="flex items-center justify-between gap-2"><span className="text-[13px] font-semibold">{L(govName(o))}{release && <span className="font-normal text-muted"> · {L(release.label)}</span>}</span>{status}</div>
              {ms.map((m) => <p key={m.id} className={cx("flex items-start gap-1.5", m.action === "ban" ? "font-medium text-bad" : "text-fg")}><ShieldBan className="mt-0.5 size-3.5 shrink-0" /><span>{L(measureText(me.st, m))} <span className="ltr font-mono text-[12px] text-muted">{m.ref}</span></span></p>)}
              {/* the badge names the outcome; what follows its colon ("re-export within 30 days") is said here */}
              {dec && <p className="text-muted">{tx("Decided in its own system", "صدر في نظامها")}{(([, ...r]) => r.length ? `: ${r.join(":").trim()}` : "")(L(outcomeName(o, dec.kind)).split(":"))}{dec.ref && <> · <span className="ltr font-mono">{dec.ref}</span></>} · {fmtDate(dec.on, lang)}{dec.note ? ` · ${dec.note}` : ""}
                {/* (recorded from its notice by the broker or the importer: the person, or its company where this desk doesn't see its people) */}
                {dec.from === "record" && (({ en, ar }) => tx(` · recorded by ${en}`, ` · سجّله ${ar}`))(me.st.people[dec.by]?.name ?? me.st.orgs[dec.org]?.short ?? { en: "", ar: "" })}</p>}
              {!dec && side.plan && <p><span className="font-medium">{L(pathName(o, side.plan.path))}</span>{side.booked && <> · {L(BOOKING[side.booked.kind])} {tx("on", "في")} {fmtDate(side.booked.on, lang)} · {L(side.booked.place)}</>}</p>}
              {!dec && side.plan && !customs && <p className="text-muted">{L(planMeaning(o, side.plan.path))}</p>}
              {!dec && <p className="text-muted">{side.checked ? tx("Checked the documents", "راجعت المستندات") : tx("Hasn't checked the documents yet", "لم تراجع المستندات بعد")}</p>}
            </li>
          );
        })}
        {off.map((d) => (
          <li key={d.id} className="space-y-1.5 px-5 py-3.5 text-[12.5px]">
            <div className="text-[13px] font-semibold">{L(d.org ? govName(d.org) : d.name)}</div>
            <p className="text-muted">{tx("Decides on the declaration in its own system", "تبتّ في البيان في نظامها")}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/**
 * The outcome on the goods, decided in the agency's own system and recorded here with its reference: release, re-test,
 * re-export or destruction. A refusal goes on the supplier's record.
 */
/** The agency's outcome before the procedure expects it (the goods not here yet): its own call. */
function EarlyOutcome({ s, me, open }: { s: Shipment; me: Me; open: Blocker[] }) {
  const { L } = useT();
  const tx = useTx();
  const [shown, setShown] = useState(false);
  return (
    <>
      <span className="block">{L(open[0].reason)}</span>
      {!shown ? <button onClick={() => setShown(true)} className={cx(btn.secondary, "mt-2 px-3 py-1.5 text-[12.5px]")}>{tx("Record it now", "سجّلوها الآن")}</button>
        : <div className="mt-2 text-fg"><OutcomeForm s={s} me={me} open={open} /></div>}
    </>
  );
}

function OutcomeForm({ s, me, open = [] }: { s: Shipment; me: Me; open?: Blocker[] }) {
  const { L } = useT();
  const tx = useTx();
  const kinds = outcomesOf(me.org);
  const [kind, setKind] = useState<Outcome | null>(null);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const refused = kind ? isRefusal(kind) : false;
  const exp = me.st.orgs[s.exporter]?.short ?? { en: "the supplier", ar: "المورد" };
  const ready = !!kind && !!ref.trim() && (!refused || !!note.trim());
  return (
    <div className="space-y-2.5">
      <div className="text-[13px] font-medium text-fg">{tx("Record the outcome decided in your system (optional)", "سجّلوا النتيجة الصادرة في نظامكم (اختياري)")}</div>
      <fieldset className="space-y-1.5">
        <legend className="sr-only">{tx("Outcome", "النتيجة")}</legend>
        {kinds.map((k) => (
          <label key={k} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border bg-surface-solid px-3 py-2", kind === k ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="outcome" checked={kind === k} onChange={() => setKind(k)} className="size-4" /><span className="text-[13px]">{L(outcomeName(me.org, k))}</span>
          </label>
        ))}
      </fieldset>
      <div><label htmlFor="out-ref" className={label}>{tx("Reference", "المرجع")}</label><input id="out-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2")} /></div>
      {refused && <div><label htmlFor="out-note" className={label}>{tx("Reason", "السبب")}</label><input id="out-note" value={note} onChange={(e) => setNote(e.target.value)} className={cx(field, "py-2")} placeholder={tx("e.g. Aflatoxins above the limit", "مثال: الأفلاتوكسينات فوق الحد")} /></div>}
      {refused && <p className="text-muted">{regimeOf(me.org)?.scheme === "food"
        ? tx(`A refusal goes on ${owns(exp.en)} record: two make its food high risk (Resolution 6/2023, Art. 6).`, `يُسجَّل الرفض في سجل ${exp.ar}: رفضان يجعلان أغذيته عالية الخطورة (القرار 6/2023، المادة 6).`)
        : tx(`A refusal goes on ${owns(exp.en)} record, shown on its next files.`, `يُسجَّل الرفض في سجل ${exp.ar}، ويظهر في ملفاته التالية.`)}</p>}
      <GoAhead disabled={!ready} open={open} listed={open.length > 0} anyway={tx("Record it anyway", "سجّلوها على أي حال")} onGo={() => kind && recordOutcome(me.actor, s.id, kind, ref, note.trim())} className={btn.primary}>{tx("Record the outcome", "سجّلوا النتيجة")}</GoAhead>
    </div>
  );
}

/** The supplier's consignments this agency refused (its record, which raises the risk), as lines. */
export function SupplierRecord({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const rs = refusals(me.st, s.exporter, me.org.id);
  return (
    <div className="border-t border-line px-5 py-3 text-[12.5px]">
      {rs.length ? <>
        <div className="font-medium text-bad">{tx(`Refused by you ${rs.length === 1 ? "once" : `${rs.length} times`}`, `رفضتم شحناته ${arN(rs.length, ["مرة واحدة", "مرتين", "مرات", "مرة"])}`)}</div>
        <ul className="mt-1 space-y-0.5 text-muted">
          {rs.map((r, i) => <li key={i}>{L(r.goods)} · {fmtDate(r.at, lang)} · {L(outcomeName(me.org, r.outcome))} · <span className="ltr whitespace-nowrap font-mono">{r.ref}</span></li>)}
        </ul>
      </> : <span className="text-muted">{tx("No consignment refused by you.", "لم ترفضوا أي شحنة له.")}</span>}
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
        <span className="flex flex-wrap items-center gap-2"><span className="font-medium">{L(m.product)}</span>{m.lifted ? <Badge tone="ok">{tx("Lifted", "مرفوع")}</Badge> : m.action === "ban" ? <Badge tone="bad">{tx("Suspended", "موقوف")}</Badge> : <Badge tone="warn">{tx("Every consignment sampled", "عينات من كل شحنة")}</Badge>}</span>
        <span className="mt-0.5 block text-muted">{L(measureText(st, m))}</span>
        <span className="block text-[12px] text-faint"><span className="ltr font-mono">{m.ref}</span> · HS <span className="ltr font-mono">{m.hs}</span> · {tx("since", "منذ")} {fmtDate(m.since, lang)}
          {m.lifted && <> · {m.lifted.circular ? tx(`lifted by ${m.lifted.circular.ref}, ${fmtDate(m.lifted.circular.issued ?? m.lifted.at, "en")}`, `رُفع بالتعميم ${m.lifted.circular.ref}، ${fmtDate(m.lifted.circular.issued ?? m.lifted.at, "ar")}`) : tx(`lifted ${fmtDate(m.lifted.at, "en")}`, `رُفع ${fmtDate(m.lifted.at, "ar")}`)}</>}</span>
      </span>
      {action}
    </li>
  );
}
