"use client";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { useT } from "@/components/i18n-provider";
import { useTx } from "@/components/sila/bits";
import { Card, CardHeader, Tabs } from "@/components/ui";
import { BODIES, BODY, bodyName, type BodyId, cite, type Instrument, INSTRUMENTS } from "@/lib/sila/law";
import { DOC } from "@/lib/sila/catalog";
import { REQUIREMENTS, type Requirement, triggerText } from "@/lib/sila/regulation";
import type { Bi } from "@/lib/i18n";
import { GroupBack, GroupList } from "./groups";
import { Cites } from "./law";

// Sila's regulatory corpus on the admin's rules page (docs/adr/0025): the bodies that take part in an import, the
// instruments they act under (the texts Sila holds, article by article, and those it only cites), and the requirements
// the rules read on a file, each with the articles it rests on.

const b = (en: string, ar: string): Bi => ({ en, ar });
const STAGE: Record<Requirement["stage"], Bi> = {
  "before-import": b("Before importing", "قبل الاستيراد"), "before-shipment": b("Before shipping", "قبل الشحن"), "with-documents": b("With the documents", "مع المستندات"),
  "on-arrival": b("On arrival", "عند الوصول"), "before-release": b("Before release", "قبل الإفراج"),
};

/** The instruments by what they are, as practice sorts them: the GCC's, Kuwait's laws, its decrees and resolutions,
 * customs' instructions, the agencies' lists and guides, the international rules, the government's e-services. */
const KINDS: { key: string; name: Bi; holds: (i: Instrument) => boolean }[] = [
  { key: "gcc", name: b("GCC laws and agreements", "القوانين والاتفاقيات الخليجية"), holds: (i) => i.kind === "gcc-law" || (i.kind === "agreement" && i.body === "gcc") },
  { key: "laws", name: b("Laws and decree-laws", "القوانين والمراسيم بقوانين"), holds: (i) => ["law", "decree-law", "amiri-decree"].includes(i.kind) },
  { key: "resolutions", name: b("Decrees, resolutions and decisions", "المراسيم والقرارات"), holds: (i) => ["ministerial-resolution", "decision", "regulation"].includes(i.kind) },
  { key: "customs", name: b("Customs instructions and the tariff", "التعليمات الجمركية والتعرفة"), holds: (i) => i.kind === "instruction" || i.kind === "data" },
  { key: "lists", name: b("Lists, guides and technical regulations", "القوائم والأدلة واللوائح الفنية"), holds: (i) => ["list", "guideline", "technical-regulation"].includes(i.kind) },
  { key: "international", name: b("International conventions and rules", "الاتفاقيات والقواعد الدولية"), holds: (i) => ["convention", "rules", "model-law", "standard"].includes(i.kind) || (i.kind === "agreement" && i.body !== "gcc") },
  { key: "services", name: b("Government e-services", "الخدمات الحكومية الإلكترونية"), holds: (i) => i.kind === "service" },
];
const kindOf = (i: Instrument) => KINDS.find((k) => k.holds(i))?.key ?? "other";

