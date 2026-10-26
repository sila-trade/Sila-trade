"use client";
import { useState } from "react";
import { fmtDate, kwDayOf } from "@/lib/format";
import { type EndStep, endingOf, RECORDED, stepNow } from "@/lib/sila/ending";
import type { Me } from "@/lib/sila/me";
import { canRecordStep } from "@/lib/sila/policy";
import { recordStep } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, field, label } from "../ui";
import { useNow, useTx } from "./bits";
import { Cites } from "./law";
import { StepList } from "./steps";

/**
 * What follows the declaration, to the goods free to sell (ending.ts): the duty, each body's decision, customs' release
 * and the gate pass, the goods received, the holds that outlast the release and the dated obligations. The importer and
 * its broker record each step with the reference the body or system gave it; a desk on Sila records its own decision.
 */
export function EndingCard({ s, me, className }: { s: Shipment; me: Me; className?: string }) {
  const { L, lang } = useT();
  const tx = useTx();
  const now = useNow();
  const steps = endingOf(me.st, s, now);
  if (!steps.length) return null;
  const can = canRecordStep(me.st, me.actor, s);
  const cur = stepNow(steps);
  const free = steps.find((x) => x.id === "free")?.state === "done";
  const held = steps.filter((x) => x.state === "held");
  const who = (p?: string, org?: string) => L(me.st.people[p ?? ""]?.name ?? me.st.orgs[org ?? ""]?.short ?? { en: "", ar: "" });
  const status = free ? tx("Free to sell", "حرة للبيع") : cur ? tx(`Now: ${cur.name.en.toLowerCase()}`, `الآن: ${cur.name.ar}`)
    : held.length ? tx(`Held: ${held.map((x) => x.name.en.toLowerCase()).join(", ")}`, `محتجزة: ${held.map((x) => x.name.ar).join("، ")}`)
      : tx("After the filing", "بعد التقديم");
  return (
    <StepList className={className} title={tx("To the goods free to sell", "حتى تصبح البضاعة حرة للبيع")} status={status}
      steps={steps.map((x) => ({
        name: L(x.name), done: L(x.done),
        state: x.state === "done" ? "done" : x.id === cur?.id ? "current" : "later",
        meta: x.rec && <>{x.rec.ref && <span className="ltr font-mono">{x.rec.ref}</span>}{x.rec.ref && " · "}{fmtDate(x.rec.on, lang)}{(x.rec.by || x.rec.org) && <> · {who(x.rec.by, x.rec.org)}</>}</>,
        hint: <>{x.hint && L(x.hint)}{x.due && <> · {tx("by", "بحلول")} {fmtDate(x.due, lang)}</>}{x.cite && <> <Cites cs={x.cite} /></>}</>,
        body: <StepBody s={s} me={me} x={x} can={can} />,
      }))} />
  );
}

function StepBody({ s, me, x, can }: { s: Shipment; me: Me; x: EndStep; can: boolean }) {
  const { L, lang } = useT();
  const tx = useTx();
  const recordable = (RECORDED as readonly string[]).includes(x.id) || x.id.startsWith("decision:");
  const hint = <p className="text-muted">{x.hint && L(x.hint)}{x.due && <> · {tx("by", "بحلول")} {fmtDate(x.due, lang)}</>}</p>;
  if (!can || !recordable) return hint;
  return <>{hint}<RecordForm s={s} me={me} x={x} /></>;
}

function RecordForm({ s, me, x }: { s: Shipment; me: Me; x: EndStep }) {
  const tx = useTx();
  const decision = x.id.startsWith("decision:");
  const [kind, setKind] = useState<"released" | "refused">("released");
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(kwDayOf(new Date().toISOString()));
  const needsRef = x.id !== "delivered";
  const ready = !needsRef || /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref.trim());
  const go = () => recordStep(me.actor, s.id, x.id, { ...(ref.trim() ? { ref: ref.trim() } : {}), on, ...(decision ? { kind } : {}) });
  return (
    <div className="space-y-2.5">
      {decision && (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{tx("Its decision", "قرارها")}</legend>
          {(["released", "refused"] as const).map((k) => (
            <label key={k} className={cx("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5", kind === k ? "border-sea-400 bg-accent-soft" : "border-line")}>
              <input type="radio" name={`decision-${x.id}`} checked={kind === k} onChange={() => setKind(k)} className="size-4" />
              {k === "released" ? tx("Released", "أُفرج عنها") : tx("Refused", "مرفوضة")}
            </label>
          ))}
        </fieldset>
      )}
      {needsRef && <div><label htmlFor={`ref-${x.id}`} className={label}>{decision ? tx("Its reference, from its notice", "مرجعها، من إشعارها") : tx("Reference", "المرجع")}</label>
        <input id={`ref-${x.id}`} value={ref} onChange={(e) => setRef(e.target.value)} className={cx(field, "ltr py-2 font-mono")} /></div>}
      <div><label htmlFor={`on-${x.id}`} className={label}>{tx("On", "بتاريخ")}</label>
        <input id={`on-${x.id}`} type="date" value={on} max={kwDayOf(new Date().toISOString())} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr py-2")} /></div>
      <button disabled={!ready} onClick={go} className={cx(btn.primary, "w-full sm:w-auto")}>{tx("Record it", "سجّلوه")}</button>
    </div>
  );
}
