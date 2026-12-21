"use client";
import { decisionTone, passTone, riskTone } from "@/lib/sila/tones";
import { agencyActs, atCustoms } from "@/lib/sila/policy";
import { addProofText, agencyNoteWords, agencyViewWords, askAgainText, askAgainWords, askedFor, askedOnWords, byDocument, checkedCountWords, decisionRecordWords, docsStandWords, liftedWords, onFileWords, outcomeShort, reportWords, sampleWords, pathShort, placesFor, recordedByWords, refusalRecordWords, refusedTimesWords, requestedOnWords, worst, type About } from "@/lib/sila/agency-words";
import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, CheckCheck, ChevronDown, CircleCheck, CircleDashed, CircleX, FileText, ShieldBan, TriangleAlert } from "lucide-react";
import { fmtDate, fmtNum, homeAt, kwDayOf } from "@/lib/format";
import { containerList } from "@/lib/sila/engine";
import { decisionOf, goodsFor, agencyScope, pathAtStart, agencyChecks, agencyItems, agencyLines, deciders, forAgency, BOOKING, checkSummary, CLASS, isRefusal, kucasClass, lineRisk, measuresFor, measureText, needsBooking, outcomesOf, regimeOf, outcomeDetail, outcomeName, outcomeLaw, measureLaw, pathName, PLAN_RULES, planMeaning, refusals, RISK, sideSharedFor, sidesFor, suggestPath, type AgencyCheck } from "@/lib/sila/agency";
import { docOn, POSTS } from "@/lib/sila/catalog";
import { seesDoc } from "@/lib/sila/view";
import { hasArrived } from "@/lib/sila/engine";
import { flags, outcomeBlockers } from "@/lib/sila/procedure";
import type { Blocker } from "@/lib/sila/refuse";
import { GoAhead } from "./go-ahead";
import type { Me } from "@/lib/sila/me";
import { askDocuments, askQuestion, markAgencyChecked, planAgency, recordOutcome, recordResults, recordSample } from "@/lib/sila/store";
import { agencyNames, lineOf } from "@/lib/sila/tariff";
import { acceptedFor, deskWork, type DeskTest, standingOf, type Proof } from "@/lib/sila/conformity";
import { authority, type Cite, govName } from "@/lib/sila/law";
import { endingOf } from "@/lib/sila/ending";
import { agenciesOn } from "@/lib/sila/env";
import { Cites } from "./law";
import { type Bi, kgIn, unitIn } from "@/lib/i18n";
import type { AgencyTestsCard, TestsCardModel } from "@/lib/sila/conformity";
import type { AgencyPath, ChecklistItem, DocType, Measure, Outcome, Shipment, State } from "@/lib/sila/types";
import { useMe } from "@/lib/sila/me";
import { useT } from "../i18n-provider";
import { Badge, btn, Card, CardHeader, cx, field, Flag, label, More, Select, tap, Btn } from "../ui";
import { AnswerBy, byOf, useNow, useSay, WithRefs } from "./bits";
import { MetaLine, StepList, type Step } from "./steps";
import type { Meta, PageBlock } from "@/lib/sila/page";
import { agencyRowCard } from "@/lib/sila/agency-page";
import { AG_SCREEN_UI } from "@/lib/sila/agency-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { AG_DATA_UI, AG_FILE_UI } from "@/lib/sila/agency-ui";
import { rowDoc, rowDocId } from "@/lib/sila/rows";
import { DateField } from "@/components/date-field";

export { agencyLive, releaseOf } from "@/lib/sila/agency";

/**
 * A file as a row in the agency's lists, in three lines: the goods and when they land; who sends them and where they
 * arrive; and the one thing that matters now (a document problem, still to plan, or the plan).
 */
