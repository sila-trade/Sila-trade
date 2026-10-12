"use client";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { Card, CardHeader, Tabs } from "@/components/ui";
import { BODIES, BODY, bodyName, type BodyId, cite, INSTRUMENTS } from "@/lib/sila/law";
import { REQUIREMENTS, type Requirement, type Trigger } from "@/lib/sila/requirements";
import type { Bi } from "@/lib/i18n";
import { Cites } from "./law";

// Sila's regulatory corpus on the admin's rules page (docs/adr/0025): the bodies that take part in an import, the
// instruments they act under (the texts Sila holds, article by article, and those it only cites), and the requirements
// the rules read on a file, each with the articles it rests on.

const b = (en: string, ar: string): Bi => ({ en, ar });
const STAGE: Record<Requirement["stage"], Bi> = {
  "before-import": b("Before importing", "قبل الاستيراد"), "before-shipment": b("Before shipping", "قبل الشحن"), "with-documents": b("With the documents", "مع المستندات"),
  "on-arrival": b("On arrival", "عند الوصول"), "before-release": b("Before release", "قبل الإفراج"),
};

/** A requirement's trigger in words: what on a file brings it in. */
function triggerText(t: Trigger): Bi {
  if ("always" in t) return b("Every import", "كل استيراد");
  if ("kgac" in t) return b(`Tariff lines naming agency ${t.kgac.join(", ")}`, `بنود التعرفة التي تذكر الجهة ${t.kgac.join("، ")}`);
  if ("prohibited" in t) return b("Tariff lines marked prohibited", "بنود التعرفة المحظورة");
  if ("hs" in t) return b(`Codes ${t.hs.slice(0, 6).join(", ")}${t.hs.length > 6 ? "…" : ""}`, `الرموز ${t.hs.slice(0, 6).join("، ")}${t.hs.length > 6 ? "…" : ""}`);
  if ("origin" in t) return t.origin === "gcc" ? b("Goods of a GCC State", "بضائع منشؤها دولة خليجية") : b("Goods of an Arab State", "بضائع منشؤها دولة عربية");
  if ("mode" in t) return b(`By ${t.mode.join(", ")}`, `بالنقل ${t.mode.join("، ")}`);
  if ("firstImport" in t) return b("First import of the product", "أول استيراد للمنتج");
  const parts = ("all" in t ? t.all : t.any).map(triggerText);
  const sep = "all" in t ? b(" and ", " و") : b(" or ", " أو ");
  return b(parts.map((p) => p.en).join(sep.en), parts.map((p) => p.ar).join(sep.ar));
}

export function LawCorpus() {
  const { L } = useT();
  const tx = useTx();
  const [view, setView] = useState<"requirements" | "instruments" | "bodies">("requirements");
  const held = INSTRUMENTS.filter((i) => i.text !== "reference");
  // the requirements by the body that decides them
  const by = new Map<BodyId, Requirement[]>();
  for (const r of REQUIREMENTS) by.set(r.body, [...(by.get(r.body) ?? []), r]);
  return (
    <div className="space-y-4">
      <Tabs value={view} onChange={setView} label={tx("Regulatory corpus", "السجل التنظيمي")} items={[
        { value: "requirements", label: tx("Requirements", "المتطلبات"), count: REQUIREMENTS.length },
        { value: "instruments", label: tx("Instruments", "التشريعات"), count: INSTRUMENTS.length },
        { value: "bodies", label: tx("Bodies", "الجهات"), count: BODIES.filter((x) => x.kgac?.length || x.id === "kgac").length },
      ]} />
      {view === "requirements" && [...by].map(([body, rs]) => (
        <Card key={body}>
          <CardHeader title={L(bodyName(body))} count={rs.length} />
          <ul className="divide-y divide-line">
            {rs.map((r) => (
              <li key={r.id} className="px-5 py-3 text-[12.5px]">
                <div className="text-fg">{L(r.what)}</div>
                <div className="mt-0.5 text-muted">{L(triggerText(r.when))} · {L(STAGE[r.stage])}{r.unmet ? <> · {tx("Otherwise", "وإلا")}: {L(r.unmet.what)}</> : null}</div>
                <Cites cs={r.cite} className="block" />
              </li>
            ))}
          </ul>
        </Card>
      ))}
      {view === "instruments" && (
        <Card>
          <CardHeader title={tx("Instruments", "التشريعات")} count={INSTRUMENTS.length} sub={tx(`${held.length} held article by article; the rest cited from their publisher`, `${held.length} محفوظة مادةً مادة؛ والباقي مذكور من ناشره`)} />
          <ul className="divide-y divide-line">
            {INSTRUMENTS.map((i) => (
              <li key={i.id} className="px-5 py-3 text-[12.5px]">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-medium text-fg">{L(i.title)}</span>
                  <span className="text-muted">{i.text === "reference" ? tx("Cited", "مذكور") : i.text === "partial" ? tx("Held in part", "محفوظ جزئياً") : tx("Held in full", "محفوظ كاملاً")}{i.status === "superseded" ? tx(" · superseded", " · ملغى") : i.status === "unverified" ? tx(" · not verified", " · غير متحقق منه") : ""}</span>
                </div>
                <div className="mt-0.5 text-muted">{L(BODY[i.body] ? bodyName(i.body) : i.short)}{i.kuwaitOnly ? tx(" · its site answers only from Kuwait", " · موقعه لا يُفتح إلا من داخل الكويت") : ""}</div>
                {i.via && <div className="text-faint">{L(i.via)}</div>}
                <div className="mt-0.5 flex flex-wrap gap-x-3">
                  {i.text !== "reference" && <Cites cs={cite(i.id)} />}
                  <a href={i.source} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-[12px] text-accent-text hover:underline">{tx("Source", "المصدر")} <ExternalLink className="size-3" /></a>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {view === "bodies" && (
        <Card>
          <CardHeader title={tx("Bodies in an import", "الجهات في الاستيراد")} />
          <ul className="divide-y divide-line">
            {BODIES.filter((x) => x.kgac?.length || x.id === "kgac").map((x) => (
              <li key={x.id} className="px-5 py-3 text-[12.5px]">
                <div className="font-medium text-fg">{L(bodyName(x.id))}</div>
                <div className="mt-0.5 text-muted">{L(x.role)}</div>
                <div className="text-faint">{x.kgac?.length ? tx(`KGAC agency ${x.kgac.join(", ")}`, `جهة الجمارك رقم ${x.kgac.join("، ")}`) : ""}{x.systems?.length ? `${x.kgac?.length ? " · " : ""}${x.systems.map((s) => L(s)).join(" · ")}` : ""} · {tx(`${(by.get(x.id) ?? []).length} requirements`, `${(by.get(x.id) ?? []).length} متطلبات`)}</div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
