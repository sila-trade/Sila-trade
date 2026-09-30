"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronRight, FilePlus2, MessageSquareWarning, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Filing } from "@/lib/mock";
import { FILING_STATUS, MODE, RISK } from "@/lib/labels";
import { fmtDate, fmtKwd, fmtNum } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Empty, Flag, PageHeader, Stat, Tabs, Td, Th, btn, cx, field } from "@/components/ui";
import { MODE_ICON, nameOf, officerName } from "@/components/company/filing-detail";

type Tab = "action" | "progress" | "decided" | "all";

const needsAction = (f: Filing) => f.status === "rfi" && !f.rfi?.response;
const inProgress = (f: Filing) => ["submitted", "review", "inspection"].includes(f.status) || (f.status === "rfi" && !!f.rfi?.response);
const decided = (f: Filing) => f.status === "accepted" || f.status === "rejected";

export default function Filings() {
  const s = useStore();
  const router = useRouter();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const tx = (en: string, a: string) => (ar ? a : en);
  const [q, setQ] = useState("");

  const mine = s.filings.filter((f) => f.importer === "me").sort((a, b) => b.submitted.localeCompare(a.submitted));
  const action = mine.filter(needsAction);
  const progress = mine.filter(inProgress);
  const done = mine.filter(decided);
  const cleared = done.filter((f) => f.status === "accepted");
  const rejected = done.filter((f) => f.status === "rejected");
  const [tab, setTab] = useState<Tab>(() => (action.length ? "action" : "all"));

  const byTab: Record<Tab, Filing[]> = { action, progress, decided: done, all: mine };
  const needle = q.trim().toLowerCase();
  const list = byTab[tab].filter((f) => !needle || [f.id, f.transportRef, f.goods.en, f.goods.ar, f.port.en, f.port.ar, L(nameOf(s, f.exporter)), ...f.hs].some((v) => v.toLowerCase().includes(needle)));
  const lastAt = (f: Filing) => f.history.at(-1)?.at ?? f.submitted;

  const EMPTY: Record<Tab, { title: string; sub: string }> = {
    action: { title: tx("Nothing needs your action", "لا شيء بانتظار إجراء منكم"), sub: tx("When customs asks for information, the request appears here.", "عندما تطلب الجمارك معلومات يظهر الطلب هنا.") },
    progress: { title: tx("No filings in progress", "لا توجد بيانات قيد المعالجة"), sub: tx("Submitted filings stay here until customs decides.", "تبقى البيانات المقدمة هنا حتى صدور القرار.") },
    decided: { title: tx("No decisions yet", "لا توجد قرارات بعد"), sub: tx("Cleared and rejected filings are kept here.", "تُحفظ هنا البيانات المفرج عنها والمرفوضة.") },
    all: { title: tx("No filings yet", "لا توجد بيانات بعد"), sub: tx("File a pre-arrival declaration so your cargo clears on arrival.", "قدّموا بياناً مسبقاً ليتم الإفراج عن الشحنة عند وصولها.") },
  };

  return (
    <>
      <PageHeader icon="filings" eyebrow={tx("Trade · Kuwait Customs pre-arrival", "التجارة · الجمارك · قبل الوصول")}
        title={ar ? <>التخليص <em>المسبق</em></> : <>Customs <em>pre-clearance</em></>}
        sub={tx("Declarations filed before arrival with Kuwait Customs through your broker. Follow each review, answer requests and see decisions as they land.", "بيانات تُقدَّم للجمارك قبل الوصول عبر مخلّصكم. تابعوا كل مراجعة وأجيبوا على الطلبات واطلعوا على القرارات فور صدورها.")}
        actions={<Link href="/company/filings/new" className={btn.primary}><FilePlus2 className="size-4" />{t("newFiling")}</Link>} />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon="inbox" label={tx("Action needed", "بانتظار إجراء")} value={fmtNum(action.length, lang)} tone={action.length ? "warn" : undefined}
          hint={action.length ? tx("Customs is waiting for you", "الجمارك بانتظاركم") : tx("You're all caught up", "لا توجد طلبات معلقة")} />
        <Stat icon="queue" label={tx("In progress", "قيد المعالجة")} value={fmtNum(progress.length, lang)} tone="info" hint={tx("Queued, in review or inspection", "في القائمة أو المراجعة أو الفحص")} />
        <Stat icon="verify" label={tx("Cleared", "مُفرج عنها")} value={fmtNum(cleared.length, lang)} tone="ok" hint={tx("Released on arrival", "إفراج عند الوصول")} />
        <Stat icon="archive" label={tx("Rejected", "مرفوضة")} value={fmtNum(rejected.length, lang)} tone={rejected.length ? "bad" : undefined} hint={rejected.length ? tx("Refile with corrections", "أعيدوا التقديم مع التصحيح") : tx("None", "لا يوجد")} />
      </div>

      {action.map((f) => (
        <Card key={f.id} className="rise mb-6 overflow-hidden border-warn/35">
          <div className="flex flex-wrap items-center gap-4 bg-warn-soft/50 px-5 py-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-warn shadow-sm"><MessageSquareWarning className="size-[18px]" /></span>
            <div className="min-w-0 flex-[1_1_16rem]">
              <div className="eyebrow text-warn">{t("tasks")} · <span className="ltr font-mono tracking-wider">{f.id}</span></div>
              <div className="mt-1 text-[14px] font-semibold text-fg">{tx("Customs requested information", "الجمارك تطلب معلومات")} — {L(f.goods)}</div>
              <p className="mt-0.5 line-clamp-2 text-[12.5px] text-muted">{f.rfi?.message}</p>
            </div>
            <Link href={`/company/filing/?id=${f.id}`} className={btn.primary}>{tx("Respond", "الرد")}<ArrowRight className="size-4 rtl:-scale-x-100" /></Link>
          </div>
        </Card>
      ))}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onChange={setTab} items={[
          { value: "action", label: tx("Action needed", "بانتظار إجراء"), count: action.length },
          { value: "progress", label: tx("In progress", "قيد المعالجة"), count: progress.length },
          { value: "decided", label: tx("Decided", "صدر القرار"), count: done.length },
          { value: "all", label: tx("All", "الكل"), count: mine.length },
        ]} />
        <label className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className={cx(field, "ps-9")} placeholder={tx("Filing ID, goods, HS code…", "رقم البيان، البضاعة، رمز النظام…")} aria-label={t("search")} />
        </label>
      </div>

      <Card className="overflow-hidden">
        {list.length === 0 ? (
          <Empty icon="filings" title={needle ? tx("No matches", "لا توجد نتائج") : EMPTY[tab].title} sub={needle ? tx("Try another filing ID, HS code or exporter.", "جرّب رقم بيان أو رمزاً أو مصدّراً آخر.") : EMPTY[tab].sub} />
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[1080px]">
              <thead className="border-b border-line">
                <tr>
                  <Th>{tx("Filing", "البيان")}</Th>
                  <Th>{t("exporter")}</Th>
                  <Th>{t("port")}</Th>
                  <Th>{t("eta")}</Th>
                  <Th>{t("value")}</Th>
                  <Th>{t("risk")}</Th>
                  <Th>{t("status")}</Th>
                  <Th className="w-8"><span className="sr-only">{tx("Open", "فتح")}</span></Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((f) => {
                  const st = FILING_STATUS[f.status];
                  const Icon = MODE_ICON[f.mode];
                  const ex = s.companies[f.exporter];
                  const href = `/company/filing/?id=${f.id}`;
                  return (
                    <tr key={f.id} onClick={() => router.push(href)} className={cx("group cursor-pointer transition hover:bg-white/60", needsAction(f) && "bg-warn-soft/30")}>
                      <Td>
                        <Link href={href} onClick={(e) => e.stopPropagation()} className="ltr block whitespace-nowrap text-start font-mono text-[12.5px] font-semibold text-fg hover:text-accent-text">{f.id}</Link>
                        <span className="mt-0.5 block max-w-[15rem] truncate text-[12px] text-muted">{L(f.goods)}</span>
                      </Td>
                      <Td>
                        <span className="flex items-center gap-2">
                          {ex && <Flag cc={ex.country} />}
                          <span className="min-w-0">
                            <span className="block max-w-[13rem] truncate">{L(nameOf(s, f.exporter))}</span>
                            {ex && !ex.verified && <span className="block text-[11px] text-warn">{tx("Unverified", "غير موثّق")}</span>}
                          </span>
                        </span>
                      </Td>
                      <Td>
                        <span className="flex items-center gap-2">
                          <Icon className="size-4 shrink-0 text-faint rtl:-scale-x-100" />
                          <span className="min-w-0 whitespace-nowrap">
                            <span className="block">{L(f.port)}</span>
                            <span className="block text-[11px] text-faint">{L(MODE[f.mode])} · <span className="ltr font-mono">{f.transportRef}</span></span>
                          </span>
                        </span>
                      </Td>
                      <Td className="whitespace-nowrap">{fmtDate(f.eta, lang)}</Td>
                      <Td className="whitespace-nowrap"><span className="ltr inline-block tabular-nums">{fmtKwd(f.valueKwd, lang)}</span></Td>
                      <Td><span className="flex items-center gap-2"><Badge tone={RISK[f.risk].tone}>{L(RISK[f.risk].label)}</Badge><span className="ltr text-[11.5px] tabular-nums text-faint">{f.riskScore}</span></span></Td>
                      <Td>
                        <Badge tone={st.tone}>{L(st.label)}</Badge>
                        <span className="mt-1 block whitespace-nowrap text-[11px] text-faint">
                          {f.assignee && !decided(f) ? `${officerName(f.assignee, lang)} · ` : ""}{fmtDate(lastAt(f), lang)}
                        </span>
                      </Td>
                      <Td><ChevronRight className="size-4 text-faint transition group-hover:text-fg rtl:-scale-x-100" /></Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
