"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { btn, Card, CardHeader, cx, field, label, Modal, PageHeader, TabBar, Tabs } from "@/components/ui";
import { RegChanges, RegSources } from "@/components/sila/regulation";
import { Circulars } from "@/components/sila/circulars";
import { LawCorpus } from "@/components/sila/law-corpus";
import { LIVE } from "@/lib/mode";
import { useTx } from "@/components/sila/bits";
import { DOC, GOODS, GOODS_ORDER, LAYER, MILESTONE, MILESTONES, MODE, POSTS, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { whenOf } from "@/lib/sila/process";
import { addRule, toggleRule } from "@/lib/sila/store";
import { DOC_TYPES, type DocType, type Goods, type Layer, type Milestone, type Mode, type Rule } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";
import { arFiles } from "@/lib/i18n";

const LAYERS: Layer[] = ["baseline", "origin", "mode", "goods", "terms", "payment"];
/** What each layer adds to a file's checklist. */
const LAYER_HINT: Record<Layer, { en: string; ar: string }> = {
  baseline: { en: "Every import, whatever the goods or the route.", ar: "جميع عمليات الاستيراد، أياً كانت البضاعة أو الطريق." },
  origin: { en: "By where the goods come from: inside the GCC or outside it.", ar: "بحسب منشأ البضاعة: داخل دول الخليج أو خارجها." },
  mode: { en: "By how the goods travel: sea, air or road.", ar: "بحسب وسيلة النقل: بحري أو جوي أو بري." },
  goods: { en: "By the agencies Kuwait's tariff names for each line; by the type of goods until the codes are known.", ar: "بحسب الجهات التي تذكرها التعرفة الكويتية لكل بند، وبنوع البضاعة حتى تُعرف الرموز." },
  terms: { en: "By the terms of sale on the invoice.", ar: "بحسب شروط البيع في الفاتورة." },
  payment: { en: "By how the importer pays: the parties' own documents, which no customs post turns off.", ar: "بحسب طريقة دفع المستورد: مستندات الطرفين، ولا يوقفها أي مركز جمركي." },
};

/** Kuwait's document rules: the source of every checklist (07 §5.2). In the pilot, KGAC approves them for its lane. */
export default function Rules() {
  const me = useMe();
  const { L } = useT();
  const tx = useTx();
  const [adding, setAdding] = useState(false);
  const [layer, setLayer] = useState<Layer>("baseline");
  const [view, setView] = useState<"rules" | "sources" | "law">("rules");
  const blank = { type: "HEALTH" as DocType, layer: "goods" as Layer, mode: "sea" as Mode, origin: "non_gcc" as "gcc" | "non_gcc", goods: "food" as Goods, owner: "exporter" as Rule["owner"], due: "before_arrival" as Milestone, note: "", source: "" };
  const [f, setF] = useState(blank);
  if (!me) return null;
  const st = me.st;
  const save = () => {
    const when: Rule["when"] = f.layer === "mode" ? { modes: [f.mode] } : f.layer === "origin" ? { origin: f.origin } : f.layer === "goods" ? { goods: [f.goods] } : {};
    addRule(me.actor, { layer: f.layer, type: f.type, owner: f.owner, due: f.due, when, note: { en: f.note.trim(), ar: f.note.trim() }, source: { en: f.source.trim(), ar: f.source.trim() } });
    setLayer(f.layer); setF(blank); setAdding(false);
  };
  const sel = (id: string, lab: string, value: string, on: (v: string) => void, opts: { v: string; l: string }[]) => (
    <div><label className={label} htmlFor={id}>{lab}</label><select id={id} value={value} onChange={(e) => on(e.target.value)} className={field}>{opts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}</select></div>
  );
  const owners: Rule["owner"][] = ["exporter", "forwarder", "importer", "broker", "agent", "freight"];
  const ownerName = (o: Rule["owner"]) => (o === "broker" ? tx("Broker", "المخلّص") : o === "agent" ? tx("Shipping agent", "الوكيل الملاحي") : o === "freight" ? tx("Forwarder, else importer", "وكيل الشحن، وإلا المستورد") : L(PROFILE[o]));
  const used = (id: string) => st.shipments.filter((s) => s.checklist.some((i) => i.rule === id)).length;
  const when = (r: (typeof st.rules)[number]) => L(whenOf(r));
  return (
    <>
      <PageHeader title={tx("Document rules", "قواعد المستندات")}
        sub={tx("A baseline for every import, then layers for origin, transport and goods type. Each post's head signs the rules for that post. Changes apply to new files and to open ones, where the document isn't in yet.", "أساس لكل استيراد، ثم طبقات للمنشأ والنقل ونوع البضاعة. يوقّع رئيس كل مركز قواعد مركزه، وتنطبق التغييرات على الملفات الجديدة وعلى المفتوحة ما لم يرد المستند بعد.")}
        actions={<button onClick={() => setAdding(true)} className={btn.primary}><Plus className="size-4" />{tx("Add a rule", "أضف قاعدة")}</button>} />
      <Modal open={adding} onClose={() => setAdding(false)} title={tx("Add a rule", "أضف قاعدة")} wide
        footer={<><button onClick={() => setAdding(false)} className={btn.secondary}>{tx("Cancel", "إلغاء")}</button><button disabled={!f.note.trim() || !f.source.trim()} onClick={save} className={btn.primary}>{tx("Add the rule", "أضف القاعدة")}</button></>}>
        <div className="grid gap-3 sm:grid-cols-2">
          {sel("ru-type", tx("Document", "المستند"), f.type, (v) => setF({ ...f, type: v as DocType }), DOC_TYPES.map((t) => ({ v: t, l: L(DOC[t].name) })))}
          {sel("ru-layer", tx("Applies to", "ينطبق على"), f.layer, (v) => setF({ ...f, layer: v as Layer }), (["baseline", "origin", "mode", "goods"] as Layer[]).map((x) => ({ v: x, l: L(LAYER[x]) })))}
          {f.layer === "mode" && sel("ru-mode", tx("Transport", "النقل"), f.mode, (v) => setF({ ...f, mode: v as Mode }), (["sea", "air", "land"] as Mode[]).map((m) => ({ v: m, l: L(MODE[m]) })))}
          {f.layer === "origin" && sel("ru-origin", tx("Origin", "المنشأ"), f.origin, (v) => setF({ ...f, origin: v as "gcc" | "non_gcc" }), [{ v: "non_gcc", l: tx("Non-GCC origin", "منشأ غير خليجي") }, { v: "gcc", l: tx("GCC origin", "منشأ خليجي") }])}
          {f.layer === "goods" && sel("ru-goods", tx("Goods", "البضاعة"), f.goods, (v) => setF({ ...f, goods: v as Goods }), GOODS_ORDER.map((g) => ({ v: g, l: L(GOODS[g].name) })))}
          {sel("ru-owner", tx("Who provides it", "من يقدّمه"), f.owner, (v) => setF({ ...f, owner: v as Rule["owner"] }), owners.map((o) => ({ v: o, l: ownerName(o) })))}
          {sel("ru-due", tx("When", "متى"), f.due, (v) => setF({ ...f, due: v as Milestone }), MILESTONES.map((m) => ({ v: m, l: L(MILESTONE[m].label) })))}
          <div className="sm:col-span-2"><label className={label} htmlFor="ru-note">{tx("What it must show, in one line", "ما يجب أن يتضمنه، في سطر")}</label><input id="ru-note" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} className={field} /></div>
          <div className="sm:col-span-2"><label className={label} htmlFor="ru-source">{tx("Source (the regulation or circular)", "المصدر (اللائحة أو التعميم)")}</label><input id="ru-source" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} className={field} /></div>
        </div>
        <p className="mt-3 text-[12.5px] text-muted">{tx("New files get it from now on, and so do open files until their declaration is approved.", "تحصل عليها الملفات الجديدة من الآن، وكذلك الملفات المفتوحة ما لم يُعتمد بيانها.")}</p>
      </Modal>
      <RegChanges st={st} />
      <div className="mb-4"><Tabs value={view} onChange={setView} label={tx("Document rules", "قواعد المستندات")}
        items={[{ value: "rules", label: tx("Rules", "القواعد"), count: st.rules.length }, { value: "law", label: tx("Law", "التشريعات") },
          { value: "sources" as const, label: tx("Sources", "المصادر"), count: st.regulation?.sources.length ?? 0 }]} /></div>
      {view === "sources" && <div className="space-y-6"><Circulars st={st} />{LIVE && <RegSources st={st} />}</div>}
      {view === "law" && <LawCorpus />}
      {view === "rules" && <>
      <TabBar label={tx("Rules by layer", "القواعد حسب الطبقة")} value={layer} onChange={setLayer}
        items={LAYERS.map((x) => ({ value: x, label: L(LAYER[x]), count: st.rules.filter((r) => r.layer === x).length }))} />
      <div className="space-y-6">
        {[layer].map((layer) => {
          const rules = st.rules.filter((r) => r.layer === layer);
          return (
            <Card key={layer}>
              <CardHeader title={L(LAYER[layer])} count={rules.length} sub={L(LAYER_HINT[layer])} />
              <ul className="divide-y divide-line">
                {rules.map((r) => (
                  <li key={r.id} className={cx("flex flex-wrap items-start gap-x-5 gap-y-2 px-5 py-3.5", !r.active && "opacity-55")}>
                    <div className="min-w-0 flex-1 basis-72">
                      <div className="text-[13.5px] font-semibold">{L(r.label ?? DOC[r.type].name)}</div>
                      <div className="mt-0.5 text-[12px] text-muted">{L(r.note)}</div>
                      <div className="mt-0.5 text-[12px] text-faint">{L(r.source)}</div>
                      {(() => {
                        // where the post's head turned it off, or hasn't signed it yet
                        const off = Object.entries(st.posts).filter(([, c]) => c.off.includes(r.id)).map(([p]) => L(POSTS[p].name));
                        const waits = r.layer === "baseline" ? [] : Object.entries(st.posts).filter(([, c]) => c.approved && !c.off.includes(r.id) && !c.approved.rules.includes(r.id)).map(([p]) => L(POSTS[p].name));
                        return (off.length > 0 || waits.length > 0) && <div className="mt-1 text-[12px] text-warn">{[off.length ? tx(`Off at ${off.join(", ")}`, `متوقفة في ${off.join("، ")}`) : "", waits.length ? tx(`Waiting for the head's signature at ${waits.join(", ")}`, `بانتظار توقيع رئيس ${waits.join("، ")}`) : ""].filter(Boolean).join(" · ")}</div>;
                      })()}
                    </div>
                    <div className="w-56 text-[12px] text-muted"><div>{when(r)}</div><div className="text-faint">{ownerName(r.owner)} · {L(MILESTONE[r.due].label)}</div></div>
                    <span className="w-16 text-[12.5px] tabular-nums text-muted">{tx(`${used(r.id)} file${used(r.id) === 1 ? "" : "s"}`, `${arFiles(used(r.id))}`)}</span>
                    <label className="flex cursor-pointer items-center gap-2 text-[12px] text-muted">
                      <input type="checkbox" checked={r.active} onChange={() => toggleRule(me.actor, r.id)} className="size-4 accent-[#0e2a4f]" />{r.active ? tx("On", "مفعّلة") : tx("Off", "متوقفة")}
                    </label>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
      </>}
    </>
  );
}