export function AgencyRow({ s, st, inTodo }: { s: Shipment; st: State; inTodo?: boolean }) {
  const me = useMe();
  const { lang } = useT();
  const L = useSay();
  if (!me) return null;
  const exp = st.orgs[s.exporter];
  // what the row says: the rules core decides (agency-page.ts agencyRowCard)
  const m = agencyRowCard(st, s, me.org, inTodo), tone = { ok: "text-ok", bad: "text-bad", warn: "font-medium text-warn", plain: "text-fg", muted: "text-muted" } as const;
  const marks: React.ReactNode[] = [
    m.problems && <Badge key="f" tone="bad">{L(m.problems)}</Badge>,
    m.mark && <span key="m" className={tone[m.mark.tone]}>{L(m.mark.text)}{m.mark.booked && <span className="text-muted"> · {L(m.mark.booked.kind)} · {fmtDate(m.mark.booked.on, lang)}</span>}</span>,
    m.toCome && <span key="c" className="text-muted">{L(m.toCome)}</span>,
  ].filter(Boolean);
  return (
    <Link href={`/agency/file/?id=${s.id}`} className="block px-5 py-3 hover:bg-surface-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="line-clamp-2 min-w-0 text-[13.5px] font-semibold leading-snug">{L(goodsFor(st, s, me.org))}</span>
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
  const L = useSay();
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

/**
 * The documents as the agency needs to know them: what's wrong with each, in plain words, and one press that asks the
 * importer's side for every correction (one question per document, onto the checklist of whoever sent it). What's still
 * to come and what's in order are one line each; every check and its rule open on demand.
 */
function DocumentCheck({ s, me, checks, ahead, readOnly }: { s: Shipment; me: Me; checks: AgencyCheck[]; ahead: boolean; readOnly?: boolean }) {
  const say = useSay(), L = say;
  const groups = byDocument(checks);
  const wrong = groups.filter((g) => worst(g) === "fail" || worst(g) === "warn");
  const coming = groups.filter((g) => worst(g) === "pending");
  // the documents in order (the goods themselves only say something when something is wrong with them)
  const fine = groups.filter((g) => worst(g) === "pass" && !!g.doc);
  const asked = (g: About) => askedFor(s, me.org.id, g.doc);
  const toAsk = readOnly ? [] : wrong.filter((g) => g.doc && !asked(g));
  const [by, setBy] = useState("");
  // a certificate is replaced by whoever issued it; the supplier's own papers are amended
  const askAll = () => askDocuments(me.actor, s.id, toAsk.map((g) => ({ type: g.doc!, text: askAgainText(g.doc!, g.checks, ahead) })), byOf(by));
  const names = (gs: About[]) => gs.map((g) => L(g.name)).join(say(AG_SCREEN_UI.text));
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
                  {q ? <span className="shrink-0 text-[12px] text-muted">{say(requestedOnWords(q.at))}</span>
                    : !g.doc && <span className="shrink-0 text-[12px] text-muted">{say(AG_SCREEN_UI.canTBeCorrectedOn)}</span>}
                </div>
                <ul className="mt-1 space-y-0.5 ps-6">
                  {g.checks.filter((c) => c.state === "fail" || c.state === "warn").map((c) => <li key={c.key} className={c.state === "fail" ? "text-bad" : "text-warn"}><WithRefs text={L(c.detail)} /></li>)}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
      {coming.length > 0 && <p className="flex items-start gap-2 text-muted"><CircleDashed className="mt-0.5 size-4 shrink-0 text-faint" /><span>{say(AG_SCREEN_UI.notSentYet)}{names(coming)}</span></p>}
      {fine.length > 0 && <p className="flex items-start gap-2 text-muted"><CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" /><span>{say(AG_SCREEN_UI.inOrder)}{names(fine)}</span></p>}
      {toAsk.length > 0 && <div className="flex flex-wrap items-center gap-x-4 gap-y-2"><button onClick={askAll} className={cx(btn.primary, "w-full sm:w-auto")}>{say(askAgainWords(toAsk.map((g) => g.doc!)))}</button>
        <AnswerBy id="agency-by" value={by} onChange={setBy} /></div>}
      <div><More show={say(checkedCountWords(checks.length))} hide={say(AG_SCREEN_UI.hide)}><div className="my-2"><CheckRows checks={checks} /></div></More></div>
    </div>
  );
}

/**
 * The agency's work on a shared file, as steps, drawn from its page's model (agency-page.ts agencyStepList): check the
 * documents against its rules before the goods land, plan what happens on arrival, and record the outcome its own system
 * decided. The model says each step; the screen carries the forms. `onPlan`: open the plan's form, or close it.
 */
export function AgencySteps({ s, me, block, onPlan }: { s: Shipment; me: Me; block: PageBlock; onPlan: (on: boolean) => void }) {
  const say = useSay();
  const st = me.st;
  const side = s.agencies?.[me.org.id];
  // (the checks themselves, and what the outcome's form records was still open: the forms' data)
  const checks = agencyChecks(st, s, me.org), sum = checkSummary(checks);
  const open = flags(outcomeBlockers(st, s, me.org.id, "-"));
  const now = useNow();
  const ahead = !hasArrived(s, now);
  const allChecks = (show: Bi) => <More show={say(show)} hide={say(AG_SCREEN_UI.hide)}><div className="my-2"><CheckRows checks={checks} /></div></More>;
  const lines = (ts?: Bi[]) => ts?.map((t, i) => <p key={i} className="text-muted">{say(t)}</p>);
  // a finished step of the desk's own work opened again: another sample, or a test the laboratory repeated
  const [again, setAgain] = useState<string>();
  const work = deskWork(st, s, me.org);
  const reopen = (key: string, w: Bi) => <button onClick={() => setAgain(key)} className={cx(tap, "mt-1 text-[12.5px] font-medium text-accent-text hover:underline")}>{say(w)}</button>;
  const steps: Step[] = (block.steps ?? []).map((x0) => {
    const x = again === x0.key && x0.state === "done" ? { ...x0, state: "current" as const } : x0;
    const head: Step = { name: say(x.name), done: say(x.done), state: x.state, ...(x.hint ? { hint: say(x.hint) } : {}) };
    const metaOf = (m?: Meta) => m && <span className="block"><MetaLine m={m} /></span>;
    switch (x.key) {
      case "check": return { ...head,
        meta: x.meta && <>{metaOf({ ...x.meta, extra: undefined })}{x.meta.extra && checks.length > 0 && allChecks(x.meta.extra)}</>,
        body: x.state === "current" && <>
          {checks.length > 0 && <DocumentCheck s={s} me={me} checks={checks} ahead={ahead} />}
          {lines(x.text)}
          {!sum.fail && !sum.pending && <button onClick={() => markAgencyChecked(me.actor, s.id)} className={cx(btn.primary, "w-full sm:w-auto")}><CheckCheck className="size-4" />{say(AG_SCREEN_UI.markTheDocumentsChecked)}</button>}
        </> };
      case "plan": return { ...head,
        meta: x.meta && <>
          {x.meta.status && <span className="block font-medium text-fg">{say(x.meta.status)}</span>}
          {metaOf({ ...x.meta, status: undefined })}
          {x.warn && <span className="block font-medium text-warn">{say(x.warn)}</span>}
          {x.state === "done" && x.form && <button onClick={() => onPlan(true)} className={cx(tap, "mt-1 text-[12.5px] font-medium text-accent-text hover:underline")}>{say(AG_SCREEN_UI.changeThePlan)}</button>}
        </>,
        ...(x.state === "later" && x.form ? { hint: <>{x.hint && say(x.hint)} <button onClick={() => onPlan(true)} className={cx(tap, "font-medium text-accent-text hover:underline")}>{say(AG_SCREEN_UI.planNow)}</button></> } : {}),
        body: x.state === "current" && <PlanForm s={s} me={me} onDone={() => onPlan(false)} onCancel={side?.plan ? () => onPlan(false) : undefined} /> };
      case "inspection": return { ...head,
        meta: x.meta && <>{metaOf(x.meta)}<TestList tests={work.inspection} />{x.form && reopen(x.key, AG_SCREEN_UI.recordAgain)}</>,
        body: x.state === "current" && <ResultsForm s={s} me={me} sample={null} tests={work.inspection} onDone={() => setAgain(undefined)} /> };
      case "samples": return { ...head,
        meta: x.meta && <>{metaOf(x.meta)}<SampleList work={work} />{x.form && reopen(x.key, AG_SCREEN_UI.addASample)}</>,
        body: x.state === "current" && <SampleForm s={s} me={me} onDone={() => setAgain(undefined)} /> };
      case "results": return { ...head,
        meta: x.meta && <>{metaOf(x.meta)}<LabResults work={work} />{x.form && reopen(x.key, AG_SCREEN_UI.recordAgain)}</>,
        body: x.state === "current" && <div className="space-y-4">{lines(x.text)}<LabForms s={s} me={me} work={work} all={again === x.key} onDone={() => setAgain(undefined)} /></div> };
      default: return { ...head,
        meta: metaOf(x.meta),
        ...(x.state === "later" && x.form ? { hint: <>{x.hint && <span className="block">{say(x.hint)}</span>}<EarlyOutcome s={s} me={me} open={open} /></> } : {}),
        body: x.state === "current" && <>{lines(x.text)}<OutcomeForm s={s} me={me} /></> };
    }
  });
  return <StepList title={block.title ? say(block.title) : undefined} status={block.line ? say(block.line) : undefined} steps={steps} />;
}

/**
 * The plan for the goods on arrival: Sila suggests one from the risk (food) or the inspection report and the product
 * class (KUCAS goods); the inspector decides it, with the day and place expected, and the importer and broker see it.
 * The appointment itself is made in the agency's own system.
 */
function PlanForm({ s, me, onDone, onCancel }: { s: Shipment; me: Me; onDone: () => void; onCancel?: () => void }) {
  const { lang } = useT();
  const say = useSay(), L = say;
  const side = s.agencies?.[me.org.id];
  const call = suggestPath(me.st, s, me.org);
  const paths = agencyScope(me.org)?.paths ?? [];
  // (Sila's suggestion or the plan already set; with neither, the inspector chooses: the screen picks none, unless one path is all
  // the agency has)
  const [path, setPath] = useState<AgencyPath | undefined>(pathAtStart(me.st, s, me.org));
  const places = placesFor(s, path);
  const [day, setDay] = useState(() => kwDayOf(side?.booked?.on ?? s.eta));
  // (an index into the places of the plan picked: back to the first when the plan changes; audit CR7-008)
  const [place, setPlace] = useState(() => Math.max(0, places.findIndex((p) => p.en === side?.booked?.place.en)));
  // (the appointment as the agency's own system made it: its reference, the containers, the inspector, cold storage)
  const units = containerList(s.refs.container);
  const people = Object.values(me.st.people).filter((p) => p.org === me.org.id && !p.left);
  const [ref, setRef] = useState(side?.booked?.ref ?? "");
  const [picked, setPicked] = useState<string[]>(side?.booked?.units ?? []);
  const [inspector, setInspector] = useState(side?.booked?.inspector ?? "");
  const [cold, setCold] = useState(!!side?.booked?.cold);
  const [until, setUntil] = useState(() => (side?.booked?.until ? kwDayOf(side.booked.until) : ""));
  // the rule's plan, confirmed in one press; another plan, the one the agency set in its own system, is recorded under "Your system set another plan"
  const [choosing, setChoosing] = useState(!call?.path || !!side?.plan);
  const booking = !!path && needsBooking(me.org, path);
  // the plan stands without a day: the day is added once the arrival date is known
  const save = (p: AgencyPath) => { planAgency(me.actor, s.id, p, needsBooking(me.org, p) && day ? { on: homeAt(day, "09:00"), place: places[place],
    ...(ref.trim() ? { ref: ref.trim() } : {}), ...(picked.length ? { units: picked } : {}), ...(inspector ? { inspector } : {}), ...(cold ? { cold } : {}), ...(p === "quarantine" && until ? { until: homeAt(until, "09:00") } : {}) } : undefined); onDone(); };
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
          <div className="mt-0.5 text-[12.5px] text-muted">{call.set ? say(AG_SCREEN_UI.requiredByLaw) : say(AG_SCREEN_UI.defaultUnderTheLaw)} · <Cites cs={call.cite} /></div>
          {book && <div className="mt-0.5 text-muted">{day ? <>{say(AG_SCREEN_UI.expected)} {fmtDate(homeAt(day, "09:00"), lang)} · {L(places[place])}</> : say(AG_SCREEN_UI.theDayIsAddedOnce)}</div>}
        </div>
        {missing}
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => save(call.path!)} className={btn.primary}><CalendarCheck className="size-4" />{call.set ? say(AG_SCREEN_UI.confirmThePlan) : L(pathShort(me.org, call.path))}</button>
          {call.alt && !call.set && <button onClick={() => save(call.alt!)} className={btn.secondary}>{L(pathShort(me.org, call.alt))}</button>}
          {/* the agency decides in its own system: what it set there is recorded, whatever the rules give */}
          {call.set && <button onClick={() => setChoosing(true)} className={btn.ghost}>{say(AG_SCREEN_UI.yourSystemSetAnotherPlan)}</button>}
        </div>
        {or}
        {(!!call.triggers?.length || hasRules) && (
          <More show={say(AG_SCREEN_UI.whyThisPlan)} hide={say(AG_SCREEN_UI.hide)}>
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
      {call?.path && <p className="text-muted">{call.set ? say(AG_SCREEN_UI.requiredByLaw) : say(AG_SCREEN_UI.defaultUnderTheLawUnless)}: <span className="font-medium text-fg">{L(call.required ?? pathName(me.org, call.path))}</span> <Cites cs={call.cite} /></p>}
      {or}
      {call?.path && call.set && <p className="text-muted">{say(AG_SCREEN_UI.recordThePlanYourSystem)}</p>}
      {why}
      <fieldset className="space-y-1.5">
        <legend className={label}>{say(AG_SCREEN_UI.onArrival)}</legend>
        {paths.map((p) => (
          <label key={p} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border bg-surface-solid px-3 py-2", path === p ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="plan" checked={path === p} onChange={() => { setPath(p); setPlace(0); }} className="size-4" />
            <span className="text-[13px]">{L(pathName(me.org, p))}</span>
          </label>
        ))}
      </fieldset>
      {booking && (
        <div className="flex flex-wrap items-end gap-2">
          <div><label htmlFor="ag-day" className={label}>{say(AG_SCREEN_UI.expectedOn)}</label><DateField id="ag-day" value={day} min={s.eta ? kwDayOf(s.eta) : undefined} onChange={(v) => setDay(v)} className={cx(field, "w-auto py-2")} /></div>
          <div className="min-w-0 flex-1"><label htmlFor="ag-place" className={label}>{say(AG_SCREEN_UI.where)}</label>
            <Select id="ag-place" value={place} onChange={(e) => setPlace(Number(e.target.value))} className={cx(field, "py-2")}>{places.map((p, i) => <option key={i} value={i}>{L(p)}</option>)}</Select></div>
        </div>
      )}
      {booking && (
        <div className="space-y-2">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-0 flex-1"><label htmlFor="ag-ref" className={label}>{say(AG_SCREEN_UI.bookingReference)}</label><input id="ag-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2")} /></div>
            <div className="min-w-0 flex-1"><label htmlFor="ag-inspector" className={label}>{say(AG_SCREEN_UI.inspector)}</label>
              <Select id="ag-inspector" value={inspector} onChange={(e) => setInspector(e.target.value)} className={cx(field, "py-2")}><option value="">{say(AG_SCREEN_UI.notNamed)}</option>{people.map((p) => <option key={p.id} value={p.id}>{L(p.name)}</option>)}</Select></div>
          </div>
          {units.length > 0 && (
            <fieldset><legend className={label}>{say(AG_SCREEN_UI.containers)}</legend>
              <div className="flex flex-wrap gap-x-4 gap-y-1">{units.map((u) => <label key={u} className="flex items-center gap-1.5 text-[13px]"><input type="checkbox" checked={picked.includes(u)} onChange={() => setPicked(picked.includes(u) ? picked.filter((x) => x !== u) : [...picked, u])} className="size-4" /><span className="ltr font-mono">{u}</span></label>)}</div>
            </fieldset>
          )}
          {path === "quarantine" && <div><label htmlFor="ag-until" className={label}>{say(AG_SCREEN_UI.quarantineUntil)}</label><DateField id="ag-until" value={until} min={day || undefined} onChange={(v) => setUntil(v)} className={cx(field, "w-auto py-2")} /></div>}
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={cold} onChange={(e) => setCold(e.target.checked)} className="size-4" />{say(AG_SCREEN_UI.coldStorage)}</label>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => path && save(path)} wait={needOf([[!path, UI.aChoice]])} className={btn.primary}><CalendarCheck className="size-4" />{say(AG_SCREEN_UI.saveThePlan)}</Btn>
        {(onCancel || (call?.path && !side?.plan)) && <button onClick={() => (onCancel ? onCancel() : setChoosing(false))} className={btn.ghost}>{say(UI.cancel)}</button>}
      </div>
      {how}
    </div>
  );
}

type Call = ReturnType<typeof suggestPath>;
/** Reasons the rules give, each with its law. */
function Reasons({ rs, tone }: { rs?: { text: Bi; cite: Cite[] }[]; tone?: "bad" }) {
  const L = useSay();
  if (!rs?.length) return null;
  return (
    <ul className={cx("space-y-1.5 text-[12.5px]", tone === "bad" ? "text-bad" : "text-fg")}>
      {rs.map((r, i) => <li key={i}><span className="first-letter:uppercase">{L(r.text)}</span> <Cites cs={r.cite} /></li>)}
    </ul>
  );
}
/** Every rule that sets the agency's plan, in order, and what applies to every consignment, on demand. */
function AllRules({ me, call }: { me: Me; call: Call }) {
  const say = useSay(), L = say;
  const rules = PLAN_RULES[authority(me.org)] ?? [];
  if (!rules.length && !call?.always?.length) return null;
  return (
    <More show={say(AG_SCREEN_UI.allTheRules)} hide={say(AG_SCREEN_UI.hide)}>
      {!!call?.always?.length && (
        <div className="my-2">
          <div className="mb-1 text-[12px] font-medium text-muted">{say(AG_SCREEN_UI.onEveryConsignmentWhateverThe)}</div>
          <Reasons rs={call.always} />
        </div>
      )}
      <ol className="my-2 divide-y divide-line rounded-lg border border-line bg-surface-solid text-[12.5px]">
        {rules.map((r, i) => (
          <li key={i} className="px-3 py-2">
            <div className="text-fg">{L(r.when)} <span className="text-muted">{say(AG_SCREEN_UI.text2)} {L(r.then)}</span></div>
            <Cites cs={r.cite} />
          </li>
        ))}
      </ol>
      <p className="text-[12px] text-faint">{say(AG_SCREEN_UI.theFirstRuleThatApplies)}</p>
    </More>
  );
}
/** What's missing comes first: the plan is what it therefore takes. */
function Missing({ call }: { call: Call }) {
  const say = useSay();
  if (!call?.seizure?.length) return null;
  return <div className="rounded-xl bg-bad-soft px-3 py-2.5"><div className="mb-1 text-[12px] font-medium text-bad">{say(AG_SCREEN_UI.groundsToDetain)}</div><Reasons rs={call.seizure} tone="bad" /></div>;
}
function Why({ call }: { call: Call }) {
  const say = useSay();
  if (!call?.triggers?.length) return null;
  return <div><div className="mb-1 text-[12px] font-medium text-muted">{say(AG_SCREEN_UI.whyOnThisFile)}</div><Reasons rs={call.triggers} /></div>;
}
/** The goods can't come in: nothing to plan. */
function NoEntry({ call }: { call: NonNullable<Call> }) {
  const L = useSay();
  return <div className="rounded-xl bg-bad-soft px-3 py-2.5 text-bad"><div className="font-medium">{L(call.required ?? call.why)}</div><Cites cs={call.cite} /></div>;
}
/** The condition under which the rules allow the other plan. */
function Or({ me, call }: { me: Me; call: Call }) {
  const say = useSay(), L = say;
  if (!call?.path || call.set || !call.alt || !call.altWhen) return null;
  return <p className="text-[12.5px] text-muted"><span className="font-medium text-fg">{say(AG_SCREEN_UI.or)} {L(pathShort(me.org, call.alt)).toLowerCase()}</span>: {L(call.altWhen.text)} <Cites cs={call.altWhen.cite} /></p>;
}

/**
 * The file as the agency's desk shows it while agencies only view on Sila (env.ts): its decision as the broker recorded
 * it from the agency's notice, Sila's checks on the documents it reads, and the plan its rules give for arrival. The
 * agency decides in its own system.
 */
export function AgencyReview({ s, me }: { s: Shipment; me: Me }) {
  const { lang } = useT();
  const say = useSay(), L = say;
  const now = useNow();
  const st = me.st;
  const checks = agencyChecks(st, s, me.org);
  const sum = checkSummary(checks);
  const body = authority(me.org);
  const end = endingOf(st, s, now);
  const decision = end.find((x) => x.id === `decision:${body}`), hold = end.find((x) => x.id === `hold:${body}`);
  const call = suggestPath(st, s, me.org);
  const plans = (agencyScope(me.org)?.paths.length ?? 0) > 0;
  const yours = s.checklist.filter((i) => rowDocId(i) && seesDoc(st, s, me.org.id, rowDocId(i)!)).map((i) => docOn(s, i.type));
  const rec = decision?.state === "done" ? decision.rec : undefined;
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={say(AG_SCREEN_UI.decision)} sub={rec
          ? <>{L(rec.what ?? decision!.done)}{rec.ref && <> · <span className="ltr font-mono">{rec.ref}</span></>} · {fmtDate(rec.on, lang)}</>
          : say(agencyViewWords(s, now, st))} />
        <div className="space-y-2 px-5 py-4 text-[13px]">
          <p className="text-muted">{say(decisionRecordWords(st, s, rec))}</p>
          {hold && <p><span className="font-medium text-fg">{L(hold.state === "done" ? hold.done : hold.name)}</span>{hold.rec?.ref && <> · <span className="ltr font-mono">{hold.rec.ref}</span></>}{hold.state !== "done" && hold.hint && <span className="text-muted"> · {L(hold.hint)}</span>}</p>}
        </div>
      </Card>
      <Card>
        <CardHeader title={say(AG_SCREEN_UI.documents)} sub={say(docsStandWords(sum, checks.length > 0)) || undefined} />
        <div className="px-5 py-4 text-[13px]">
          {checks.length ? <DocumentCheck s={s} me={me} checks={checks} ahead={false} readOnly />
            : <p className="text-muted">{yours.length ? say(onFileWords(yours)) : say(AG_SCREEN_UI.nothingToCheckOnThe)}</p>}
        </div>
      </Card>
      {plans && call && (
        <Card>
          <CardHeader title={say(AG_SCREEN_UI.arrivalPlan)} sub={call.path ? (call.set ? say(AG_SCREEN_UI.requiredByLaw) : say(AG_SCREEN_UI.defaultUnderTheLaw)) : undefined} />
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
  const { lang } = useT();
  const say = useSay(), L = say;
  const lines = agencyLines(me.st, s, me.org);
  const pl = s.checklist.find((i) => i.type === "PL" && rowDocId(i));
  const plLines = pl ? rowDoc(me.st, pl)?.lines ?? [] : [];
  return (
    <Card>
      <CardHeader title={say(AG_SCREEN_UI.goodsForYourRelease)} count={lines.length} />
      {lines.length ? (
        <ul className="divide-y divide-line">
          {lines.map((l, i) => {
            const kw = lineOf(l.hs);
            const risk = regimeOf(me.org)?.scheme === "food" ? lineRisk(me.st, s, l, me.org) : undefined;
            const packed = plLines.find((x) => x.hs === l.hs);
            return (
              <li key={i} className="px-5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5"><span className="text-[13.5px] font-medium">{L(l.desc)}</span><span className="ltr font-mono text-[12px] text-muted">{l.hs}</span></div>
                <div className="mt-0.5 text-[12px] text-muted"><Flag cc={l.origin ?? s.origin.country} /> {fmtNum(l.qty, lang)} {unitIn(l.unit, lang)}{l.grossKg > 0 ? ` · ${kgIn(fmtNum(l.grossKg, lang), lang)}` : ""}{l.model ? ` · ${l.model}` : ""}{kw && kw.agencies.length ? ` · ${agencyNames(kw.agencies).map(L).join(say(AG_SCREEN_UI.text))}` : ""}</div>
                {packed?.batch && <div className="text-[12px] text-muted">{say(AG_SCREEN_UI.batch)} <span className="ltr font-mono">{packed.batch}</span>{packed.produced ? ` · ${say(AG_SCREEN_UI.made)} ${fmtDate(packed.produced, lang)}` : ""}{packed.expires ? ` · ${say(AG_SCREEN_UI.expires)} ${fmtDate(packed.expires, lang)}` : ""}</div>}
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px]">{risk
                  ? <><Badge tone={riskTone(risk.risk)}>{L(RISK[risk.risk])}</Badge><span className="text-muted first-letter:uppercase">{L(risk.reason)}</span></>
                  : regimeOf(me.org)?.scheme === "conformity" && <span className="text-muted">{L(CLASS[kucasClass(l.hs)])}</span>}</div>
              </li>
            );
          })}
        </ul>
      ) : <p className="px-5 py-4 text-[12.5px] text-muted">{say(AG_SCREEN_UI.waitingForTheSupplierS)}</p>}
    </Card>
  );
}

/**
 * Proof of conformity, for each kind of regulated goods on the file: what Kuwait accepts in place of testing again, what
 * of it is on the file and what is missing (asked of the broker in one press), when the agency tests, and, on demand,
 * what the inspector checks on every consignment, the tests and the rule. The decisions are the agency's.
 */
/** One list of the conformity card, opened under its own heading. */
function Opens({ label, children, show }: { label: React.ReactNode; children: React.ReactNode; show?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} data-show-open={show} className={cx(tap, "inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-text hover:underline")}>
        {label}<ChevronDown className={cx("size-3.5 transition", open && "rotate-180")} />
      </button>
      {open && <div className="mb-2 mt-1.5">{children}</div>}
    </div>
  );
}

export function AgencyConformity({ s, me }: { s: Shipment; me: Me }) {
  const say = useSay(), L = say;
  const { consignment, groups } = standingOf(me.st, s, me.org);
  if (!groups.length) return null;
  const asked = (type?: DocType) => s.customs.questions.find((q) => q.org === me.org.id && q.type === type && q.state === "open");
  // (asking the broker is an act: only where agencies act on Sila)
  const acts = agencyActs(me.st, me.actor, s);
  const ask = (p: Proof, goods: Bi) => askQuestion(me.actor, s.id, addProofText(p.what, goods), p.doc);
  const head = "mb-1 mt-3 text-[12px] font-semibold text-muted first:mt-0";
  return (
    <div data-show="agency-tests" className="scroll-mt-28"><Card>
      <CardHeader title={say(AG_SCREEN_UI.certificatesAndTests)} />
      <ul className="divide-y divide-line">
        {consignment && (
          <li className="px-5 py-3.5 text-[13px]">
            <div className="mb-1.5 font-semibold">{say(AG_SCREEN_UI.thisShipment)}</div>
            {consignment.missing ? <MissingProof p={consignment.missing} q={asked(consignment.missing.doc)} onAsk={acts ? () => ask(consignment.missing!, AG_DATA_UI.shipment) : undefined} />
              : consignment.onFile && <OnFileProof p={consignment.onFile} />}
          </li>
        )}
        {groups.map(({ group, lines, missing, onFile, testing, tests }, gi) => (
          <li key={group.id} className="px-5 py-4 text-[13px]">
            <div className="font-semibold">{L(group.goods)}</div>
            <ul className="mt-2 space-y-2">
              {/* what comes inside the shipment's missing report is asked for there, once */}
              {missing.map((p, i) => <li key={`m${i}`}><MissingProof p={p} q={asked(p.doc)} onAsk={!acts || consignment?.missing?.doc === p.doc ? undefined : () => ask(p, group.goods)} /></li>)}
              {onFile.map((p, i) => <li key={`f${i}`}><OnFileProof p={p} /></li>)}
            </ul>
            <p className="mt-2 text-fg">{L(testing)}</p>
            <div className="mt-2">
              <Opens label={say(AG_SCREEN_UI.details)} show={gi === 0 ? "agency-tests" : undefined}>
                <div className="rounded-xl bg-surface-2/60 px-4 py-3 text-[12.5px]">
                  <div className={head}>{say(AG_SCREEN_UI.whatKuwaitAccepts)}</div>
                  <ul className="list-disc space-y-0.5 ps-5 text-fg">{acceptedFor(group, lines).map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
                  <div className={head}>{say(AG_SCREEN_UI.checkedOnArrival)}</div>
                  <ul className="list-disc space-y-0.5 ps-5 text-fg">{group.inspect.map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
                  <div className={head}>{tests === "needed" ? say(AG_SCREEN_UI.theTestCovers) : say(AG_SCREEN_UI.ifSampledTheLabChecks)}</div>
                  <ul className="space-y-1">
                    {group.tests.map((t, i) => (
                      <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <span className="min-w-0 flex-1 basis-56 text-fg">{L(t.what)}</span>{t.cite ? <Cites cs={t.cite} className="min-w-0" /> : <span className="ltr min-w-0 text-muted">{t.basis}</span>}
                      </li>
                    ))}
                  </ul>
                  <div className={head}>{say(AG_SCREEN_UI.tariffLines)}</div>
                  <p className="ltr text-start font-mono text-muted">{lines.map((l) => l.hs).join(" · ")}</p>
                  <div className={head}>{say(AG_SCREEN_UI.sources)}</div>
                  <ul className="space-y-0.5">{group.sources.map((x) => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer noopener" className={cx(tap, "ltr text-accent-text hover:underline")}>{x.name}</a></li>)}</ul>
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
  const say = useSay(), L = say;
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn" />
      <span className="min-w-0 flex-1 basis-48"><span className="font-medium text-fg">{say(AG_SCREEN_UI.missing)}{L(p.what)}</span>{p.detail && <span className="block text-[12.5px] text-muted">{L(p.detail)}</span>}</span>
      {onAsk && (q ? <span className="shrink-0 text-muted">{say(askedOnWords(q.at))}</span>
        : <button type="button" onClick={onAsk} className={cx(btn.secondary, "shrink-0 px-2.5 py-1 text-[12.5px]")}>{say(AG_SCREEN_UI.askTheBroker)}</button>)}
    </div>
  );
}

function OnFileProof({ p }: { p: Proof }) {
  const L = useSay();
  return (
    <div className="flex items-start gap-3">
      <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />
      <span className="min-w-0"><span className="text-fg">{L(p.what)}</span>{p.detail && <span className="block text-[12.5px] text-muted">{L(p.detail)}</span>}</span>
    </div>
  );
}

/** The agency's views of the file, which the trader sees too. */
export function AgencyViews({ s, me }: { s: Shipment; me: Me }) {
  const { lang } = useT();
  const say = useSay(), L = say;
  const views = s.agencies?.[me.org.id]?.views ?? [];
  return (
    <Card>
      <CardHeader title={say(AG_SCREEN_UI.accessLog)} count={views.length} action={<FileText className="size-4 text-faint" />} />
      <ul className="divide-y divide-line text-[12.5px]">
        {[...views].reverse().slice(0, 12).map((v, i) => <li key={i} className="flex justify-between gap-3 px-5 py-2.5"><span>{L(me.st.people[v.by]?.name ?? { en: "", ar: "" })}</span><span className="text-faint">{fmtDate(v.at, lang, true)}</span></li>)}
      </ul>
    </Card>
  );
}

/** On an approval, for the importer and the broker: what the agency plans and checked ahead of arrival. */
export function AgencyNote({ s, st, it, className }: { s: Shipment; st: State; it: ChecklistItem; className?: string }) {
  const say = useSay();
  const sides = sidesFor(st, s, it);
  if (!sides.length) return null;
  return (
    <>
      {sides.map(({ o, side }) => (
        <div key={o.id} className={cx("mt-1 text-[12px] font-medium text-sea-600", className)}>{say(agencyNoteWords(st, o, side))}</div>
      ))}
    </>
  );
}

/**
 * Every agency whose release the goods need, and where it stands: for the importer and the broker what it plans and
 * when, and for customs too, whose release of the goods follows the agencies' (the declaration is held for them).
 * An agency that hasn't acted yet is listed all the same.
 */
export function AgenciesCard({ s, me, card }: { s: Shipment; me: Me; card?: AgencyTestsCard }) {
  const tests = card?.tests;
  const { lang } = useT();
  const say = useSay(), L = say;
  const measures = measuresFor(me.st, s);
  const needed = Object.values(me.st.orgs).filter((o) => o.kind === "agency" && !o.removed && forAgency(me.st, s, o)).map((o) => o.id);
  const ids = [...new Set([...needed, ...Object.keys(s.agencies ?? {}), ...measures.map((m) => m.org)])];
  const sides = ids.map((id) => ({ o: me.st.orgs[id], side: s.agencies?.[id] ?? { views: [] }, ms: measures.filter((m) => m.org === id) })).filter((x) => x.o);
  // the bodies the tariff names that the file doesn't reach on Sila: they decide on the declaration in their own systems
  const off = deciders(me.st, s).filter((d) => !d.org || !sides.some((x) => x.o.id === d.org!.id));
  // (no agency in the MVP: none on Sila; the importer and its broker read the tests one still makes in Kuwait that no
  // document answers, as customs does on its card: OD-56)
  if (!agenciesOn()) return tests?.length ? (
    <Card>
      <CardHeader title={say(AG_SCREEN_UI.agencies)} />
      <ul className="divide-y divide-line text-[12.5px]">{tests.map((t) => <li key={t.en} className="px-5 py-2.5">{L(t)}</li>)}</ul>
    </Card>) : null;
  // (with some desks on Sila, the bodies still off it keep their line of the tests they make in Kuwait)
  // (not at customs yet: the tests the rules give, as with no desk on Sila; audit AG-05)
  if (!atCustoms(s)) return tests?.length ? (
    <Card>
      <CardHeader title={say(AG_SCREEN_UI.agencies)} />
      <ul className="divide-y divide-line text-[12.5px]">{tests.map((t) => <li key={t.en} className="px-5 py-2.5">{L(t)}</li>)}</ul>
    </Card>) : null;
  if (!sides.length && !off.length && !tests?.length) return null;
  const customs = me.ws === "customs";
  // each body's decision as the file holds it: from its desk, or as the broker or the importer recorded it from its notice
  const bodies = deciders(me.st, s);
  const decided = (o: { id: string }) => { const x = bodies.find((d) => d.org?.id === o.id); return x ? decisionOf(me.st, s, x) : undefined; };
  return (
    <Card>
      <CardHeader title={say(AG_SCREEN_UI.agencies)} count={sides.length + off.length} sub={customs ? say(AG_SCREEN_UI.theirReleaseComesBeforeCustoms) : undefined} />
      <ul className="divide-y divide-line">
        {sides.map(({ o, side, ms }) => {
          // (an agency's own work on the file stays on its desk unless it is shared: env.ts sideShared; its decision
          // shows here as the broker or the importer recorded it from its notice)
          const release = agencyItems(s, o).approvals[0], dec = decided(o), shared = sideSharedFor(o);
          const status = dec ? <Badge tone={decisionTone(isRefusal(dec.kind), dec.kind === "released")}>{L(outcomeShort(o, dec.kind))}</Badge>
            : side.plan ? <Badge tone="neutral">{say(AG_SCREEN_UI.planned)}</Badge>
              // a body without a plan step here: nothing to badge until it decides
              : shared && agencyScope(o)?.paths.length ? <Badge tone="warn">{say(AG_SCREEN_UI.notPlannedYet)}</Badge> : null;
          return (
            <li key={o.id} className="space-y-1.5 px-5 py-3.5 text-[12.5px]">
              <div className="flex items-center justify-between gap-2"><span className="text-[13px] font-semibold">{L(govName(o))}{release && <span className="font-normal text-muted"> · {L(release.label)}</span>}</span>{status}</div>
              {ms.map((m) => <p key={m.id} className={cx("flex items-start gap-1.5", m.action === "ban" ? "font-medium text-bad" : "text-fg")}><ShieldBan className="mt-0.5 size-3.5 shrink-0" /><span>{L(measureText(me.st, m))} <span className="ltr font-mono text-[12px] text-muted">{m.ref}</span></span></p>)}
              {/* the badge names the outcome; what follows its colon ("re-export within 30 days") is said here */}
              {dec && <p className="text-muted">{say(AG_SCREEN_UI.decidedInItsOwnSystem)}{outcomeDetail(o, dec.kind) ? `: ${L(outcomeDetail(o, dec.kind)!)}` : ""}{dec.ref && <> · <span className="ltr font-mono">{dec.ref}</span></>} · {fmtDate(dec.on, lang)}{dec.note ? ` · ${dec.note}` : ""}
                {/* (recorded from its notice by the broker or the importer: the person, or its company where this desk doesn't see its people) */}
                {dec.from === "record" && <> · {say(recordedByWords(me.st, dec.by, dec.org))}</>}</p>}
              {!dec && side.plan && <p><span className="font-medium">{L(pathName(o, side.plan.path))}</span>{side.booked && <> · {L(BOOKING[side.booked.kind])} {say(AG_SCREEN_UI.on)} {fmtDate(side.booked.on, lang)} · {L(side.booked.place)}</>}</p>}
              {!dec && side.plan && !customs && <p className="text-muted">{L(planMeaning(o, side.plan.path))}</p>}
              {!dec && (shared ? <p className="text-muted">{side.checked ? say(AG_SCREEN_UI.checkedTheDocuments) : say(AG_SCREEN_UI.hasnTCheckedTheDocuments)}</p>
                : <p className="text-muted">{say(AG_SCREEN_UI.decidesOnTheDeclarationIn)}</p>)}
            </li>
          );
        })}
        {off.map((d) => (
          <li key={d.id} className="space-y-1.5 px-5 py-3.5 text-[12.5px]">
            <div className="text-[13px] font-semibold">{L(d.org ? govName(d.org) : d.name)}</div>
            <p className="text-muted">{say(AG_SCREEN_UI.decidesOnTheDeclarationIn)}</p>
          </li>
        ))}
        {tests?.map((t) => <li key={t.en} className="px-5 py-2.5 text-[12.5px]">{L(t)}</li>)}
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
  const say = useSay();
  const [shown, setShown] = useState(false);
  return (
    <>
      {!shown ? <button onClick={() => setShown(true)} className={cx(btn.secondary, "mt-2 px-3 py-1.5 text-[12.5px]")}>{say(AG_SCREEN_UI.recordItNow)}</button>
        : <div className="mt-2 text-fg"><OutcomeForm s={s} me={me} open={open} /></div>}
    </>
  );
}

/** Each test or inspection point with its result: conforms or not, and the report it is in (behind "The results" when `open` is unset). */
function TestList({ tests, open }: { tests: DeskTest[]; open?: boolean }) {
  const say = useSay(), L = say;
  const list = (
    <ul className="my-1.5 space-y-1 text-[12.5px]">
      {tests.map((t) => <li key={t.test.en} className="flex flex-wrap items-center gap-2">
        {t.result ? <Badge tone={passTone(t.result.pass)}>{say(t.result.pass ? AG_SCREEN_UI.conforms : AG_SCREEN_UI.doesNotConform)}</Badge> : null}
        <span className="text-fg">{L(t.test)}</span>{t.result && <span className="ltr text-faint">{say(reportWords(t.result.report))}</span>}
      </li>)}
    </ul>
  );
  return open ? list : <More show={say(AG_SCREEN_UI.theResults)} hide={say(AG_SCREEN_UI.hide)}>{list}</More>;
}

/** The samples drawn, one line each, on demand. */
function SampleList({ work }: { work: ReturnType<typeof deskWork> }) {
  const say = useSay();
  return (
    <More show={say(AG_SCREEN_UI.theSamples)} hide={say(AG_SCREEN_UI.hide)}>
      <ul className="my-1.5 space-y-1 text-[12.5px]">{work.samples.map((w) => { const x = sampleWords(w); return <li key={w.sample.no}><span className="font-medium text-fg">{say(x.title)}</span> <span className="text-muted">· {say(x.line)}</span></li>; })}</ul>
    </More>
  );
}

/** What the laboratory found, sample by sample, on demand. */
function LabResults({ work }: { work: ReturnType<typeof deskWork> }) {
  const say = useSay();
  return (
    <More show={say(AG_SCREEN_UI.theResults)} hide={say(AG_SCREEN_UI.hide)}>
      <div className="my-2 space-y-2">{work.samples.map((w) => <div key={w.sample.no}><div className="text-[12.5px] font-medium text-fg">{say(sampleWords(w).title)}</div><TestList tests={w.tests} open /></div>)}</div>
    </More>
  );
}

/** A results form for each sample still waiting for its results (`all`: every sample, for a test the laboratory repeated). */
function LabForms({ s, me, work, all, onDone }: { s: Shipment; me: Me; work: ReturnType<typeof deskWork>; all: boolean; onDone: () => void }) {
  const say = useSay();
  return <>{work.samples.filter((w) => all || w.tests.some((t) => !t.result)).map((w) => (
    <div key={w.sample.no} className="space-y-2"><div className="text-[13px] font-medium text-fg">{say(sampleWords(w).title)}</div>
      <ResultsForm s={s} me={me} sample={w.sample.no} tests={w.tests} onDone={onDone} /></div>))}</>;
}

/** A sample drawn from the goods: which goods, the batch, how much, the seal, who drew it and when, the laboratory. */
function SampleForm({ s, me, onDone }: { s: Shipment; me: Me; onDone: () => void }) {
  const say = useSay(), L = say;
  const now = useNow();
  const work = deskWork(me.st, s, me.org), last = work.samples.at(-1)?.sample;
  const people = Object.values(me.st.people).filter((p) => p.org === me.org.id && !p.left);
  const [line, setLine] = useState(last?.line ?? 0);
  const [batch, setBatch] = useState("");
  const [qty, setQty] = useState("");
  const [seal, setSeal] = useState("");
  const [by, setBy] = useState(me.actor.person);
  const [day, setDay] = useState(() => kwDayOf(new Date(now).toISOString()));
  const [lab, setLab] = useState(last?.lab ?? "");
  const save = async () => { if (await recordSample(me.actor, s.id, { line, ...(batch.trim() ? { batch: batch.trim() } : {}), qty: qty.trim(), seal: seal.trim(), drawnBy: by, on: homeAt(day, "09:00"), lab: lab.trim() })) { onDone(); } };
  return (
    <div className="space-y-2.5">
      {work.lines.length > 1 && <div><label htmlFor="sm-line" className={label}>{say(AG_FILE_UI.goods)}</label>
        <Select id="sm-line" value={line} onChange={(e) => setLine(Number(e.target.value))} className={cx(field, "py-2")}>{work.lines.map((l, i) => <option key={i} value={i}>{L(l.desc)}</option>)}</Select></div>}
      <div className="grid gap-2 sm:grid-cols-3">
        <div><label htmlFor="sm-batch" className={label}>{say(AG_SCREEN_UI.batch)}</label><input id="sm-batch" value={batch} onChange={(e) => setBatch(e.target.value)} className={cx(field, "ltr py-2")} /></div>
        <div><label htmlFor="sm-qty" className={label}>{say(AG_SCREEN_UI.quantity)}</label><input id="sm-qty" value={qty} onChange={(e) => setQty(e.target.value)} className={cx(field, "py-2")} /></div>
        <div><label htmlFor="sm-seal" className={label}>{say(AG_SCREEN_UI.sealNumber)}</label><input id="sm-seal" value={seal} onChange={(e) => setSeal(e.target.value)} className={cx(field, "ltr py-2")} /></div>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <div><label htmlFor="sm-by" className={label}>{say(AG_SCREEN_UI.drawnBy)}</label>
          <Select id="sm-by" value={by} onChange={(e) => setBy(e.target.value)} className={cx(field, "py-2")}>{people.map((p) => <option key={p.id} value={p.id}>{L(p.name)}</option>)}</Select></div>
        <div><label htmlFor="sm-day" className={label}>{say(AG_SCREEN_UI.date)}</label><DateField id="sm-day" value={day} max={kwDayOf(new Date(now).toISOString())} onChange={(v) => setDay(v)} className={cx(field, "py-2")} /></div>
        <div><label htmlFor="sm-lab" className={label}>{say(AG_SCREEN_UI.laboratory)}</label><input id="sm-lab" value={lab} onChange={(e) => setLab(e.target.value)} className={cx(field, "py-2")} /></div>
      </div>
      <Btn wait={needOf([[!qty.trim(), AG_SCREEN_UI.quantity], [!seal.trim(), AG_SCREEN_UI.sealNumber], [!day, AG_SCREEN_UI.date], [!lab.trim(), AG_SCREEN_UI.laboratory]])} onClick={save} className={btn.primary}>{say(AG_SCREEN_UI.recordTheSample)}</Btn>
    </div>
  );
}

/** What the laboratory found on a sample (`sample`: its number), or the inspector on the consignment (null), test by test, with the report. */
function ResultsForm({ s, me, sample, tests, onDone }: { s: Shipment; me: Me; sample: number | null; tests: DeskTest[]; onDone: () => void }) {
  const say = useSay(), L = say;
  const now = useNow();
  const [marks, setMarks] = useState<Record<string, boolean>>(() => Object.fromEntries(tests.flatMap((t) => (t.result ? [[t.test.en, t.result.pass]] : []))));
  const [report, setReport] = useState("");
  const [day, setDay] = useState(() => kwDayOf(new Date(now).toISOString()));
  const marked = tests.filter((t) => t.test.en in marks);
  const save = async () => { if (await recordResults(me.actor, s.id, sample, report.trim(), homeAt(day, "09:00"), marked.map((t) => ({ test: t.test.en, pass: marks[t.test.en] })))) { onDone(); } };
  const key = `${sample ?? "i"}`;
  return (
    <div className="space-y-2.5">
      <ul className="space-y-1.5">
        {tests.map((t, i) => (
          <li key={t.test.en} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface-solid px-3 py-2">
            <span className="min-w-0 text-[13px]">{L(t.test)}</span>
            <span className="flex gap-3 text-[12.5px]">
              <label className="flex items-center gap-1.5"><input type="radio" name={`r-${key}-${i}`} checked={marks[t.test.en] === true} onChange={() => setMarks({ ...marks, [t.test.en]: true })} className="size-4" />{say(AG_SCREEN_UI.conforms)}</label>
              <label className="flex items-center gap-1.5"><input type="radio" name={`r-${key}-${i}`} checked={marks[t.test.en] === false} onChange={() => setMarks({ ...marks, [t.test.en]: false })} className="size-4" />{say(AG_SCREEN_UI.doesNotConform)}</label>
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1"><label htmlFor={`rp-${key}`} className={label}>{say(AG_SCREEN_UI.reportNumber)}</label><input id={`rp-${key}`} value={report} onChange={(e) => setReport(e.target.value)} className={cx(field, "ltr py-2")} /></div>
        <div><label htmlFor={`rd-${key}`} className={label}>{say(AG_SCREEN_UI.date)}</label><DateField id={`rd-${key}`} value={day} max={kwDayOf(new Date(now).toISOString())} onChange={(v) => setDay(v)} className={cx(field, "w-auto py-2")} /></div>
      </div>
      <Btn wait={needOf([[!report.trim(), AG_SCREEN_UI.reportNumber], [!day, AG_SCREEN_UI.date], [!marked.length, AG_SCREEN_UI.aTestResult]])} onClick={save} className={btn.primary}>{say(sample === null ? AG_SCREEN_UI.recordTheInspection : AG_SCREEN_UI.recordTheResults)}</Btn>
    </div>
  );
}

function OutcomeForm({ s, me, open = [] }: { s: Shipment; me: Me; open?: Blocker[] }) {
  const say = useSay(), L = say;
  const kinds = outcomesOf(me.org);
  const [kind, setKind] = useState<Outcome | null>(null);
  const [ref, setRef] = useState("");
  const [note, setNote] = useState("");
  const refused = kind ? isRefusal(kind) : false;
  return (
    <div className="space-y-2.5">
      <div className="text-[13px] font-medium text-fg">{say(AG_SCREEN_UI.recordTheOutcomeDecidedIn)}</div>
      <fieldset className="space-y-1.5">
        <legend className="sr-only">{say(AG_SCREEN_UI.outcome)}</legend>
        {kinds.map((k) => (
          <label key={k} className={cx("flex cursor-pointer items-center gap-2.5 rounded-lg border bg-surface-solid px-3 py-2", kind === k ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="outcome" checked={kind === k} onChange={() => setKind(k)} className="size-4" /><span className="text-[13px]">{L(outcomeName(me.org, k))}{outcomeLaw(me.org, k) && <span className="text-muted"> · {L(outcomeLaw(me.org, k)!)}</span>}</span>
          </label>
        ))}
      </fieldset>
      <div><label htmlFor="out-ref" className={label}>{say(AG_SCREEN_UI.reference)}</label><input id="out-ref" value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2")} /></div>
      {refused && <div><label htmlFor="out-note" className={label}>{say(AG_SCREEN_UI.reason)}</label><input id="out-note" value={note} onChange={(e) => setNote(e.target.value)} className={cx(field, "py-2")} placeholder={say(AG_SCREEN_UI.eGAflatoxinsAboveThe)} /></div>}
      {refused && <p className="text-muted">{say(refusalRecordWords(me.st, me.org, s.exporter))}</p>}
      <GoAhead wait={needOf([[!kind, AG_SCREEN_UI.outcome], [!ref.trim(), AG_SCREEN_UI.reference], [refused && !note.trim(), AG_SCREEN_UI.reason]])} open={open} listed={open.length > 0} anyway={say(AG_SCREEN_UI.recordItAnyway)} onGo={() => kind && recordOutcome(me.actor, s.id, kind, ref, note.trim())} className={btn.primary}>{say(AG_SCREEN_UI.recordTheOutcome)}</GoAhead>
    </div>
  );
}

/**
 * The supplier's consignments this agency refused (its record, which raises the risk), as lines; nothing where there is
 * none. Only a desk that records its decisions on Sila has a record (the owner, 11 December: no authority decisions in
 * the platform), so "none refused" would be a line that can never say anything else (run C1, 14 December).
 */
export function SupplierRecord({ s, me }: { s: Shipment; me: Me }) {
  const { lang } = useT();
  const say = useSay(), L = say;
  const rs = refusals(me.st, s.exporter, me.org.id);
  if (!rs.length) return null;
  return (
    <div className="border-t border-line px-5 py-3 text-[12.5px]">
      <div className="font-medium text-bad">{say(refusedTimesWords(rs.length))}</div>
      <ul className="mt-1 space-y-0.5 text-muted">
        {rs.map((r, i) => <li key={i}>{L(r.goods)} · {fmtDate(r.at, lang)} · {L(outcomeName(me.org, r.outcome))} · <span className="ltr whitespace-nowrap font-mono">{r.ref}</span></li>)}
      </ul>
    </div>
  );
}

/** One measure in a list: what it covers, since when, under which reference. */
export function MeasureRow({ m, st, action }: { m: Measure; st: State; action?: React.ReactNode }) {
  const { lang } = useT();
  const say = useSay(), L = say;
  return (
    <li className="flex items-start justify-between gap-3 px-5 py-3 text-[12.5px]">
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2"><span className="font-medium">{L(m.product)}</span>{m.lifted ? <Badge tone="ok">{say(AG_SCREEN_UI.lifted)}</Badge> : m.action === "ban" ? <Badge tone="bad">{say(AG_SCREEN_UI.suspended)}</Badge> : <Badge tone="warn">{say(AG_SCREEN_UI.everyConsignmentSampled)}</Badge>}</span>
        <span className="mt-0.5 block text-muted">{L(measureText(st, m))}</span>
        {measureLaw(m) && <span className="block text-[12px] text-faint">{L(measureLaw(m)!)}</span>}
        <span className="block text-[12px] text-faint"><span className="ltr font-mono">{m.ref}</span> · HS <span className="ltr font-mono">{m.hs}</span> · {say(AG_SCREEN_UI.since)} {fmtDate(m.since, lang)}
          {m.lifted && <> · {say(liftedWords(m.lifted))}</>}</span>
      </span>
      {action}
    </li>
  );
}

/**
 * The tests the goods on a file need, as each agency's plan for this file has them (conformity.ts testsRows): one row per
 * kind of goods, the tests it needs in red, and why in a line; a certificate that stands for them, or a plan that
 * releases the goods without them, said in place of the tests. Customs reads every agency's rows, each naming its agency.
 */
export function TestsCard({ card: rows, withAgency }: { card: TestsCardModel; withAgency?: boolean }) {
  const { lang } = useT();
  const say = useSay(), L = say;
  if (!rows.length) return null;
  const owed = rows.filter((r) => r.state === "required").length;
  return (
    <div data-show="tests" className="scroll-mt-28"><Card>
      <CardHeader title={owed ? <span className="inline-flex flex-wrap items-center gap-2">{say(AG_SCREEN_UI.testsRequired)}<Badge tone="bad">{fmtNum(owed, lang)}</Badge></span> : say(AG_SCREEN_UI.testsHeading)} />
      <ul className="divide-y divide-line text-[13px]">
        {rows.map((r, i) => (
          <li key={i} className="px-5 py-3">
            <div className="font-semibold text-fg">{L(r.goods)}{withAgency && <span className="font-normal text-muted"> · {L(r.who)}</span>}</div>
            {r.state === "required"
              ? <p className="mt-0.5 font-medium text-bad">{r.list && L(r.list)}</p>
              : <p className="mt-0.5 text-fg">{r.line && L(r.line)}{r.state === "selected" && r.list && <span className="text-muted">: {L(r.list)}</span>}</p>}
            {r.why && <p className="mt-0.5 text-[12px] text-muted">{L(r.why)}</p>}
          </li>
        ))}
      </ul>
    </Card></div>
  );
}
