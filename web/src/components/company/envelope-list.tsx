"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowUpRight, FilePlus2, Paperclip, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import type { Envelope, EnvelopeStatus } from "@/lib/mock";
import { ENVELOPE_STATUS } from "@/lib/labels";
import { fmtDate, fmtNum } from "@/lib/format";
import type { Bi } from "@/lib/i18n";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, Empty, Flag, PageHeader, Tabs, Td, Th, btn, cx, field } from "@/components/ui";
import { counterpartOf } from "./envelope-detail";

type Folder = Envelope["folder"];

const META: Record<Folder, { title: { en: React.ReactNode; ar: React.ReactNode }; icon: string; eyebrow: Bi; sub: Bi; empty: Bi; party: Bi }> = {
  inbox: {
    title: { en: <>Envelope <em>inbox</em></>, ar: <>صندوق <em>الوارد</em></> },
    icon: "inbox", eyebrow: { en: "Envelopes / received", ar: "المظاريف / الواردة" },
    sub: { en: "Documents your counterparties sent you. Title documents stay with the sender until you accept them.", ar: "المستندات التي أرسلها إليكم شركاؤكم. تبقى مستندات الملكية لدى المرسل حتى تقبلوها." },
    empty: { en: "Nothing has been sent to you yet.", ar: "لم يُرسل إليكم أي شيء بعد." },
    party: { en: "From", ar: "من" },
  },
  drafts: {
    title: { en: <>Drafts <em>to sign</em></>, ar: <>مسودات <em>للتوقيع</em></> },
    icon: "drafts", eyebrow: { en: "Envelopes / drafts", ar: "المظاريف / المسودات" },
    sub: { en: "Prepared envelopes that have not been signed. Nothing is delivered or charged until you sign.", ar: "مظاريف معدّة لم تُوقّع بعد. لا يُسلَّم شيء ولا تُخصم رسوم قبل التوقيع." },
    empty: { en: "No drafts. Start a new envelope to prepare one.", ar: "لا توجد مسودات. ابدأ مظروفاً جديداً." },
    party: { en: "To", ar: "إلى" },
  },
  sent: {
    title: { en: <>Sent <em>envelopes</em></>, ar: <>المظاريف <em>المرسلة</em></> },
    icon: "sent", eyebrow: { en: "Envelopes / sent", ar: "المظاريف / المرسلة" },
    sub: { en: "Envelopes you signed and delivered, with their evidence trail.", ar: "المظاريف التي وقّعتموها وسلّمتموها مع سجل أدلتها." },
    empty: { en: "You have not sent any envelopes yet.", ar: "لم ترسلوا أي مظاريف بعد." },
    party: { en: "To", ar: "إلى" },
  },
  archive: {
    title: { en: <>Envelope <em>archive</em></>, ar: <>أرشيف <em>المظاريف</em></> },
    icon: "archive", eyebrow: { en: "Envelopes / archive", ar: "المظاريف / الأرشيف" },
    sub: { en: "Completed and returned envelopes. Records are kept read-only with their ledger proofs.", ar: "المظاريف المكتملة والمعادة. تُحفظ للقراءة فقط مع إثباتات السجل." },
    empty: { en: "The archive is empty.", ar: "الأرشيف فارغ." },
    party: { en: "Counterparty", ar: "الطرف الآخر" },
  },
};

type Filter = "all" | EnvelopeStatus;

