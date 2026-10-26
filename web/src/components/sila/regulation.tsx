"use client";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { Badge, btn, Card, CardHeader, cx, field, label, Modal } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { api } from "@/lib/live/api";
import { DOC } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { decideRegChange } from "@/lib/sila/store";
import type { RegChange, State } from "@/lib/sila/types";
import { arN } from "@/lib/i18n";
import { approveReading, BanFormFor, ImpactOf, LiftForm, ReadingOf } from "./circulars";

// The regulation watcher on Sila's rules page (ADR 0016): what changed at the government sources the rules rest on,
// for a reviewer to say what it means for Sila's rules; and the sources it reads, with how each last went.

const lines = (c: RegChange) => c.added.length + c.removed.length + (c.more ?? 0);

/** The changes waiting for a reviewer, each with its lines on demand, and the decision, signed. */
export function RegChanges({ st }: { st: State }) {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  const open = (st.regChanges ?? []).filter((c) => c.state === "open");
  const [deciding, setDeciding] = useState<{ c: RegChange; outcome: "no_change" | "rules_changed" } | null>(null);
  const [note, setNote] = useState("");
  const [rules, setRules] = useState<string[]>([]);
  const [banning, setBanning] = useState<RegChange | null>(null);
  const [lifting, setLifting] = useState<RegChange | null>(null);
  if (!me || !open.length) return null;
  const close = () => { setDeciding(null); setNote(""); setRules([]); };
  const ruleName = (id: string) => { const r = st.rules.find((x) => x.id === id); return r ? `${id} · ${L(r.label ?? DOC[r.type].name)}` : id; };
  const ok = !!note.trim() && (deciding?.outcome !== "rules_changed" || rules.length > 0);
  return (
    <Card className="mb-6">
      <CardHeader title={tx("Changes at the sources", "تغييرات في المصادر")} count={open.length} sub={tx("What the publisher changed, and what it means for these rules.", "ما غيّره الناشر، وما يعنيه لهذه القواعد.")} />
      <ul className="divide-y divide-line">
        {open.map((c) => (
          <li key={c.id} className="px-5 py-4">
            <div className="flex flex-wrap items-start gap-x-4 gap-y-2">
              <div className="min-w-0 flex-1 basis-72">
                <div className="text-[13.5px] font-semibold">{L(c.title)}</div>
                <div className="mt-0.5 text-[12px] text-muted">{L(c.publisher)} · {tx("found", "رُصد")} {fmtDate(c.at, lang)} · <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-text">{tx("Open the source", "افتحوا المصدر")}<ExternalLink className="size-3" /></a></div>
                <div className="mt-0.5 text-[12px] text-faint">{tx("Rules that cite it", "القواعد التي تستند إليه")}: {c.rules.join(", ")}</div>
                {c.file ? <p className="mt-2 text-[12.5px]">{tx("Its document changed.", "تغيّر مستنده.")}</p> : (
                  <details className="mt-2 text-[12.5px]">
                    <summary className="cursor-pointer text-accent-text">{lines(c) === 1 ? tx("1 line changed", "تغيّر سطر واحد") : tx(`${lines(c)} lines changed`, `تغيّر ${arN(lines(c), ["سطر واحد", "سطران", "أسطر", "سطراً"])}`)}</summary>
                    <ul className="mt-2 space-y-1">
                      {c.added.map((l, i) => <li key={`a${i}`} dir="auto" className="rounded bg-ok-soft px-2 py-1 text-start"><span className="font-semibold text-ok">+ </span>{l}</li>)}
                      {c.removed.map((l, i) => <li key={`r${i}`} dir="auto" className="rounded bg-bad-soft px-2 py-1 text-start"><span className="font-semibold text-bad">− </span>{l}</li>)}
                      {!!c.more && <li className="text-muted">{tx(`and ${c.more} more at the source`, `و${c.more} غيرها في المصدر`)}</li>}
                    </ul>
                  </details>
                )}
                {/* the measure, or the lift, Sila read in it: the reviewer approves it as read, or corrects it */}
                {c.proposal && <div className="mt-2"><ReadingOf st={st} r={c.proposal} /></div>}
                {/* what the lines it now says touch in Sila: codes, goods, countries, requirements, open files */}
                {!c.file && c.added.length > 0 && <details className="mt-2 text-[12.5px]">
                  <summary className="cursor-pointer text-accent-text">{tx("What it touches", "ما يمسّه")}</summary>
                  <div className="mt-2"><ImpactOf st={st} text={c.added.join("\n")} /></div>
                </details>}
              </div>
              <div className="flex flex-wrap gap-2">
                {c.proposal && !c.proposal.missing.length && <button onClick={() => approveReading(me.actor, c.proposal!, c)} className={cx(btn.primary, "px-3 py-1.5 text-[12.5px]")}>{tx("Approve", "اعتمدوه")}</button>}
                <button onClick={() => (c.proposal?.action === "lift" ? setLifting(c) : setBanning(c))} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>
                  {c.proposal ? (c.proposal.missing.length ? tx("Complete it", "أكملوه") : tx("Correct it", "صحّحوه")) : tx("Record a measure from it", "سجّلوا إجراءً منه")}</button>
                <button onClick={() => { setNote(""); setRules([]); setDeciding({ c, outcome: "no_change" }); }} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{tx("No change to the rules", "لا تغيير في القواعد")}</button>
                <button onClick={() => { setNote(""); setRules([]); setDeciding({ c, outcome: "rules_changed" }); }} className={cx(c.proposal ? btn.secondary : btn.primary, "px-3 py-1.5 text-[12.5px]")}>{tx("Rules changed", "تغيّرت القواعد")}</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Modal open={!!deciding} onClose={close} wide
        title={deciding?.outcome === "rules_changed" ? tx("The rules changed for it", "تغيّرت القواعد بسببه") : tx("No change to the rules", "لا تغيير في القواعد")}
        footer={<><button onClick={close} className={btn.ghost}>{tx("Cancel", "إلغاء")}</button><button disabled={!ok} onClick={() => { if (deciding) decideRegChange(me.actor, deciding.c.id, deciding.outcome, note.trim(), deciding.outcome === "rules_changed" ? rules : undefined); close(); }} className={btn.primary}>{tx("Save", "حفظ")}</button></>}>
        {deciding?.outcome === "rules_changed" && (
          <fieldset className="mb-3">
            <legend className={label}>{tx("The rules changed (in the rules editor, or in a release)", "القواعد التي تغيّرت (في محرر القواعد أو في إصدار)")}</legend>
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-line p-2">
              {[...new Set([...deciding.c.rules, ...st.rules.map((r) => r.id)])].filter((id) => st.rules.some((r) => r.id === id)).map((id) => (
                <label key={id} className="flex cursor-pointer items-center gap-2 text-[12.5px]">
                  <input type="checkbox" checked={rules.includes(id)} onChange={(e) => setRules((x) => (e.target.checked ? [...x, id] : x.filter((y) => y !== id)))} className="size-4 accent-[#0e2a4f]" />
                  <span className={deciding.c.rules.includes(id) ? "font-medium" : "text-muted"}>{ruleName(id)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <label htmlFor="reg-note" className={label}>{tx("What changed, and why it does or doesn't touch the rules", "ما الذي تغيّر، ولماذا يمسّ القواعد أو لا يمسّها")}</label>
        <textarea id="reg-note" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={field} />
      </Modal>
      {banning && <BanFormFor st={st} text={banning.added.join("\n")} change={banning} onClose={() => setBanning(null)} />}
      {lifting?.proposal && <LiftForm st={st} body={lifting.proposal.body ?? "kgac"} lifts={lifting.proposal.lifts ?? []} reading={lifting.proposal} change={lifting} onClose={() => setLifting(null)} />}
    </Card>
  );
}

/** The sources the watcher reads, how each last went, the changes already decided, and reading them all now. */
export function RegSources({ st }: { st: State }) {
  const { L, lang } = useT();
  const tx = useTx();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [ran, setRan] = useState<{ changed: string[]; failed: string[] } & NonNullable<State["regulation"]> | null>(null);
  // after reading them now, the server's answer; until then, as the state last had them
  const r = ran ?? st.regulation;
  const decided = (st.regChanges ?? []).filter((c) => c.state !== "open");
  const every = r ? (r.every % 24 === 0 ? tx(r.every === 24 ? "every day" : r.every === 168 ? "every week" : `every ${r.every / 24} days`, r.every === 24 ? "كل يوم" : r.every === 168 ? "كل أسبوع" : `كل ${arN(r.every / 24, ["يوم", "يومين", "أيام", "يوماً"])}`) : tx(`every ${r.every} hours`, `كل ${arN(r.every, ["ساعة", "ساعتين", "ساعات", "ساعة"])}`)) : "";
  const run = () => { setBusy(true); setProblem(""); api<{ changed: string[]; failed: string[] } & NonNullable<State["regulation"]>>("POST", "/api/regulation/check", {}).then(setRan).catch((e: Error) => setProblem(e.message)).finally(() => setBusy(false)); };
  const name = (id: string) => st.people[id]?.name ? L(st.people[id].name) : "";
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={tx("Sources", "المصادر")} count={r?.sources.length ?? 0} sub={r ? tx(`Read ${every}`, `تُقرأ ${every}`) : undefined}
          action={<button onClick={run} disabled={busy} className={cx(btn.secondary, "px-3 py-1.5 text-[12.5px]")}>{busy ? tx("Reading…", "جارٍ القراءة…") : tx("Read them now", "اقرؤوها الآن")}</button>} />
        {problem && <p role="alert" className="px-5 pt-3 text-[12.5px] text-bad">{problem}</p>}
        {ran && <p role="status" className="px-5 pt-3 text-[12.5px] text-muted">{ran.changed.length ? tx(`${ran.changed.length} changed`, `تغيّر ${ran.changed.length}`) : tx("Nothing changed", "لم يتغيّر شيء")}{ran.failed.length ? tx(` · ${ran.failed.length} couldn't be read`, ` · تعذّرت قراءة ${ran.failed.length}`) : ""}</p>}
        <ul className="divide-y divide-line">
          {(r?.sources ?? []).map((s) => (
            <li key={s.id} className="flex flex-wrap items-start gap-x-4 gap-y-1 px-5 py-3.5">
              <div className="min-w-0 flex-1 basis-72">
                <div className="text-[13.5px] font-semibold">{L(s.title)}</div>
                <div className="mt-0.5 text-[12px] text-muted">{L(s.publisher)} · <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-text">{new URL(s.url).host}<ExternalLink className="size-3" /></a></div>
                <div className="mt-0.5 text-[12px] text-faint">{tx("Rules that cite it", "القواعد التي تستند إليه")}: {s.rules.join(", ")}</div>
                {s.kuwaitOnly && <p className="mt-1 text-[12px] text-muted">{tx("Answers only from Kuwait: read once Sila is hosted there", "يجيب من الكويت فقط: يُقرأ عند استضافة صلة هناك")}</p>}
                {s.error && <p className="mt-1 text-[12px] text-bad">{tx("Couldn't be read", "تعذّرت القراءة")}: <span className="ltr">{s.error}</span></p>}
              </div>
              <div className="w-48 text-[12px] text-muted">
                <div>{s.checked ? <>{tx("Read", "قُرئ")} {fmtDate(s.checked, lang, true)}</> : tx("Not read yet", "لم يُقرأ بعد")}</div>
                {s.changed && <div className="text-faint">{tx("Last changed", "آخر تغيير")} {fmtDate(s.changed, lang)}</div>}
              </div>
              {s.error && <Badge tone="bad">{tx("Unreachable", "غير متاح")}</Badge>}
            </li>
          ))}
        </ul>
      </Card>
      {!!decided.length && (
        <Card>
          <CardHeader title={tx("Reviewed", "رُوجعت")} count={decided.length} />
          <ul className="divide-y divide-line">
            {decided.map((c) => (
              <li key={c.id} className="px-5 py-3 text-[12.5px]">
                <span className="font-medium">{L(c.title)}</span>
                <span className="text-muted"> · {c.state === "no_change" ? tx("no change to the rules", "لا تغيير في القواعد") : c.state === "measure" ? tx(`ban recorded: ${c.decided?.note ?? ""}`, `سُجّل الحظر: ${c.decided?.note ?? ""}`) : tx(`rules ${c.decided?.rules.join(", ")}`, `القواعد ${c.decided?.rules.join("، ")}`)} · {name(c.decided?.by ?? "")} · {c.decided ? fmtDate(c.decided.at, lang) : ""}</span>
                {c.decided?.note && <div className="mt-0.5 text-muted">{c.decided.note}</div>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