export function LawCorpus() {
  const { L } = useT();
  const tx = useTx();
  const [view, setView] = useState<"requirements" | "instruments" | "bodies">("requirements");
  // the body or the kind open, one at a time
  const [open, setOpen] = useState("");
  const show = (v: typeof view) => { setView(v); setOpen(""); };
  const held = INSTRUMENTS.filter((i) => i.text !== "reference");
  const kinds = [...KINDS, { key: "other", name: b("Other", "أخرى"), holds: () => false }].map((k) => ({ ...k, of: INSTRUMENTS.filter((i) => kindOf(i) === k.key) })).filter((k) => k.of.length);
  // the requirements by the body that decides them, and by its authority (a department's under the ministry or authority
  // it is part of), in the order Sila lists the bodies
  const by = new Map<BodyId, Requirement[]>();
  for (const r of REQUIREMENTS) by.set(r.body, [...(by.get(r.body) ?? []), r]);
  const top = (id: BodyId) => BODY[id]?.parent ?? id;
  const authorities = [...new Set([...BODIES.map((x) => x.id), ...by.keys()].map(top))].filter((a) => [...by.keys()].some((x) => top(x) === a));
  const within = (a: BodyId) => [...by].filter(([x]) => top(x) === a).sort(([x], [y]) => (x === a ? -1 : y === a ? 1 : 0));
  return (
    <div className="space-y-4">
      <Tabs value={view} onChange={show} label={tx("Regulatory corpus", "السجل التنظيمي")} items={[
        { value: "requirements", label: tx("Requirements", "المتطلبات"), count: REQUIREMENTS.length },
        { value: "instruments", label: tx("Instruments", "التشريعات"), count: INSTRUMENTS.length },
        { value: "bodies", label: tx("Bodies", "الجهات"), count: BODIES.filter((x) => x.kgac?.length || x.id === "kgac").length },
      ]} />
      {view === "requirements" && !open && (
        <Card>
          <CardHeader title={tx("Requirements by body", "المتطلبات حسب الجهة")} count={REQUIREMENTS.length} />
          <GroupList label={tx("Bodies", "الجهات")} onOpen={setOpen} groups={authorities.map((a) => {
            const deps = within(a).filter(([x]) => x !== a).length;
            return { key: a as string, name: L(bodyName(a)), count: within(a).reduce((n, [, rs]) => n + rs.length, 0), sub: deps ? tx(`With ${deps} of its departments`, `مع ${deps} من إداراتها`) : undefined };
          })} />
        </Card>
      )}
      {view === "requirements" && open && (
        <Card>
          <GroupBack all={tx("All bodies", "كل الجهات")} here={L(bodyName(open as BodyId))} count={within(open as BodyId).reduce((n, [, rs]) => n + rs.length, 0)} onBack={() => setOpen("")} />
          {within(open as BodyId).map(([body, rs]) => (
            <div key={body}>
              {/* (a department's own, under its name; the authority's own first, under none) */}
              {body !== open && <div className="border-t border-line bg-surface-2/60 px-5 py-1.5 text-[12px] font-semibold text-muted">{L(bodyName(body))}</div>}
              <ul className="divide-y divide-line">
                {rs.map((r) => (
                  <li key={r.id} className="px-5 py-3 text-[12.5px]">
                    <div className="text-fg">{L(r.what)}</div>
                    <div className="mt-0.5 text-muted">{L(triggerText(r.when))} · {L(STAGE[r.stage])}{r.unmet ? <> · {tx("Otherwise", "وإلا")}: {L(r.unmet.what)}</> : null}</div>
                    {r.ask && !r.onList && <div className="text-muted">{tx("On the checklist", "في قائمة المستندات")}: {L(r.ask.label ?? DOC[r.doc!].name)}</div>}
                    {r.onList && <div className="text-muted">{tx("Applies where it is on", "ينطبق حيث يرد في")} {L(r.onList)}</div>}
                    <Cites cs={r.cite} className="block" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Card>
      )}
      {view === "instruments" && !open && (
        <Card>
          <CardHeader title={tx("Instruments", "التشريعات")} count={INSTRUMENTS.length} sub={tx(`${held.length} held article by article. The rest cited from their publisher`, `${held.length} محفوظة مادةً مادة، والباقي مذكور من ناشره`)} />
          <GroupList label={tx("Kinds of instrument", "أنواع التشريعات")} onOpen={setOpen} groups={kinds.map((k) => {
            const n = k.of.filter((i) => i.text !== "reference").length;
            return { key: k.key, name: L(k.name), count: k.of.length, sub: n ? tx(`${n} held article by article`, `${n} محفوظة مادةً مادة`) : undefined };
          })} />
        </Card>
      )}
      {view === "instruments" && open && (
        <Card>
          <GroupBack all={tx("All instruments", "كل التشريعات")} here={L(kinds.find((k) => k.key === open)?.name ?? b("", ""))} count={kinds.find((k) => k.key === open)?.of.length ?? 0} onBack={() => setOpen("")} />
          <ul className="divide-y divide-line">
            {(kinds.find((k) => k.key === open)?.of ?? []).map((i) => (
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