export function EnvelopeList({ folder }: { folder: Folder }) {
  const s = useStore();
  const router = useRouter();
  const { t, L, lang } = useT();
  const ar = lang === "ar";
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const m = META[folder];

  const inFolder = useMemo(
    () => s.envelopes.filter((e) => e.folder === folder).sort((a, b) => b.date.localeCompare(a.date)),
    [s.envelopes, folder],
  );

  const statuses = (Object.keys(ENVELOPE_STATUS) as EnvelopeStatus[]).filter((k) => inFolder.some((e) => e.status === k));
  const active: Filter = filter === "all" || statuses.includes(filter) ? filter : "all";

  const needle = q.trim().toLowerCase();
  const list = inFolder.filter((e) => {
    if (active !== "all" && e.status !== active) return false;
    if (!needle) return true;
    const c = s.companies[counterpartOf(e)];
    const hay = [e.id, e.subject.en, e.subject.ar, c?.name.en, c?.name.ar, ...e.docs.flatMap((d) => [d.number, d.code, d.name.en, d.name.ar])]
      .join(" ").toLowerCase();
    return hay.includes(needle);
  });

  const awaiting = inFolder.filter((e) => e.status === "awaiting").length;
  const titles = inFolder.reduce((n, e) => n + e.docs.filter((d) => d.cls === "full").length, 0);

  return (
    <>
      <PageHeader
        eyebrow={L(m.eyebrow)}
        icon={m.icon}
        title={ar ? m.title.ar : m.title.en}
        sub={L(m.sub)}
        actions={<Link href="/company/envelopes/new" className={btn.primary}><FilePlus2 className="size-4" />{t("newEnvelope")}</Link>}
      />

      <div className="mb-4 grid grid-cols-3 gap-3 sm:max-w-xl">
        {[
          [ar ? "في المجلد" : "In folder", inFolder.length],
          folder === "inbox" ? [ar ? "بانتظار القبول" : "Awaiting", awaiting]
            : folder === "archive" ? [ar ? "مُعادة" : "Returned", inFolder.filter((e) => e.status === "returned").length]
            : [folder === "drafts" ? (ar ? "وحدات عند التوقيع" : "Units on signing") : (ar ? "وحدات مدفوعة" : "Units charged"), inFolder.reduce((n, e) => n + e.price, 0)],
          [ar ? "مستندات ملكية" : "Title docs", titles],
        ].map(([k, v]) => (
          <div key={String(k)} className="rounded-xl border border-line bg-white/45 px-4 py-3">
            <div className="eyebrow text-faint">{k}</div>
            <div className="display mt-1 text-[26px] leading-none tabular-nums text-fg">{fmtNum(Number(v), lang)}</div>
          </div>
        ))}
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="relative min-w-0 flex-1 basis-60">
            <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-faint" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className={cx(field, "ps-10 pe-9")}
              placeholder={ar ? "ابحث بالموضوع أو الشركة أو رقم المستند…" : "Search subject, company or document number…"} />
            {q && (
              <button onClick={() => setQ("")} className="absolute inset-y-0 end-2 my-auto grid size-7 place-items-center rounded-lg text-faint hover:bg-surface-2 hover:text-fg" aria-label={t("close")}>
                <X className="size-3.5" />
              </button>
            )}
          </div>
          {statuses.length > 1 && (
            <Tabs<Filter>
              value={active}
              onChange={setFilter}
              items={[
                { value: "all", label: ar ? "الكل" : "All", count: inFolder.length },
                ...statuses.map((k) => ({ value: k as Filter, label: L(ENVELOPE_STATUS[k].label), count: inFolder.filter((e) => e.status === k).length })),
              ]}
            />
          )}
        </div>

        {list.length === 0 ? (
          <Empty icon={m.icon}
            title={inFolder.length === 0 ? L(m.empty) : ar ? "لا توجد نتائج مطابقة" : "No envelopes match"}
            sub={inFolder.length === 0 ? undefined : ar ? "جرّب كلمة بحث أخرى أو امسح عامل التصفية." : "Try another search term or clear the filter."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="border-b border-line">
                <tr>
                  <Th className="ps-5">{ar ? "الموضوع" : "Subject"}</Th>
                  <Th>{L(m.party)}</Th>
                  <Th>{t("documents")}</Th>
                  <Th>{t("status")}</Th>
                  <Th className="pe-5 text-end">{t("date")}</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((e) => {
                  const c = s.companies[counterpartOf(e)];
                  const st = ENVELOPE_STATUS[e.status];
                  const href = `/company/envelope/?id=${e.id}`;
                  const title = e.docs.filter((d) => d.cls === "full").length;
                  const unread = e.status === "awaiting" && e.to === "me";
                  return (
                    <tr key={e.id} onClick={() => router.push(href)} className={cx("group cursor-pointer transition hover:bg-white/60", unread && "bg-warn-soft/40")}>
                      <Td className="ps-5">
                        <div className="flex items-start gap-2.5">
                          <span className={cx("mt-1.5 size-1.5 shrink-0 rounded-full", unread ? "bg-warn" : "bg-transparent")} />
                          <div className="min-w-0 max-w-[340px] xl:max-w-[400px]">
                            <Link href={href} onClick={(ev) => ev.stopPropagation()} className={cx("block truncate text-fg hover:text-accent-text", unread ? "font-semibold" : "font-medium")}>{L(e.subject)}</Link>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="ltr me-1 font-mono text-[11px] text-faint">{e.id}</span>
                              {e.docs.map((d, i) => (
                                <span key={d.number + i} className={cx("ltr rounded-md px-1.5 py-px font-mono text-[10.5px] font-semibold", d.cls === "full" ? "bg-mark-soft text-mark" : "bg-surface-2 text-muted")}>{d.code}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        {c && (
                          <div className="flex items-center gap-2.5">
                            <Flag cc={c.country} />
                            <div className="min-w-0">
                              <div className="max-w-[200px] truncate font-medium text-fg">{L(c.name)}</div>
                              <div className="text-[11.5px] text-muted">
                                {folder === "archive" && <span className="me-1">{e.from === "me" ? (ar ? "صادر ·" : "Outgoing ·") : (ar ? "وارد ·" : "Incoming ·")}</span>}
                                {c.verified ? (ar ? "موثّقة" : "Verified") : <span className="text-warn">{ar ? "قيد التحقق" : "Verification pending"}</span>}
                              </div>
                            </div>
                          </div>
                        )}
                      </Td>
                      <Td>
                        <span className="inline-flex items-center gap-1.5 tabular-nums text-muted"><Paperclip className="size-3.5" />{fmtNum(e.docs.length, lang)}</span>
                        {title > 0 && <div className="mt-0.5 text-[11px] text-mark">{ar ? `${fmtNum(title, lang)} مستند ملكية` : `${fmtNum(title, lang)} title doc`}</div>}
                      </Td>
                      <Td><Badge tone={st.tone}>{L(st.label)}</Badge></Td>
                      <Td className="pe-5 text-end">
                        <span className="inline-flex items-center gap-2 whitespace-nowrap text-[12.5px] text-muted">
                          {fmtDate(e.date, lang)}
                          <ArrowUpRight className="size-3.5 text-faint opacity-0 transition group-hover:opacity-100 rtl:-scale-x-100" />
                        </span>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[11.5px] text-faint">
          <span>{ar ? `عرض ${fmtNum(list.length, lang)} من ${fmtNum(inFolder.length, lang)}` : `Showing ${fmtNum(list.length, lang)} of ${fmtNum(inFolder.length, lang)}`}</span>
          <span className="ltr font-mono">sha256 · hash-chained · anchored</span>
        </div>
      </Card>
    </>
  );
}
