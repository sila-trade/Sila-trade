"use client";
import { useState } from "react";
import { isRefusal } from "@/lib/sila/agency";
import { canRecordAfterFiling } from "@/lib/sila/policy";
import { kwDayOf, fmtDate } from "@/lib/format";
import type { Me } from "@/lib/sila/me";
import { recordAfterFiling } from "@/lib/sila/store";
import type { Shipment } from "@/lib/sila/types";
import { useT } from "../i18n-provider";
import { btn, cx, field, label, More } from "../ui";
import { useTx } from "./bits";
import { DOC } from "@/lib/sila/catalog";

/**
 * After the filing: what customs decided as MicroClear shows it (the physical examination, the release), as recorded on
 * the file by an officer or the broker, and, for them, a way to record it. Optional: the decision is customs', in
 * MicroClear; recording it lets the importer's side and the post read where the goods stand (docs/adr/0028).
 */
export function AfterFiling({ s, me }: { s: Shipment; me: Me }) {
  const { L, lang } = useT();
  const tx = useTx();
  const d = s.declaration;
  const who = (p: string, org: string) => `${L(me.st.people[p]?.name ?? me.st.orgs[org]?.short ?? { en: "", ar: "" })}`;
  const rows: [string, string][] = [];
  if (d.examination) rows.push([tx("Physical examination", "المعاينة"), `${d.examination.result === "matches" ? tx("Matches the declaration", "مطابقة للبيان") : d.examination.note ?? ""} · ${fmtDate(d.examination.on, lang)} · ${who(d.examination.by, d.examination.org)}`]);
  if (d.release) rows.push([tx("Released", "الإفراج"), `${d.release.ref ? `${d.release.ref} · ` : ""}${fmtDate(d.release.on, lang)} · ${who(d.release.by, d.release.org)}`]);
  if (d.disposal) rows.push([d.disposal.how === "reexport" ? tx("Re-export declared", "بيان إعادة التصدير") : tx("Destruction under customs' supervision", "الإتلاف تحت إشراف الجمارك"), `${d.disposal.ref} · ${fmtDate(d.disposal.on, lang)} · ${who(d.disposal.by, d.disposal.org)}`]);
  const can = canRecordAfterFiling(me.st, me.actor, s);
  if (d.state !== "filed" || (!rows.length && !can)) return null;
  return (
    <div className="space-y-2.5 text-[12.5px]">
      {rows.length > 0 && <dl className="divide-y divide-line rounded-xl border border-line">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-3.5 py-2"><dt className="shrink-0 text-muted">{k}</dt><dd className="min-w-0 text-end">{v}</dd></div>)}</dl>}
      {can && !d.release && !d.disposal && <More show={tx("Record what the customs system shows (optional)", "سجّلوا ما يظهر في النظام الجمركي (اختياري)")} hide={tx("Hide", "إخفاء")}><RecordForm s={s} me={me} /></More>}
    </div>
  );
}

function RecordForm({ s, me }: { s: Shipment; me: Me }) {
  const tx = useTx();
  // goods an agency refused are re-exported or destroyed, not released: what the broker filed for them is recorded instead
  const refused = Object.values(s.agencies ?? {}).some((x) => !!x.outcome && isRefusal(x.outcome.kind));
  const kinds = refused ? (["examination", "reexport", "destroy"] as const) : (["examination", "release"] as const);
  const [kind, setKind] = useState<(typeof kinds)[number]>(s.declaration.examination ? kinds[1] : "examination");
  const [result, setResult] = useState<"matches" | "differs">("matches");
  const [note, setNote] = useState("");
  const [ref, setRef] = useState("");
  const [on, setOn] = useState(kwDayOf(new Date().toISOString()));
  const ready = kind === "examination" ? result === "matches" || !!note.trim() : /^[A-Za-z0-9][A-Za-z0-9/.-]{2,39}$/.test(ref.trim());
  const go = () => recordAfterFiling(me.actor, s.id, kind, kind === "examination" ? { result, ...(note.trim() ? { note: note.trim() } : {}), on } : { ref: ref.trim(), on });
  return (
    <div className="mt-2 space-y-2.5">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">{tx("What to record", "ما يُسجَّل")}</legend>
        {kinds.map((k) => (
          <label key={k} className={cx("flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5", kind === k ? "border-sea-400 bg-accent-soft" : "border-line")}>
            <input type="radio" name="after" checked={kind === k} onChange={() => setKind(k)} className="size-4" />
            {{ examination: tx("Physical examination", "المعاينة"), release: tx(DOC.RELEASE.short.en, DOC.RELEASE.short.ar), reexport: tx("Re-export declared", "بيان إعادة التصدير"), destroy: tx("Destruction", "الإتلاف") }[k]}
          </label>
        ))}
      </fieldset>
      {kind === "examination" ? <>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{tx("Result", "النتيجة")}</legend>
          {(["matches", "differs"] as const).map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2"><input type="radio" name="exam" checked={result === r} onChange={() => setResult(r)} className="size-4" />{r === "matches" ? tx("Matches the declaration", "مطابقة للبيان") : tx("Differs from the declaration", "تختلف عن البيان")}</label>
          ))}
        </fieldset>
        {result === "differs" && <div><label htmlFor="exam-note" className={label}>{tx("What differed", "ما اختلف")}</label><input id="exam-note" value={note} onChange={(e) => setNote(e.target.value)} className={cx(field, "py-2")} /></div>}
      </> : <div><label htmlFor="rel-ref" className={label}>{kind === "release" ? tx("Release reference in the customs system", "مرجع الإفراج في النظام الجمركي") : tx("Reference in the customs system", "المرجع في النظام الجمركي")}</label><input id="rel-ref" value={ref} onChange={(e) => setRef(e.target.value)} autoComplete="off" spellCheck={false} className={cx(field, "ltr py-2 font-mono")} /></div>}
      <div><label htmlFor="after-on" className={label}>{tx("On", "بتاريخ")}</label><input id="after-on" type="date" value={on} max={kwDayOf(new Date().toISOString())} onChange={(e) => setOn(e.target.value)} className={cx(field, "ltr py-2")} /></div>
      <button disabled={!ready} onClick={go} className={cx(btn.primary, "w-full sm:w-auto")}>{tx("Record it", "سجّلوه")}</button>
    </div>
  );
}
