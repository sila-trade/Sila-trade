"use client";
import { Badge, Card, CardHeader, cx, PageHeader } from "@/components/ui";
import { useTx } from "@/components/sila/bits";
import { DOC, GOODS, LAYER, MILESTONE, MODE, PROFILE } from "@/lib/sila/catalog";
import { useMe } from "@/lib/sila/me";
import { toggleRule } from "@/lib/sila/store";
import type { Layer } from "@/lib/sila/types";
import { useT } from "@/components/i18n-provider";

const LAYERS: Layer[] = ["baseline", "origin", "mode", "goods"];

/** Kuwait's document rules: the source of every checklist (07 §5.2). In the pilot, KGAC approves them for its lane. */
export default function Rules() {
  const me = useMe();
  const { L, lang } = useT();
  const tx = useTx();
  if (!me) return null;
  const st = me.st;
  const used = (id: string) => st.shipments.filter((s) => s.checklist.some((i) => i.rule === id)).length;
  const when = (r: (typeof st.rules)[number]) => [
    r.when.modes?.map((m) => L(MODE[m])).join(" / "),
    r.when.origin === "gcc" ? tx("GCC origin", "منشأ خليجي") : r.when.origin === "non_gcc" ? tx("Non-GCC origin", "منشأ غير خليجي") : "",
    r.when.goods?.map((g) => L(GOODS[g].name)).join(" / "),
  ].filter(Boolean).join(" · ") || tx("Every import", "كل استيراد");
  return (
    <>
      <PageHeader eyebrow={tx("Sila operations · platform", "عمليات صلة · المنصة")} title={lang === "ar" ? <>قواعد <em>المستندات</em></> : <>Document <em>rules</em></>}
        sub={tx("A baseline for every import, then layers for origin, transport and goods type. Kuwait already holds restrictions per HS code with the approving agency; these rules mirror that. Changes apply to new files; KGAC approves the rules for its pilot lane.", "أساس لكل استيراد ثم طبقات للمنشأ والنقل ونوع البضاعة. تحتفظ الكويت بالقيود لكل رمز مع الجهة المعتمدة، وهذه القواعد تعكس ذلك. تسري التغييرات على الملفات الجديدة؛ وتعتمد الجمارك القواعد لمسار التجربة.")} />
      <div className="space-y-6">
        {LAYERS.map((layer) => {
          const rules = st.rules.filter((r) => r.layer === layer);
          return (
            <Card key={layer}>
              <CardHeader eyebrow={L(LAYER[layer])} title={tx(`${rules.length} rules`, `${rules.length} قواعد`)} />
              <ul className="divide-y divide-line">
                {rules.map((r) => (
                  <li key={r.id} className={cx("flex flex-wrap items-start gap-x-5 gap-y-2 px-5 py-3.5", !r.active && "opacity-55")}>
                    <div className="min-w-0 flex-1 basis-72">
                      <div className="flex flex-wrap items-center gap-2"><span className="text-[13.5px] font-semibold">{L(DOC[r.type].name)}</span><span className="ltr font-mono text-[11px] text-faint">{r.id}</span></div>
                      <div className="mt-0.5 text-[12px] text-muted">{L(r.note)}</div>
                      <div className="mt-0.5 text-[11.5px] text-faint">{L(r.source)}</div>
                    </div>
                    <div className="w-56 text-[12px] text-muted"><div>{when(r)}</div><div className="text-faint">{r.owner === "broker" ? tx("Broker", "المخلّص") : L(PROFILE[r.owner])} · {L(MILESTONE[r.due].label)}</div></div>
                    <Badge tone="neutral">{tx(`${used(r.id)} file${used(r.id) === 1 ? "" : "s"}`, `${used(r.id)} ملفات`)}</Badge>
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
    </>
  );
}
