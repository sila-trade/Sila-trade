"use client";
import { useMemo, useState } from "react";
import { BadgeCheck, ChevronRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Empty, Flag, PageHeader, Stat, Tabs, Td, Th, cx } from "@/components/ui";
import { COUNTRY, VERIF, profileOf, type Profile } from "@/components/gov/desk-data";
import { SearchField, toneFill } from "@/components/gov/desk-ui";
import { CompanyProfileModal } from "@/components/gov/desk-company";

type Filter = "all" | "verified" | "pending" | "flagged";
const flagged = (p: Profile) => p.notes.some((n) => n.tone === "bad" || n.tone === "warn");
const pending = (p: Profile) => ["pending", "queued", "update", "unverified", "rejected"].includes(p.verif.state);

export default function GovCompanies() {
  const s = useStore();
  const { L, lang } = useT();
  const tx = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const profiles = useMemo(
    () => Object.keys(s.companies).map((id) => profileOf(s, id)).filter((p): p is Profile => !!p)
      .sort((a, b) => b.declared.length - a.declared.length || (b.lastActivity ?? "").localeCompare(a.lastActivity ?? "")),
    [s],
  );
  const counts: Record<Filter, number> = {
    all: profiles.length,
    verified: profiles.filter((p) => p.verif.state === "verified").length,
    pending: profiles.filter(pending).length,
    flagged: profiles.filter(flagged).length,
  };
  const needle = q.trim().toLowerCase();
  const rows = profiles.filter((p) =>
    (filter === "all" || (filter === "verified" ? p.verif.state === "verified" : filter === "pending" ? pending(p) : flagged(p))) &&
    (!needle || [p.c.name.en, p.c.name.ar, p.c.cr ?? "", p.c.country, p.c.kind.en, p.c.kind.ar, COUNTRY[p.c.country]?.en ?? "", COUNTRY[p.c.country]?.ar ?? ""].join(" ").toLowerCase().includes(needle)),
  );
  const foreign = profiles.filter((p) => p.c.country !== "KW").length;

  return (
    <>
      <PageHeader
        eyebrow={tx("Intelligence · parties", "المعلومات · الأطراف")}
        title={lang === "ar" ? <>الشركات <em>المسجلة</em></> : <>Registered <em>companies</em></>}
        sub={tx("Local and foreign companies on the Sila network that file with or trade into Kuwait. Verification runs against official registries and bank checks; risk notes are derived from each company's filing record.",
          "الشركات المحلية والأجنبية على شبكة صلة التي تقدم بيانات أو تتاجر مع الكويت. يتم التحقق عبر السجلات الرسمية والتحقق البنكي؛ وتُستخلص ملاحظات المخاطر من سجل بيانات كل شركة.")}
        icon="company"
      />

      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <Stat label={tx("Registered", "مسجلة")} value={counts.all} icon="company" hint={tx(`${foreign} foreign · ${counts.all - foreign} Kuwaiti`, `${foreign} أجنبية · ${counts.all - foreign} كويتية`)} />
        <Stat label={tx("Verified", "موثّقة")} value={counts.verified} icon="verify" tone="ok" hint={tx("Registry and bank match", "مطابقة السجل والبنك")} />
        <Stat label={tx("Verification open", "تحقق مفتوح")} value={counts.pending} icon="drafts" tone={counts.pending ? "warn" : undefined} hint={tx("Pending, queued or not verified", "قيد المراجعة أو مجدول أو غير موثّق")} />
        <Stat label={tx("With risk notes", "بملاحظات مخاطر")} value={counts.flagged} icon="health" tone={counts.flagged ? "bad" : undefined} hint={tx("Adverse findings on filings", "ملاحظات سلبية على البيانات")} />
      </div>

      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={filter} onChange={setFilter} items={[
          { value: "all", label: tx("All", "الكل"), count: counts.all },
          { value: "verified", label: tx("Verified", "موثّقة"), count: counts.verified },
          { value: "pending", label: tx("Verification open", "تحقق مفتوح"), count: counts.pending },
          { value: "flagged", label: tx("Risk notes", "ملاحظات مخاطر"), count: counts.flagged },
        ]} />
        <SearchField value={q} onChange={setQ} placeholder={tx("Name, CR number, country…", "الاسم، رقم السجل، الدولة…")} className="w-full sm:w-72" />
      </div>

      <Card>
        {rows.length === 0 ? (
          <Empty icon="company" title={tx("No companies match", "لا توجد شركات مطابقة")} sub={tx("Adjust the search or the filter.", "عدّل البحث أو عامل التصفية.")} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px]">
              <thead className="border-b border-line"><tr>
                <Th>{tx("Company", "الشركة")}</Th>
                <Th>{tx("Country", "الدولة")}</Th>
                <Th>{tx("Verification", "التحقق")}</Th>
                <Th>{tx("Filings", "البيانات")}</Th>
                <Th>{tx("Last activity", "آخر نشاط")}</Th>
                <Th>{tx("Risk notes", "ملاحظات المخاطر")}</Th>
                <Th />
              </tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((p) => (
                  <tr key={p.c.id} onClick={() => setOpen(p.c.id)} className="cursor-pointer transition hover:bg-white/45">
                    <Td>
                      <button onClick={(e) => { e.stopPropagation(); setOpen(p.c.id); }} className="block text-start font-semibold text-fg hover:text-sea-600">{L(p.c.name)}</button>
                      <div className="mt-0.5 flex items-center gap-2 text-[12px] text-muted">
                        <span>{L(p.c.kind)}</span>
                        {p.c.cr && <><span className="size-0.5 rounded-full bg-faint" /><span className="ltr font-mono text-[11px]">{p.c.cr}</span></>}
                      </div>
                    </Td>
                    <Td><span className="inline-flex items-center gap-2 whitespace-nowrap"><Flag cc={p.c.country} /><span>{COUNTRY[p.c.country] ? L(COUNTRY[p.c.country]) : p.c.country}</span></span></Td>
                    <Td><Badge tone={VERIF[p.verif.state].tone}>{p.verif.state === "verified" && <BadgeCheck className="size-3" />}{L(VERIF[p.verif.state].label)}</Badge></Td>
                    <Td>
                      <div className="whitespace-nowrap">
                        <span className="font-semibold tabular-nums">{p.declared.length}</span>
                        {p.open > 0 && <span className="ms-2 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-text">{p.open} {tx("open", "مفتوحة")}</span>}
                      </div>
                      <div className="mt-0.5 whitespace-nowrap text-[11.5px] text-muted">
                        {p.asBroker && !p.declared.length ? tx(`${p.asBroker} as broker`, `${p.asBroker} كمخلّص`) : tx(`${p.asImporter} import · ${p.asExporter} export`, `${p.asImporter} استيراد · ${p.asExporter} تصدير`)}
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-muted">{p.lastActivity ? fmtDate(p.lastActivity, lang, true) : "—"}</Td>
                    <Td>
                      {p.notes.length === 0 ? <span className="text-[12.5px] text-faint">{tx("None", "لا يوجد")}</span> : (
                        <div className="max-w-[320px]">
                          <div className="flex items-start gap-2 text-[12.5px]">
                            <span className={cx("mt-1.5 size-1.5 shrink-0 rounded-full", toneFill(p.notes[0].tone))} />
                            <span className="line-clamp-2">{L(p.notes[0].text)}</span>
                          </div>
                          {p.notes.length > 1 && <div className="ms-3.5 mt-0.5 text-[11.5px] text-faint">+{p.notes.length - 1} {tx("more", "أخرى")}</div>}
                        </div>
                      )}
                    </Td>
                    <Td className="text-end"><ChevronRight className="inline size-4 text-faint rtl:-scale-x-100" /></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <CompanyProfileModal id={open} onClose={() => setOpen(null)} />
    </>
  );
}
