"use client";
import Link from "next/link";
import { FilePlus2, Paperclip } from "lucide-react";
import { ENVELOPES, COMPANIES, type Envelope } from "@/lib/mock";
import { ENVELOPE_STATUS } from "@/lib/labels";
import { fmtDate } from "@/lib/format";
import { useT } from "@/components/i18n-provider";
import { Badge, Card, PageHeader, btn, cx } from "@/components/ui";

const TITLE = { inbox: "navInbox", drafts: "navDrafts", sent: "navSent", archive: "navArchive" } as const;

export function EnvelopeList({ folder }: { folder: Envelope["folder"] }) {
  const { t, L, lang } = useT();
  const list = ENVELOPES.filter((e) => e.folder === folder);
  return (
    <>
      <PageHeader
        eyebrow={t("navEnvelopes")}
        title={t(TITLE[folder])}
        actions={<Link href="/company/envelopes/new" className={btn.primary}><FilePlus2 className="size-4" />{t("newEnvelope")}</Link>}
      />
      <Card>
        {list.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">{lang === "ar" ? "لا توجد مظاريف في هذا المجلد." : "No envelopes in this folder."}</p>
        ) : (
          <ul className="divide-y divide-line">
            {list.map((e) => {
              const other = COMPANIES[folder === "inbox" ? e.from : e.to];
              const st = ENVELOPE_STATUS[e.status];
              return (
                <li key={e.id}>
                  <Link href={`/company/envelopes/${e.id}`} className={cx("flex items-center gap-4 px-5 py-4 hover:bg-slate-50", e.status === "awaiting" && "bg-amber-50/40")}>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas text-sm font-semibold text-muted">{L(other.name).slice(0, 1)}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={cx("truncate text-sm", e.status === "awaiting" ? "font-semibold" : "font-medium")}>{L(other.name)}</span>
                        <span className="ltr hidden text-xs text-muted sm:inline">{e.id}</span>
                      </div>
                      <div className="truncate text-sm text-slate-600">{L(e.subject)}</div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {e.docs.map((d) => <span key={d.number} className="ltr rounded bg-slate-100 px-1.5 text-[11px] font-semibold text-slate-600">{d.code}</span>)}
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="text-xs text-muted">{fmtDate(e.date, lang)}</span>
                      <Badge tone={st.tone}>{L(st.label)}</Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted"><Paperclip className="size-3" />{e.docs.length}</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
