"use client";
import type { Bi } from "@/lib/i18n";
import { refusalWords } from "@/lib/sila/live-ui";
import { useEffect, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { OrgLine, useNow, useSay } from "@/components/sila/bits";
import { Diligence } from "@/components/sila/diligence";
import { CheckMark, Matches, Monitoring as Screened, OpenAlerts } from "@/components/sila/kyb";
import { Badge, btn, Card, CardHeader, cx, Empty, field, label, Modal, PageHeader, Select, Tabs, tap, Btn } from "@/components/ui";
import { DateField } from "@/components/date-field";
import { LISTED_KIND } from "@/lib/sila/mode-words";
import { fmtDate } from "@/lib/format";
import { api } from "@/lib/live/api";
import { LIVE } from "@/lib/mode";
import { COUNTRY } from "@/lib/sila/catalog";
import { answerOf, checked as ddChecked, decidedFindings, findingOf, openFindings, riskOf, RULES, weighingOf } from "@/lib/sila/diligence";
import { ALERT_KIND, alertsOf, kybKeysOf, KYB_NAME, KYB_STATUS, kybStatus, kybTone, lastScreening, SANCTION_LIST, usListsOnly } from "@/lib/sila/kyb";
import { useMe } from "@/lib/sila/me";
import { OpenFile } from "@/components/live/file";
import { Paged } from "@/components/sila/pages";
import { found, SearchBox } from "@/components/sila/search";
import { DocModal } from "@/components/sila/paper";
import { decideAlert, reviewFinding } from "@/lib/sila/store";
import { canDecideAlert } from "@/lib/sila/policy";
import type { DdKey, SanctionList } from "@/lib/sila/types";
import { askedPapersOnWords, gaveExtractOnWords, lastScreenedWords, listedWords, listingMeansWords, refusedOnWords, screenedWords, screeningActWords } from "@/lib/sila/screening-words";
import { AD_MONITORING_UI } from "@/lib/sila/admin-ui";
import { UI, needOf } from "@/lib/sila/ui-words";
import { TEXT_MAX } from "@/lib/sila/types";

/**
 * Every party Sila deals with, watched all the time (docs/adr/0021): what monitoring and due diligence found (a possible
 * sanctions match, a possible politically exposed person), for a reviewer to decide; and each party's risk, its checks
 * and, for a foreign company, the three checks made from its papers.
 */
export default function MonitoringPage() {
  const me = useMe();
  const { L, lang } = useT();
  const say = useSay();
  const now = useNow();
  const [tab, setTab] = useState<"alerts" | "decided" | "companies" | "lists">("alerts");
  const [q, setQ] = useState("");
  const [decide, setDecide] = useState<{ org: string; alert: string; clear: boolean } | null>(null);
  const [review, setReview] = useState<{ org: string; key: DdKey; relevant: boolean } | null>(null);
  const [note, setNote] = useState("");
  const [view, setView] = useState<string | null>(null);
  if (!me) return null;
  const st = me.st;
  // every party Sila checks, the riskiest first
  const rank = { high: 0, medium: 1, low: 2 } as const;
  const orgs = Object.values(st.orgs).filter((o) => !o.removed && ddChecked(o)).sort((a, b) => rank[riskOf(a)!.risk] - rank[riskOf(b)!.risk] || L(a.short).localeCompare(L(b.short)));
  // due diligence's findings waiting for a reviewer
  const findings = orgs.flatMap((o) => openFindings(o).map((c) => ({ o, c })));
  // what monitoring found on any company: on a foreign company's checks, or (sanctions screening) on the company itself
  const alerts = Object.values(st.orgs).filter((o) => !o.removed).flatMap((o) => alertsOf(o).map((a) => ({ o, a }))).sort((x, y) => Number(y.a.state === "open") - Number(x.a.state === "open") || y.a.at.localeCompare(x.a.at));
  // the last screening: when the server last checked the lists (the real product), or this morning's run (the demo)
  const checked = st.screening ? st.screening.lists.map((l) => l.checked ?? "").sort().pop() || undefined : lastScreening(now);
  const open = alerts.filter((x) => x.a.state === "open").length + findings.length;
  // (decided is everything decided here, the diligence findings a reviewer weighed with the alerts: "Decided 0" stood
  // beside six findings decided, SIM-S3-007)
  const weighed = orgs.flatMap((o) => decidedFindings(o).map((c) => ({ o, c })));
  const decided = [...alerts.filter((x) => x.a.state !== "open"), ...weighed];
  // (a party found by its name in either language, its e-mail or its country)
  const parties = orgs.filter((o) => found(q, o.name.en, o.name.ar, o.short.en, o.short.ar, o.email, COUNTRY[o.country]?.en, COUNTRY[o.country]?.ar));
  const target = decide ? alerts.find((x) => x.a.id === decide.alert) : undefined;
  // confirming a match on a US export-control list records it; it suspends nothing
  const listing = !!decide && !decide.clear && !!target && usListsOnly(target.a);
  const reviewOrg = review ? st.orgs[review.org] : undefined;
  const close = () => { setDecide(null); setReview(null); setNote(""); };
  // (closed only once Sila took it: a refusal keeps the note typed; audit CR10-004)
  const save = async () => { const ok = review ? await reviewFinding(me.actor, review.org, review.key, review.relevant, note.trim()) : decide ? await decideAlert(me.actor, decide.org, decide.alert, decide.clear, note.trim()) : true; if (ok) close(); };
  return (
    <>
      <PageHeader title={say(AD_MONITORING_UI.screening)} sub={say(AD_MONITORING_UI.everyPartyIsScreenedAgainst)} />
      <p className="-mt-2 mb-4 text-[12.5px] text-muted">{say(lastScreenedWords(checked))}</p>
      <div className="mb-4"><Tabs value={tab} onChange={setTab} label={say(AD_MONITORING_UI.screening)} items={[{ value: "alerts", label: say(AD_MONITORING_UI.toDecide), count: open }, { value: "decided", label: say(AD_MONITORING_UI.decided), count: decided.length },
        { value: "companies", label: say(AD_MONITORING_UI.parties), count: orgs.length }, ...(LIVE ? [{ value: "lists" as const, label: say(AD_MONITORING_UI.sanctionsLists) }] : [])]} /></div>

      {tab === "lists" && <Lists />}

      {(tab === "alerts" || tab === "decided") && (
        <Card>
          {(tab === "alerts" ? open : decided.length) === 0 ? <Empty icon="verify" title={tab === "alerts" ? say(AD_MONITORING_UI.nothingToDecide) : say(AD_MONITORING_UI.nothingDecidedYet)} /> : (
            <ul className="divide-y divide-line">
              {tab === "alerts" && findings.map(({ o, c }) => (
                <li key={`${o.id}:${c.key}`} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" />
                  {(() => {
                    const f = findingOf(c, o);
                    return (
                      <div className="min-w-0 flex-1 basis-72">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted"><span className="min-w-0 max-w-full text-[13px] font-semibold text-fg"><OrgLine org={o} /></span><span>· {fmtDate(c.at, lang, true)}</span></div>
                        <p className="mt-1 text-[13px] font-medium">{L(f.title)}</p>
                        <ul className="mt-0.5 space-y-0.5 text-[12.5px]">{f.lines.map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
                        {c.key !== "papers" && c.items?.length ? <ul className="mt-1 space-y-0.5 text-[12px]">{c.items.slice(0, 5).map((i) => <li key={i.label}>{i.url ? <a href={i.url} target="_blank" rel="noopener noreferrer" className={cx(tap, "text-accent-text hover:underline")}>{i.label}</a> : i.label}{i.detail && <span className="text-muted"> · {i.detail}</span>}</li>)}</ul> : null}
                        {f.means && <p className="mt-1 text-[12px] text-muted">{L(f.means)}</p>}
                      </div>
                    );
                  })()}
                  {canDecideAlert(me.st, me.actor) && <div className="flex gap-2">
                    <button onClick={() => { setNote(""); setReview({ org: o.id, key: c.key, relevant: false }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{say(AD_MONITORING_UI.notAConcern)}</button>
                    <button onClick={() => { setNote(""); setReview({ org: o.id, key: c.key, relevant: true }); }} className={cx(btn.danger, "px-3 py-1.5 text-[12.5px]")}>{say(AD_MONITORING_UI.countAsARisk)}</button>
                  </div>}
                </li>
              ))}
              {tab === "decided" && weighed.map(({ o, c }) => {
                // (weighed on a verification, its reason as written; the reviewer's own answer, or its two buttons: FE-101)
                const w = weighingOf(c), r = answerOf(c);
                return (
                <li key={`${o.id}:${c.key}:decided`} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />
                  <div className="min-w-0 flex-1 basis-72">
                    <div className="text-[13px] font-semibold"><OrgLine org={o} /></div>
                    <p className="mt-1 text-[13px]">{L(findingOf(c, o).title)}</p>
                    {w && <p className="mt-1 text-[12px] text-muted">{say(AD_MONITORING_UI.weighedWhenVerifying)} · {L(st.people[w.by]?.name ?? { en: "", ar: "" })} · {fmtDate(w.at, lang)}{w.note ? ` · ${w.note}` : ""}</p>}
                    {r && <p className="mt-1 text-[12px] text-muted">{r.relevant ? say(AD_MONITORING_UI.countedAsARisk) : say(AD_MONITORING_UI.notAConcern)} · {L(st.people[r.by]?.name ?? { en: "", ar: "" })} · {fmtDate(r.at, lang)}{r.note ? ` · ${r.note}` : ""}</p>}
                  </div>
                  {!r && canDecideAlert(me.st, me.actor) && <div className="flex gap-2">
                    <button onClick={() => { setNote(""); setReview({ org: o.id, key: c.key, relevant: false }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{say(AD_MONITORING_UI.notAConcern)}</button>
                    <button onClick={() => { setNote(""); setReview({ org: o.id, key: c.key, relevant: true }); }} className={cx(btn.danger, "px-3 py-1.5 text-[12.5px]")}>{say(AD_MONITORING_UI.countAsARisk)}</button>
                  </div>}
                </li>
                );
              })}
              {alerts.filter((x) => (x.a.state === "open") === (tab === "alerts")).map(({ o, a }) => (
                <li key={a.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 px-5 py-4">
                  {a.state === "open" ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-bad" /> : <CircleCheck className="mt-0.5 size-4 shrink-0 text-ok" />}
                  <div className="min-w-0 flex-1 basis-72">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted"><span className="min-w-0 max-w-full text-[13px] font-semibold text-fg"><OrgLine org={o} /></span><span>· {L(ALERT_KIND[a.kind])} · {fmtDate(a.at, lang, true)}</span></div>
                    <p className="mt-1 text-[13px]">{L(a.text)}</p>
                    <Matches a={a} />
                    {a.decided && <p className="mt-1 text-[12px] text-muted">{a.state === "cleared" ? say(AD_MONITORING_UI.cleared) : say(AD_MONITORING_UI.confirmedCompanySuspended)} · {L(st.people[a.decided.by]?.name ?? { en: "", ar: "" })} · {fmtDate(a.decided.at, lang)}{a.decided.note ? ` · ${a.decided.note}` : ""}</p>}
                  </div>
                  {a.state === "open" && canDecideAlert(me.st, me.actor) && (
                    <div className="flex gap-2">
                      <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: true }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{a.kind === "sanctions" ? say(AD_MONITORING_UI.notAMatch) : say(AD_MONITORING_UI.noConcern)}</button>
                      {usListsOnly(a)
                        ? <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: false }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{say(AD_MONITORING_UI.confirmTheListing)}</button>
                        : <button onClick={() => { setNote(""); setDecide({ org: o.id, alert: a.id, clear: false }); }} className={cx(btn.danger, "px-3 py-1.5 text-[12.5px]")}>{a.kind === "sanctions" ? say(AD_MONITORING_UI.aMatchSuspendTheCompany) : say(AD_MONITORING_UI.suspendTheCompany)}</button>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "companies" && (<>
        <div className="mb-4"><SearchBox value={q} onChange={setQ} placeholder={say(AD_MONITORING_UI.searchByNameEMail)} /></div>
        {parties.length === 0 && <Card><Empty icon="verify" title={say(AD_MONITORING_UI.nothingFound)} /></Card>}
        <Paged items={parties} resetOn={q} fewest={10} className="grid grid-cols-1 gap-5 lg:grid-cols-2">{(shown) => shown.map((o) => {
            const status = kybStatus(o);
            return (
              <div key={o.id} data-row className="grid"><Card>
                <CardHeader title={<OrgLine org={o} />} sub={`${L(COUNTRY[o.country] ?? { en: o.country, ar: o.country })}${o.kyb?.since ? ` · ${say(AD_MONITORING_UI.verifiedSince)} ${fmtDate(o.kyb.since, lang)}` : ""}`} action={<Badge tone={kybTone(status)}>{L(KYB_STATUS[status])}</Badge>} />
                {/* why Sila's reviewer rejected it, and what it was asked for */}
                {o.kyb?.refused ? (
                  <div className="border-b border-line bg-bad-soft/60 px-5 py-3 text-[12.5px] text-bad">
                    <div className="font-medium">{say(refusedOnWords(o.kyb.refused.at))}</div>
                    <ul className="mt-1 list-disc ps-5">{o.kyb.refused.reasons.map((r, i) => <li key={i}>{L(r)}</li>)}</ul>
                  </div>
                ) : o.kyb?.asked && !o.kyb.given && status !== "verified" ? (
                  <div className="border-b border-line px-5 py-2.5 text-[12.5px] text-muted">{say(askedPapersOnWords(o.kyb.asked.at))}</div>
                ) : null}
                {o.kyb?.given?.extract && me.st.docs[o.kyb.given.extract] && (
                  <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-2.5 text-[12.5px]">
                    <span className="text-muted">{say(gaveExtractOnWords(o.kyb.given.at))}</span>
                    {LIVE && me.st.docs[o.kyb.given.extract].file?.sha256 ? <OpenFile sha256={me.st.docs[o.kyb.given.extract].file!.sha256!} label={say(UI.open)} /> : <button onClick={() => setView(o.kyb!.given!.extract!)} className={cx(btn.secondary, "px-2.5 py-1 text-[12px]")}>{say(UI.open)}</button>}
                  </div>
                )}
                <OpenAlerts o={o} />
                <Diligence o={o} onReview={(key, relevant) => { setNote(""); setReview({ org: o.id, key, relevant }); }} />
                {o.kyb && <ul className="divide-y divide-line border-t border-line py-1.5">
                  {kybKeysOf(o).map((k) => {
                    const c = o.kyb!.checks[k];
                    return (
                      <li key={k} className="flex items-start gap-3 px-5 py-2.5">
                        <CheckMark c={c} className="mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px] font-medium">{L(KYB_NAME[k])}{c.at && <span className="text-[12px] font-normal text-faint">{fmtDate(c.at, lang)}</span>}</div>
                          <div className="text-[12px] text-muted">{L(c.source)}{c.ref && <span className="ltr font-mono text-faint"> · {c.ref}</span>}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>}
                <Screened o={o} className="border-t border-line px-5 py-3" />
              </Card></div>
            );
          })}</Paged>
        <Card className="mt-6">
        <CardHeader title={say(AD_MONITORING_UI.theRulesTheChecksApply)} sub={say(AD_MONITORING_UI.fixedRulesOnWhatEach)} />
        {([[AD_MONITORING_UI.ruleHigh, RULES.refuse], [AD_MONITORING_UI.rulePasses, RULES.confirm], [AD_MONITORING_UI.ruleMedium, RULES.review]] as const).map(([title, list]) => (
          <div key={title.en} className="border-b border-line last:border-b-0">
            <h3 className="bg-surface-2 px-5 py-2 text-[12.5px] font-semibold text-muted">{say(title)}</h3>
            <ul className="divide-y divide-line">{list.map((r) => <li key={r.en} className="px-5 py-2.5 text-[13px]">{L(r)}</li>)}</ul>
          </div>
        ))}
      </Card>
      </>)}

      <Modal open={!!decide || !!review} onClose={close}
        title={say(review ? screeningActWords({ review: review.key }, reviewOrg?.short) : screeningActWords(decide?.clear ? "clear" : listing ? "listing" : "suspend", target?.o.short))}
        footer={<><button onClick={close} className={btn.ghost}>{say(UI.cancel)}</button><Btn wait={needOf([[!note.trim(), AD_MONITORING_UI.note]])} ask onClick={save} className={decide && !decide.clear && !listing ? btn.danger : btn.primary}>{decide ? (decide.clear ? say(AD_MONITORING_UI.clearTheAlert) : listing ? say(AD_MONITORING_UI.confirm) : say(AD_MONITORING_UI.suspend)) : say(AD_MONITORING_UI.save)}</Btn></>}>
        <p className="mb-3 text-[12.5px] text-muted">{review ? (review.relevant ? say(AD_MONITORING_UI.countedAsARiskIt) : say(AD_MONITORING_UI.notAConcernItNo)) : decide?.clear ? say(AD_MONITORING_UI.notTheListedPartyThe)
          : listing ? say(listingMeansWords(target!.a))
          : say(AD_MONITORING_UI.itsPeopleCanTAct)}</p>
        <textarea maxLength={TEXT_MAX.reason} value={note} onChange={(e) => setNote(e.target.value)} rows={3} aria-label={say(AD_MONITORING_UI.note)} className={field}
          placeholder={review ? say(AD_MONITORING_UI.eGADifferentPerson) : decide?.clear ? say(AD_MONITORING_UI.eGADifferentCompany) : listing ? say(AD_MONITORING_UI.eGSameNameAddress) : say(AD_MONITORING_UI.reasonTheCompanyAndIts)} />
      </Modal>
      <DocModal docId={view} st={me.st} onClose={() => setView(null)} />
    </>
  );
}

type National = { ref: string; kind: string; names: string[]; countries: string[]; decision: string | null; listed_on: string | null };
type ListsStatus = { on: boolean; screened: number; matched: number; hits: number;
  lists: { id: SanctionList; published: string; entries: number; fetched_at: string | null; checked_at: string | null; error: string | null }[]; national?: National[] };
const KINDS = ["entity", "person", "vessel", "aircraft"] as const;
const KIND_WORD = LISTED_KIND;

/** Kuwait's national list (Ministerial Resolution 176/2025): its Committee mails its decisions, so Sila's reviewer enters
 * each listing, and lifts one, with the decision's number and day (audit 228 KRC-05). Screened like every other list: a
 * match is the reviewer's to decide, never a block. */
function NationalList({ s, onChange }: { s: ListsStatus; onChange: (s: ListsStatus) => void }) {
  const { lang } = useT();
  const say = useSay();
  const [decision, setDecision] = useState(""), [decided, setDecided] = useState(""), [names, setNames] = useState(""), [kind, setKind] = useState<(typeof KINDS)[number]>("entity"), [countries, setCountries] = useState("");
  const [busy, setBusy] = useState(false), [problem, setProblem] = useState<Bi | null>(null);
  const post = (body: object) => { setBusy(true); setProblem(null); return api<ListsStatus>("POST", "/api/screening/national", body).then(() => api<ListsStatus>("GET", "/api/screening")).then(onChange).catch((e: unknown) => setProblem(refusalWords(e))).finally(() => setBusy(false)); };
  const listed = names.split("\n").map((x) => x.trim()).filter(Boolean);
  const codes = countries.toUpperCase().split(/[\s,]+/).filter(Boolean);
  const add = () => post({ act: "list", decision: decision.trim(), decided, kind, names: listed, countries: codes }).then(() => { setNames(""); setCountries(""); });
  return (
    <div className="border-t border-line px-5 py-4">
      <p className="text-[13px] font-semibold">{say(AD_MONITORING_UI.nationalDecision)}</p>
      <p className="mt-0.5 text-[12px] text-muted">{say(AD_MONITORING_UI.nationalHow)}</p>
      {problem && <p role="alert" className="mt-2 text-[12.5px] text-bad">{say(problem)}</p>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="kw-decision" className={label}>{say(AD_MONITORING_UI.decisionNo)}</label><input id="kw-decision" maxLength={TEXT_MAX.paperNo} value={decision} onChange={(e) => setDecision(e.target.value)} autoComplete="off" className={cx(field, "ltr font-mono")} /></div>
        <div><label htmlFor="kw-decided" className={label}>{say(AD_MONITORING_UI.decidedOn)}</label><DateField id="kw-decided" value={decided} onChange={setDecided} className={cx(field, "ltr")} /></div>
        <div className="sm:col-span-2"><label htmlFor="kw-names" className={label}>{say(AD_MONITORING_UI.listedNames)}</label><textarea id="kw-names" rows={3} maxLength={TEXT_MAX.text} value={names} onChange={(e) => setNames(e.target.value)} className={field} /></div>
        <div><label htmlFor="kw-kind" className={label}>{say(AD_MONITORING_UI.listedKind)}</label>
          <Select id="kw-kind" value={kind} onChange={(e) => setKind(e.target.value as (typeof KINDS)[number])} className={field}>{KINDS.map((k) => <option key={k} value={k}>{say(KIND_WORD[k])}</option>)}</Select></div>
        <div><label htmlFor="kw-countries" className={label}>{say(AD_MONITORING_UI.listedCountries)}</label><input id="kw-countries" maxLength={TEXT_MAX.label} value={countries} onChange={(e) => setCountries(e.target.value)} autoComplete="off" className={cx(field, "ltr font-mono")} /></div>
      </div>
      <div className="mt-3"><Btn wait={needOf([[!decision.trim(), AD_MONITORING_UI.decisionNo], [!decided, AD_MONITORING_UI.decidedOn], [!listed.length, AD_MONITORING_UI.listedNames]])} onClick={add} disabled={busy} className={btn.primary}>{say(AD_MONITORING_UI.listThem)}</Btn></div>
      {!s.national?.length ? <p className="mt-3 text-[12px] text-muted">{say(AD_MONITORING_UI.nationalNone)}</p> : (
        <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
          {s.national.map((n) => (
            <li key={n.ref} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[12.5px]">
              <span className="min-w-0"><span className="font-medium">{n.names.join(" · ")}</span> <span className="text-muted">· {say(KIND_WORD[n.kind as (typeof KINDS)[number]] ?? LISTED_KIND.entity)} · <span className="ltr font-mono">{n.decision ?? n.ref}</span>{n.listed_on ? <> · {fmtDate(n.listed_on, lang)}</> : null}</span></span>
              <Btn wait={needOf([[!decision.trim(), AD_MONITORING_UI.decisionNo], [!decided, AD_MONITORING_UI.decidedOn]])} onClick={() => post({ act: "delist", decision: decision.trim(), decided, ref: n.ref })} disabled={busy} className={cx(btn.ghost, "px-2 py-0.5 text-[12px]")}>{say(AD_MONITORING_UI.liftIt)}</Btn>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The sanctions lists as Sila last fetched them, when each was published and checked, and screening again now. */
function Lists() {
  const { L, lang } = useT();
  const say = useSay();
  const [s, setS] = useState<ListsStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Bi | null>(null);
  useEffect(() => { api<ListsStatus>("GET", "/api/screening").then(setS).catch((e: unknown) => setProblem(refusalWords(e))); }, []);
  const run = () => { setBusy(true); setProblem(null); api<ListsStatus>("POST", "/api/screening/run", {}).then(setS).catch((e: unknown) => setProblem(refusalWords(e))).finally(() => setBusy(false)); };
  return (
    <Card>
      <CardHeader title={say(AD_MONITORING_UI.sanctionsLists)} sub={s?.on ? say(screenedWords(s.screened, s.hits)) : s ? say(AD_MONITORING_UI.screeningIsOff) : undefined}
        action={s?.on ? <button onClick={run} disabled={busy} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{busy ? say(AD_MONITORING_UI.screening2) : say(AD_MONITORING_UI.screenNow)}</button> : undefined} />
      {problem && <p role="alert" className="px-5 pt-3 text-[12.5px] text-bad">{say(problem)}</p>}
      {s && !s.lists.length ? <Empty icon="verify" title={say(AD_MONITORING_UI.notFetchedYet)} /> : (
        <ul className="divide-y divide-line">
          {(s?.lists ?? []).map((l) => (
            <li key={l.id} className="px-5 py-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13.5px] font-semibold">{L(SANCTION_LIST[l.id])}{l.entries ? <span className="text-[12px] font-normal text-muted">{say(listedWords(l.entries))}</span> : null}</div>
              <div className="mt-0.5 text-[12px] text-muted">
                {l.published ? <>{say(AD_MONITORING_UI.published)} {fmtDate(l.published, lang)}</> : say(AD_MONITORING_UI.neverFetched)}
                {l.checked_at ? <> · {say(AD_MONITORING_UI.checked)} {fmtDate(l.checked_at, lang, true)}</> : null}
              </div>
              {l.error && <p className="mt-1 text-[12px] text-bad">{say(AD_MONITORING_UI.lastFetchFailed)}: <span className="ltr">{l.error}</span></p>}
            </li>
          ))}
        </ul>
      )}
      {s?.on && <NationalList s={s} onChange={setS} />}
    </Card>
  );
}
